# 🛠️ Technical guide: Service Leakage

[← Project page](README.md) · [Python job](pipeline/README.md) · [Measure catalogue](measure-catalogue.md)

1 daily Python job · 4 SQL tables · 5 Power BI tables · 19 core measures in version 2 · 6 relationships.

> **What is real here.** The steps, rules and functions are from the real project. Company names, unit names, codes and addresses were changed. All examples use made-up numbers. No patient data is included.

## 1. Model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    C["<b>Shared calendar</b><br/>Dim Date"]
    D["<b>Leakage dates</b><br/>bridge"]
    F["<b>Leakage</b><br/>1 row for each<br/>ordered service"]
    R["<b>Reasons</b><br/>cleaned"]
    U["<b>Business units</b><br/>and prefix"]
    E["<b>Episodes</b><br/>bridge"]
    B["<b>Billing</b><br/>doctor, payer<br/>and service"]
    C -->|DateKey| D -->|date text| F
    R -->|reason_key| F
    U -->|business_unit| F
    E -->|episode_key| F
    E -->|episode_key| B
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class C k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class R,U k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D,E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class B k4
```

An arrow shows the direction of the filter. Every relationship is one to many, in one direction.

| Table | Made in | Role |
|---|---|---|
| Leakage fact | SQL | One row for each ordered service |
| Reasons | SQL | Cleaned reasons. Key -1 means "Not specified" |
| Business units | SQL | Each unit and the prefix of its episode keys |
| Episodes | Power Query | Bridge between leakage and billing |
| Leakage dates | Power Query | Bridge between the shared calendar and leakage |
| Billing, doctors, payers, services, calendar | Shared model | Used by many reports, so nothing is changed there |

**Why two bridges?** Leakage and billing are both big fact tables. A direct link between them is many to many: slow, and easy to count wrong. A bridge has each key only one time.

## 2. Data cleaning and transformation

### The daily Python job

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>1 · Sign in, export</b><br/>1 file for each unit<br/>4 tries"]
    D["<b>2 · Read</b><br/>Keep 11 columns<br/>delete the file"]
    E["<b>3 · Guard</b><br/>Enough rows<br/>in each unit?"]
    F["<b>4 · Load</b><br/>Replace the month<br/>clean the reasons<br/>make the keys"]
    M["<b>5 · Check, save</b><br/>Count missing values<br/>save all together<br/>report in Teams"]
    X["<b>Stop</b><br/>Old data stays"]
    A --> D --> E
    E -->|yes| F --> M
    E -->|no| X
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class F k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class E,X k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class M k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Sign in** | `padding.OAEP` `session.post` | User and password from a private file | A session | The password is never sent as plain text |
| 2 | **Export** | `session.get` `time.sleep` | Month to date, one unit at a time | One Excel file for each unit | The source sometimes answers with an error, so it waits 30, 60 and 120 seconds |
| 3 | **Read** | `pandas.read_excel` | Excel file | 11 columns | Patient name and phone are never saved |
| 4 | **Mark copies** | `groupby` `transform` | Lines of all units | is_primary = 1 or 0 | One line can be in the export of two units. The group total counts it once |
| 5 | **Guard** | `check_volume_by_bu` | New rows and saved rows | Go on, or stop | An empty file never replaces good data |
| 6 | **Load** | `DELETE` `executemany` | New lines | The month is replaced | The job can run again with no double rows |
| 7 | **Reasons** | `re.sub` `MERGE` | "Service Done (Visit 123)" | "Service Done" and its key | Without it, each visit number is a new reason |
| 8 | **Units and keys** | `MERGE` `UPDATE` | Location and visit ID | 10_10000001 | This key links leakage to billing |
| 9 | **Quality** | `COUNT` | The new lines | Missing values, unknown statuses | The Teams report says what to correct |

Boxes 4 and 5 are one transaction: everything is saved, or nothing changes.

### Power Query

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>SQL Server</b><br/>leakage_service"]
    B["<b>SQL Server</b><br/>reasons and units"]
    F["<b>Leakage fact</b><br/>Add the date<br/>as text<br/>Table.AddColumn"]
    D["<b>Leakage dates</b><br/>1 row for each date<br/>Table.Distinct"]
    E["<b>Episodes</b><br/>1 row for each key<br/>no empty keys<br/>Table.Distinct"]
    O["<b>Load</b><br/>5 tables<br/>6 relationships"]
    A --> F
    F --> D --> O
    F --> E --> O
    F --> O
    B --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class F k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D,E k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Read the tables** | `Sql.Database` | SQL Server | Fact, reasons, units | All the cleaning is already done in Python |
| 2 | **Date as text** | `Table.AddColumn` `Date.Month` `Date.Day` `Date.Year` | Service date | 12/24/2026 | A link inside the leakage tables |
| 3 | **Leakage dates** | `Table.SelectColumns` `Table.Distinct` | The fact query | One row for each date | The server name is written only where it is needed |
| 4 | **Date key** | `Table.AddColumn` `Int64.Type` | Service date | 20261224 | The shared calendar uses the same whole number |
| 5 | **Episodes** | `Table.SelectRows` `Table.Distinct` | The fact query | One row for each key, no empty keys | The "one" side of a relationship cannot have copies |

The steps are in [leakage-tables.tmdl](semantic-model/leakage-tables.tmdl).

## 3. DAX

### Status rules

| Status in the source | Meaning | Counted as | In the total |
|---|---|---|---|
| Completed | The service was done | ✅ Completed | Yes |
| Completed, reason "Service Done" | Done in another visit | ↪ Service Done | No |
| Service Done *(new)* | Checked later: done in another visit | ↪ Service Done | No |
| Leaked | Not done, with a reason | ❌ Leaked | Yes |
| Deleted *(new)* | Done, then deleted after more than 48 hours | ❌ Leaked | Yes |
| Ordered | Not done yet | ⏳ Ordered | Yes |
| Duplicated | The same service ordered twice | ⧉ Duplicated | No |
| Any status with "MRI" *(new)* | Done at a sister hospital | ✅ Completed | Yes |

**Total = Completed + Leaked + Ordered.** The three percentages always add up to 100%.

### Counting services

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input</b><br/>Slicers of<br/>the report"]
    T["<b>Layer 1 · Test</b><br/>Is billing filtered<br/>by more than a date?<br/>ISCROSSFILTERED<br/>REMOVEFILTERS"]
    E["<b>Layer 2 · Episodes</b><br/>Billed episodes of<br/>these dates<br/>VALUES, TREATAS"]
    M["<b>Layer 3 · Count</b><br/>Lines with the<br/>status rule<br/>COUNTROWS, CALCULATE"]
    P["<b>Layer 4 · Rate</b><br/>Leaked ÷ total<br/>DIVIDE"]
    O["<b>Output</b><br/>Leaked Services<br/>and Leaked %"]
    I --> T
    T -->|yes| E -->|only these| M
    T -->|no| M
    M --> P --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class T k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M,P k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Example** with made-up numbers. All lines: 60 completed, 25 leaked, 15 ordered. Leaked % = 25 ÷ 100 = **25%**. The reader picks a doctor: 8 episodes are billed for this doctor, with 9 completed and 3 leaked. Leaked % = 3 ÷ 12 = **25%**.

**Why the test ignores the calendar.** The shared calendar filters billing too. Without `REMOVEFILTERS`, a simple date slicer looked like a doctor filter, and lines with no bill disappeared from the total. Now a date alone never starts the doctor logic.

### Counting visits

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input</b><br/>Leakage lines"]
    A["<b>Layer 1 · Group</b><br/>1 row for each<br/>unit and visit<br/>SUMMARIZE"]
    B["<b>Layer 2 · Add</b><br/>Completed, leaked,<br/>ordered of the visit<br/>ADDCOLUMNS"]
    F["<b>Layer 3 · Test</b><br/>Are all lines<br/>the same status?<br/>FILTER"]
    N["<b>Layer 4 · Count</b><br/>Visits<br/>COUNTROWS"]
    O["<b>Output</b><br/>Completed, leaked,<br/>ordered or partial"]
    I --> A --> B --> F --> N --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A,B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class F,N k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Lines of the visit | Class |
|---|---|
| 3 completed | Completed |
| 2 leaked | Leaked |
| 1 ordered | Ordered |
| 2 completed, 1 leaked | Partial |

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Test** | Billing filter is on | `ISCROSSFILTERED` `REMOVEFILTERS` `CALCULATE` | Slicers | Yes or no |
| **2 · Episodes** | Billed episodes | `VALUES` `CALCULATETABLE` `TREATAS` | Billing and dates | List of episode keys |
| **3 · Count** | Completed, leaked, ordered, service done, duplicated services | `COUNTROWS` `CALCULATE` `CONTAINSSTRING` | Leakage lines | Number of services |
| **3 · Count** | Total, completed, leaked and ordered visits | `SUMMARIZE` `ADDCOLUMNS` `FILTER` `COUNTROWS` | Leakage lines | Number of visits |
| **4 · Add** | Total services, partial visits | `+` `-` | Layer 3 | Totals |
| **5 · Divide** | 7 percentages | `DIVIDE` | Layers 3 and 4 | Per cent |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `CALCULATE` | Changes the filter of a calculation | Every status rule |
| `TREATAS` | Uses a list as a filter on another table | Sends dates to billing, and episodes to leakage |
| `ISCROSSFILTERED` | Tests if a table is filtered | Has the reader picked a doctor, payer or service? |
| `REMOVEFILTERS` | Takes a filter away | The date does not count in this test |
| `SUMMARIZE` | Makes one row for each group | One row for each unit and visit |
| `ADDCOLUMNS` | Adds columns to a table | Completed, leaked and ordered lines of the visit |
| `CONTAINSSTRING` | Looks for a word in a text | Every status with "MRI" |
| `COALESCE` | Takes the first value that is not empty | Cards show 0 and not an empty space |
| `DIVIDE` | Divides, with no error for zero | All percentages |

The measures are in [leakage-model-v2.tmdl](semantic-model/leakage-model-v2.tmdl).

## 4. How the measures are made

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Rules</b><br/>One list of<br/>status rules"]
    B["<b>Python script</b><br/>Builds each<br/>measure"]
    D["<b>TMDL file</b><br/>19 measures<br/>6 relationships"]
    E["<b>Power BI</b><br/>TMDL view<br/>Apply"]
    F["<b>Checks</b><br/>DAX and SQL give<br/>the same numbers"]
    A --> B --> D --> E --> F
    F -->|a rule changes| A
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class D,E k4
```

