"""
Generate leakage-model-v2.tmdl: the 19 leakage measures (no helper measures) and the 6 relationships.

Input:   nothing (the rules are written below).
Process: builds each measure's DAX from the status rules, wraps it in the billed-episode filter
         (doctor / payer / service through Fact Billing), writes TMDL with tabs as Power BI expects.
Output:  the .tmdl file given as the only argument.
Usage:   python gen_measures_tmdl.py ../leakage-model-v2.tmdl

Status rules (Leakage Tracking, November 2026):
  Completed     status "Completed" (reason not Service Done), or a status containing "MRI"
                (an MRI done at a sister hospital: the dashboard counts it as Completed)
  Leaked        status "Leaked" or "Deleted" (completed, then deleted more than 48 hours later;
                temporary until reviewed into Leaked or Service Done; no reason)
  Ordered       status "Ordered"
  Service Done  status "Completed" with reason Service Done, or status "Service Done"  (not in Total)
  Duplicated    status "Duplicated"                                                   (not in Total)
"""
import sys

out = sys.argv[1]

F = "FactServiceLeakage"
DATE_DIM = "'DimDate - LeakageServiceDate'"

COMPLETED = [f'{F}[status] = "Completed" || CONTAINSSTRING ( {F}[status], "MRI" )',
             'DimLeakageReason[reason_name] <> "Service Done"']
LEAKED = [f'{F}[status] IN {{ "Leaked", "Deleted" }}']
ORDERED = [f'{F}[status] = "Ordered"']
DUPLICATED = [f'{F}[status] = "Duplicated"']
SD_REASON = [f'{F}[status] = "Completed"', 'DimLeakageReason[reason_name] = "Service Done"']
SD_STATUS = [f'{F}[status] = "Service Done"']

# useBilling: true only when a doctor / payer / service (any non-calendar) filter reaches Fact Billing.
# The shared calendar 'Dim Date - Service Date' also filters Fact Billing, and it now filters the
# leakage lines too (Dim Date -> leakage date table -> fact); without REMOVEFILTERS a plain date
# filter (slicer, knowledge-graph time member) would switch every measure to "billed episodes only".
EPISODES = """VAR useBilling =
    CALCULATE ( ISCROSSFILTERED ( 'Fact Billing' ), REMOVEFILTERS ( 'Dim Date - Service Date' ) )
VAR episodes =
    CALCULATETABLE (
        VALUES ( 'Fact Billing'[Episode_Key] ),
        TREATAS ( VALUES ( FactServiceLeakage[service_date] ), 'Dim Date - Service Date'[Date] )
    )"""
TREAT = "TREATAS ( episodes, FactServiceLeakage[episode_key] )"


def indent(s, n):
    return "\n".join(("    " * n + l) if l else l for l in s.split("\n"))


def calc(filters, extra=None):
    parts = ["COUNTROWS ( %s )" % F] + filters + ([extra] if extra else [])
    return "CALCULATE ( " + ", ".join(parts) + " )"


def services(filters):
    return f"""{EPISODES}
RETURN
    IF (
        useBilling,
        {calc(filters, TREAT)},
        {calc(filters)}
    )"""


def service_done():
    # two groups on columns of two tables: added, not OR-ed in one filter
    return f"""{EPISODES}
RETURN
    IF (
        useBilling,
        {calc(SD_REASON, TREAT)}
            + {calc(SD_STATUS, TREAT)},
        {calc(SD_REASON)}
            + {calc(SD_STATUS)}
    )"""


def ordered():
    return f"""{EPISODES}
VAR ord =
    IF (
        useBilling,
        {calc(ORDERED, TREAT)},
        {calc(ORDERED)}
    )
VAR anyLines =
    IF (
        useBilling,
        CALCULATE ( COUNTROWS ( {F} ), {TREAT} ),
        COUNTROWS ( {F} )
    )
RETURN
    IF ( NOT ISBLANK ( anyLines ), COALESCE ( ord, 0 ) )"""


def visit_expr(cond):
    return f"""COUNTROWS (
    FILTER (
        ADDCOLUMNS (
            SUMMARIZE ( {F}, {F}[business_unit], {F}[visit_id] ),
            "@c", {calc(COMPLETED)},
            "@l", {calc(LEAKED)},
            "@o", {calc(ORDERED)}
        ),
{cond}
    )
)"""


COND_TOTAL = "        [@c] + [@l] + [@o] > 0"


def cond_all(x):
    return f"""        VAR t = [@c] + [@l] + [@o]
        RETURN
            t > 0 && [{x}] = t"""


def visits(expr):
    return f"""{EPISODES}
RETURN
    IF (
        useBilling,
        CALCULATE (
{indent(expr, 3)},
            {TREAT}
        ),
{indent(expr, 2)}
    )"""


leak_reason_expr = f"""COUNTROWS (
    FILTER (
        SUMMARIZE ( {F}, {F}[business_unit], {F}[visit_id] ),
        {calc(LEAKED)} > 0
    )
)"""

M = []  # (doc, name, expr, fmt, folder, multiline)


def add(doc, name, expr, fmt, folder, multi=True):
    M.append((doc, name, expr, fmt, folder, multi))


add("Services the patient completed in this visit (Service Done left out; an MRI done at a sister hospital counts). Follows doctor / account / service filters.",
    "Completed Services", services(COMPLETED), "#,0", "1 Services")
