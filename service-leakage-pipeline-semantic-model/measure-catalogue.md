# 📚 Service Leakage · Measure Catalogue

All **99 measures** of the model, grouped by display folder, plus the `Count By` slicer table. Full DAX is in [`semantic-model/leakage-measures.tmdl`](semantic-model/leakage-measures.tmdl).

Each service and visit measure exists in three scopes: **All**, **Excl. Ambulatory** (doctor-ordered OPD lines) and **Ambulatory Only** (walk-in lab and imaging). Only the *All* version is listed below; the other two add `KEEPFILTERS ( FactServiceLeakage[classification] … "Ambulatory" )`.


## 0 Helpers

| Measure | What it returns | Format |
|---|---|---|
| `_Any Lines` | Every loaded line in the current filters, any status. Used by Ordered Services. | `#,0` |
| `_Completed Lines` | Completed lines, Service Done left out (dashboard rule). | `#,0` |
| `_Leaked Lines` | Leaked lines, every reason. | `#,0` |
| `_Ordered Lines` | Ordered (still open) lines. Blank when there are none. | `#,0` |
| `_Service Done Lines` | Completed lines whose reason is Service Done. | `#,0` |
| `_Duplicated Lines` | Duplicated lines. | `#,0` |
| `_Total Visits Raw` | Visits with at least one counted line. | `#,0` |
| `_Completed Visits Raw` | Visits where every counted line is completed. | `#,0` |
| `_Leaked Visits Raw` | Visits where every counted line leaked. | `#,0` |
| `_Ordered Visits Raw` | Visits where every counted line is still ordered. | `#,0` |
| `_Leaked Visits With Reason Raw` | Visits with at least one leaked line (one reason per row on the reason chart). | `#,0` |

## 1 Services

| Measure | What it returns | Format |
|---|---|---|
| `Completed Services` | Services the patient completed in this visit (Service Done left out). Follows doctor, payer and service filters. | `#,0` |
| `Leaked Services` | Services the patient did not do: the leakage. Follows doctor, payer and service filters. | `#,0` |
| `Ordered Services` | Services ordered but not yet done or leaked. 0 on rows that have lines, blank on rows that have none. | `#,0` |
| `Service Done Services` | Completed lines already done under another visit. Not in Total. | `#,0` |
| `Duplicated Services` | A second order of the same service. Not in Total. | `#,0` |
| `Total Services` | The denominator of every service %. | `#,0` |
| `Completed Services %` | Share of counted services completed. | `0.0%` |
| `Ordered Services %` | Share of counted services still open. | `0.0%` |
| `Leaked Services %` | The main leakage KPI. Completed % + Ordered % + Leaked % = 100%. | `0.0%` |

## 2 Visits

| Measure | What it returns | Format |
|---|---|---|
| `Total Leakage Visits` | Visits with at least one counted service. Never call it Total Visits (see the note above). | `#,0` |
| `Completed Visits` | Visits where every counted service was completed. | `#,0` |
| `Leaked Visits` | Visits where every counted service leaked: fully lost visits. | `#,0` |
| `Ordered Visits` | Visits where every counted service is still open. | `#,0` |
| `Partial Visits` | Visits with a mix, e.g. two lab tests done and one scan leaked. | `#,0` |
| `Completed Visits %` | Share of visits where everything was done. | `0.0%` |
| `Ordered Visits %` | Share of visits still fully open. | `0.0%` |
| `Leaked Visits %` | Share of visits fully lost. | `0.0%` |
| `Partial Visits %` | Share of visits with a mix. The four visit % add up to 100%. | `0.0%` |

## 3 Breakdowns

| Measure | What it returns | Format |
|---|---|---|
| `Count By` *(calculated table)* | The slicer table: Visit / Visit service. Modeling → New table; sort Unit by Order. | |
| `Is Visit Mode` | True when the slicer is on Visit. | `True/False` |
| `Total (Count By)` | Visit mode: Total Leakage Visits. Service mode: Total Services. | `#,0` |
| `Completed % (Count By)` | Completed Visits % or Completed Services %. | `0.0%` |
| `Ordered % (Count By)` | Ordered Visits % or Ordered Services %. | `0.0%` |
| `Leaked % (Count By)` | Leaked Visits % or Leaked Services %. | `0.0%` |
| `Partial % (Count By)` | Partial Visits % in visit mode; blank in service mode. | `0.0%` |