The rules are written one time, at the top of a [Python script](semantic-model/tools/gen_measures_tmdl.py). The script writes the 19 measures and 6 relationships. When a rule changes, one line changes and every measure follows.

| Step | Tool | Result |
|---|---|---|
| **1 · Write the rule** | [gen_measures_tmdl.py](semantic-model/tools/gen_measures_tmdl.py) | New TMDL file |
| **2 · Remove old links** | [remove_leakage_relationships.csx](semantic-model/tools/remove_leakage_relationships.csx) in Tabular Editor | No "ambiguous path" error |
| **3 · Apply** | TMDL view in Power BI Desktop | Measures and links are replaced |
| **4 · Check** | DAX and SQL checks below | The same numbers in both |

## 5. Checks

| Check | Where | Must be |
|---|---|---|
| The 6 relationships | [validate_model.dax](semantic-model/checks/validate_model.dax) | One to many, one direction |
| Number of measures | validate_model.dax | 19, and no old helper |
| Dates, reasons, units with no match | validate_model.dax | 0 |
| Same month by both date tables | validate_model.dax | Difference 0 |
| Services of each unit | [validate_model.sql](semantic-model/checks/validate_model.sql) and DAX | Equal |
| Episode key = prefix + visit ID | [test_queries.sql](pipeline/test_queries.sql) | No rows |
| Reason key and reason text | test_queries.sql | No rows |
| Run the job again | test_queries.sql | Same number of lines |