add("Services the patient did not do: the leakage, including Deleted lines (completed, then deleted after 48 hours). Follows doctor / account / service filters.",
    "Leaked Services", services(LEAKED), "#,0", "1 Services")
add("Services ordered but not done or leaked yet. Shows 0 (not blank) on rows that have lines, so cards show 0.",
    "Ordered Services", ordered(), "#,0", "1 Services")
add("Services already done under another visit: Completed with reason Service Done, or status Service Done (not in Total). Follows doctor / account / service filters.",
    "Service Done Services", service_done(), "#,0", "1 Services")
add("The same service ordered twice (not in Total). Follows doctor / account / service filters.",
    "Duplicated Services", services(DUPLICATED), "#,0", "1 Services")
add("Completed + Leaked + Ordered: the base of every service %.",
    "Total Services", "[Completed Services] + [Leaked Services] + [Ordered Services]", "#,0", "1 Services", False)
add(None, "Completed Services %", "DIVIDE ( [Completed Services], [Total Services] )", "0.0%", "1 Services", False)
add(None, "Ordered Services %", "DIVIDE ( [Ordered Services], [Total Services] )", "0.0%", "1 Services", False)
add("The main leakage KPI.", "Leaked Services %", "DIVIDE ( [Leaked Services], [Total Services] )", "0.0%", "1 Services", False)

add("Visits with at least one counted service. (Not \"Total Visits\": that name belongs to the shared model.)",
    "Total Leakage Visits", visits(visit_expr(COND_TOTAL)), "#,0", "2 Visits")
add("Visits where every service was completed.", "Completed Visits", visits(visit_expr(cond_all("@c"))), "#,0", "2 Visits")
add("Visits where every service leaked (fully lost visits).", "Leaked Visits", visits(visit_expr(cond_all("@l"))), "#,0", "2 Visits")
add("Visits where every service is still ordered.", "Ordered Visits", visits(visit_expr(cond_all("@o"))), "#,0", "2 Visits")
add("Visits with a mix (e.g. two tests done, one scan leaked).", "Partial Visits",
    "[Total Leakage Visits] - [Completed Visits] - [Leaked Visits] - [Ordered Visits]", "#,0", "2 Visits", False)
add(None, "Completed Visits %", "DIVIDE ( [Completed Visits], [Total Leakage Visits] )", "0.0%", "2 Visits", False)
add(None, "Leaked Visits %", "DIVIDE ( [Leaked Visits], [Total Leakage Visits] )", "0.0%", "2 Visits", False)
add(None, "Ordered Visits %", "DIVIDE ( [Ordered Visits], [Total Leakage Visits] )", "0.0%", "2 Visits", False)
add("The four visit % add up to 100%.", "Partial Visits %", "DIVIDE ( [Partial Visits], [Total Leakage Visits] )", "0.0%", "2 Visits", False)
add("Visits with at least one leaked service for the reason on the row (the dashboard reason chart).",
    "Leaked Visits With Reason", visits(leak_reason_expr), "#,0", "3 Breakdowns")

T = "\t"
# createOrReplace: an object with the same name is overwritten, a missing one is created, so the
# file can be applied again and again. It cannot delete relationships with other names (e.g. ones
# Power BI auto-detected): run remove_leakage_relationships.csx first if "ambiguous paths" appears.
lines = ["createOrReplace", "", T + "ref table " + F, ""]
for doc, name, expr, fmt, folder, multi in M:
    if doc:
        lines.append(T * 2 + "/// " + doc)
    if multi:
        lines.append(T * 2 + "measure '%s' = ```" % name)
        for l in expr.split("\n"):
            lines.append((T * 4 + l.replace("    ", T)) if l.strip() else "")
        lines.append(T * 4 + "```")
    else:
        lines.append(T * 2 + "measure '%s' = %s" % (name, expr))
    lines.append(T * 3 + "formatString: " + fmt)
    lines.append(T * 3 + "displayFolder: " + folder)
    lines.append("")

for name, frm, to in [
    ("Leakage_Reason", "FactServiceLeakage.reason_key", "DimLeakageReason.reason_key"),
    ("Leakage_BU", "FactServiceLeakage.business_unit", "DimBuPrefixMap.location_name"),
    ("Leakage_Episode", "FactServiceLeakage.episode_key", "DimServiceEpisodes.episode_key"),
    ("Billing_Episode", "'Fact Billing'.Episode_Key", "DimServiceEpisodes.episode_key"),
    ("Leakage_Date", "FactServiceLeakage.FormattedDate", DATE_DIM + ".FormattedDate"),
    ("LeakageDate_ServiceDate", DATE_DIM + ".DateKey", "'Dim Date - Service Date'.DateKey"),
]:
    # every property written out, so createOrReplace also resets a relationship someone changed by hand
    # (e.g. to one-to-one / Both) back to many-to-one, single direction, active
    lines += [T + "relationship " + name,
              T * 2 + "fromColumn: " + frm,
              T * 2 + "fromCardinality: many",
              T * 2 + "toColumn: " + to,
              T * 2 + "toCardinality: one",
              T * 2 + "crossFilteringBehavior: oneDirection",
              T * 2 + "isActive: true",
              ""]

open(out, "w", encoding="utf-8", newline="\n").write("\n".join(lines))
print(len(M), "measures")