## 3 Breakdowns\Reasons

| Measure | What it returns | Format |
|---|---|---|
| `Leaked Visits With Reason` | Visits with at least one leaked line for the reason on the row. | `#,0` |
| `Leaked (Count By)` | Visit mode: visits with a leaked line for the reason. Service mode: leaked lines. | `#,0` |
| `Leaked Share of Reasons %` | Share of the leakage explained by the reason on the row. | `0.0%` |

## 4 Billing

| Measure | What it returns | Format |
|---|---|---|
| `No of Services (Leakage Episodes)` | The other direction: a billing measure on rows from the leakage side (e.g. business_unit). Billed services of the episodes that have leakage lines in the row. | `#,0` |
| `No of Services (Leakage Episodes, Excl. Ambulatory)` | The same, for the episodes of OPD leakage lines only. | `#,0` |

## 5 Group Total

| Measure | What it returns | Format |
|---|---|---|
| `Total Services (Group)` | Total services, each shared line counted once. | `#,0` |
| `Leaked Services (Group)` | Leaked services, each shared line counted once. | `#,0` |
| `Leaked Services % (Group)` | One leakage % for the whole group. | `0.0%` |

## 6 Trend

| Measure | What it returns | Format |
|---|---|---|
| `Leaked Services % Last Month` | Leaked % for the same days one month earlier. | `#,0` |
| `Leaked Services % Change (pts)` | Change against last month, in percentage points. | `0.0` |
| `Leaked Services 7-Day Avg` | Average leaked services per day over the last 7 days. | `0.0` |

## 7 Visit Timing

| Measure | What it returns | Format |
|---|---|---|
| `Services per Visit` | Average counted services ordered per visit. | `0.0` |
| `Services After Visit Date` | Services planned for a later day than the visit. | `#,0` |
| `Avg Days Visit to Service` | Average days between the visit and its services. | `0.0` |

## 8 Ranking

| Measure | What it returns | Format |
|---|---|---|
| `Leaked % Rank (BU)` | 1 = the BU with the highest leaked %. | `#,0` |

## 8 Data Quality

| Measure | What it returns | Format |
|---|---|---|
| `Leaked Without Reason` | Leaked lines nobody explained yet. | `#,0` |
| `Reason Coverage %` | Share of leaked lines that have a reason. Show it next to the reason chart. | `0.0%` |
| `Lines Without Location` | Lines with an empty location: walk-in lab lines of one BU, normal. They have no episode key. | `#,0` |
| `Unlinked Lines` | Lines that cannot reach Fact Billing (no episode key): not seen by doctor, product or contract slicers. | `#,0` |
| `Last Successful Load` | When the latest good load finished. Needs etl.run_log imported, no relationship. | `dd mmm yyyy hh:nn` |

## 9 Reconciliation

| Measure | What it returns | Format |
|---|---|---|
| `Billed Lines (Leakage Episodes)` | Billing lines (not quantity) of the episodes that have leakage lines in the row. | `#,0` |
| `Billed Lab Rad Lines (Leakage Episodes)` | Billed lab and imaging lines: the like-for-like counterpart of Completed Services. | `#,0` |
| `Billed Consultations (Leakage Episodes)` | The doctor visit (Examination, Follow-up …): about one per OPD episode, none for Ambulatory. Never a leakage line. | `#,0` |
| `Billed Other Quantity (Leakage Episodes)` | Procedures, medication, consumables: done in the clinic, never ordered through Leakage Tracking. As quantity, so it shows their share of the billing total. | `#,0` |
| `Completed Services (Linked)` | Completed lines that have an episode key: the only completed lines that can reach Fact Billing. | `#,0` |
| `Reconciliation Gap` | Billed lab / imaging lines minus linked Completed. Near 0 when both systems agree. | `#,0` |
| `Reconciliation Gap %` | Gap as a share of linked Completed. Within ±1% per BU in validation. | `0.0%` |
| `Reconciliation Check` | Must show 0: the billing total equals its three parts. | `#,0` |

---

[← Back to the project](README.md)