**Tested for this page.** The job loaded two months of made-up data (8,030 lines) on a local SQL Server. A second run kept 8,030 lines, and the key, prefix and reason checks found no problems. Power BI's own model library reads the TMDL files with no error.

## 6. When something goes wrong

| What you see | Cause | What to do |
|---|---|---|
| The run stopped at the guard | The export is empty or too small | Check the source first. The old data is still there |
| The run failed at export | Four errors from the source for one unit | Run it again later |
| No run at all | The password of the task account changed | Use a service account for the task |
| Teams asks for a prefix | A new unit in the source | Add the prefix. The next run corrects all months |
| Unknown status in the log | The source has a new status | Add one rule to the script |
| The last day of a month is not complete | The job ran in the morning of that day | Load the finished month again on day 1 |

## 7. From a measure to an AI answer

The company's knowledge graph is a **team project**. My part here was to describe the leakage measures in it, so an AI agent can find a KPI, use the right filter and explain what drives it.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    M["<b>Power BI model</b><br/>Measures and<br/>their IDs"]
    R["<b>Business meaning</b><br/>Names, definitions<br/>and drivers"]
    S["<b>Python script</b><br/>Fills the<br/>catalogue rows"]
    V["<b>ID check</b><br/>Every ID exists<br/>in the model"]
    K["<b>Knowledge graph</b><br/>KPI, measure,<br/>filter, driver"]
    A["<b>AI agent</b><br/>Finds and explains<br/>the KPI"]
    M --> S
    R --> S
    S --> V --> K --> A
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class M,R k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class V k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class K,A k4
```

| Row in the graph | What it says | Example |
|---|---|---|
| **KPI** | Name, meaning, and if higher is better | Leaked Services %, lower is better |
| **Measure** | Which measure gives the number | Leaked Services % |
| **Comparison** | Now, and the months before | Average of the last 3 months |
| **Filter** | The KPI in one situation | Only lab, or only "No show" |
| **Driver** | What can explain a change | Lab leakage can lower the lab referral rate |

## 8. Next step (design only)

This part is a plan and is not built yet. The same idea can serve the whole weekly patient experience report.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Sources</b><br/>Surveys, complaints<br/>service leakage"]
    B["<b>SQL layer</b><br/>As received, clean<br/>and history"]
    R["<b>Rules R1 to R7</b><br/>Each change<br/>is in a log"]
    P["<b>Power BI</b><br/>All the numbers"]
    D["<b>AI draft</b><br/>Text and likely<br/>causes, no numbers"]
    H["<b>Owner</b><br/>Checks and<br/>chooses the action"]
    O["<b>Output</b><br/>Word report and<br/>followed actions"]
    A --> B --> R --> P --> D --> H --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B,R k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class P k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class D,H k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Rule | What it corrects |
|---|---|
| **R1 · Copies** | The same complaint sent many times is counted once |
| **R2 · Payer type** | Some accounts in the insured list are really cash |
| **R3 · Status** | The newest status of the patient is used |
| **R4 · Department** | A confirmed issue moves to the department that caused it |
| **R5 · Missing data** | The missing share is shown next to each percentage |
| **R6 · Same names** | One list of codes and one percentage scale |
| **R7 · Logic** | Closed is never more than total. Changes are calculated, not typed |

- The AI writes text only. It never makes a number.
- A cause is "likely" until a person confirms it.
- Names of patients and staff are hidden before any text goes to the AI.

## 9. Speed and quality

- Patient columns are removed before the data reaches SQL Server.
- The billing side is cut to the chosen dates first, so a doctor table stays fast.
- Two small bridges replace one big many-to-many link.
- Each relationship is written in full in the TMDL file. A link that was changed by hand goes back to the right setting.
- Every run writes one row in a log: rows, time of each step, and problems.

---

[← Project page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
