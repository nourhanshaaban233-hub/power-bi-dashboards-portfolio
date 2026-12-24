# 🛠️ Technical guide: Teams and SharePoint Checklist Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

5 pages · 2 bookmarks · drill-through.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | Role |
|---|---|
| Process per department | The plan: which checks each department must do |
| Audit rows | The result of each check: department, auditor, month, status, comment |
| Feedback | Advice with area, people and due date |

**Plan and result are two tables.** Only with the plan can the report show a check that nobody did.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: audit list</b><br/>A large<br/>SharePoint list"]
    N["<b>Layer 1 · Batches</b><br/>5,000 rows each time<br/>List.Numbers<br/>Number.RoundUp"]
    W["<b>Layer 2 · Read</b><br/>1 web call<br/>for each batch<br/>Web.Contents<br/>Json.Document"]
    E["<b>Layer 3 · Expand</b><br/>Batches become rows<br/>ExpandListColumn<br/>ExpandRecordColumn"]
    F["<b>Output</b><br/>All audit rows"]
    A2["<b>Input: small lists</b><br/>Plan, feedback<br/>levels"]
    T["<b>Read</b><br/>SharePoint.Tables"]
    F2["<b>Output</b><br/>Plan and feedback"]
    A --> N --> W --> E --> F
    A2 --> T --> F2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,A2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class N,W,T k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F,F2 k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Count the rows** | `Web.Contents` `Json.Document` | Audit list | The highest row number | The query then knows how many batches it needs |
| 2 | **Make the batches** | `List.Numbers` `Number.RoundUp` | Highest number / 5,000 | A list of start numbers | SharePoint gives 5,000 rows at most in one call |
| 3 | **Read each batch** | `Table.AddColumn` `Web.Contents` | Start number | The rows of one batch | All rows arrive, also when the list grows |
| 4 | **Open the result** | `Table.ExpandListColumn` `Table.ExpandRecordColumn` | Batches | 1 row for each check | A normal table for the model |
| 5 | **Small lists** | `SharePoint.Tables` | Plan, levels, feedback | 3 tables | They are small, so the standard way is enough |

**Refresh in the service:** the site address is fixed and the changing part is in `RelativePath`, so Power BI can check the source and refresh on a schedule.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: audit rows</b><br/>Met, Partly met<br/>Not met"]
    I2["<b>Input: plan</b><br/>Category<br/>planned sample %"]
    P["<b>Layer 1 · Points</b><br/>1, 0.5 or 0<br/>SWITCH"]
    A["<b>Layer 2 · Score</b><br/>Points / scored rows<br/>SUMX, DIVIDE"]
    Z["<b>Layer 2 · Done %</b><br/>Scored rows<br/>/ rows with a status<br/>COUNTROWS, INT"]
    B["<b>Layer 2 · Look up</b><br/>Planned sample<br/>of this category<br/>SELECTEDVALUE<br/>CALCULATE, MAX"]
    R["<b>Layer 3 · Compare</b><br/>Done % reached<br/>the plan?<br/>IF"]
    O["<b>Output</b><br/>Gauge, bars<br/>monthly score"]
    O2["<b>Output</b><br/>Completed or<br/>Not Completed"]
    I --> P --> A --> O
    I --> Z --> R --> O2
    I2 --> B --> R
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class P k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A,Z,B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Points** | `StatusScore` (column) | `SWITCH` | Status of the check | Met = 1, Partly met = 0.5, Not met = 0 |
| **2 · Score** | `AvgScore` | `SUMX` `COUNTROWS` `DIVIDE` | Points of the scored rows | Average score. A check with no result does not count |
| **2 · Score** | `AveragePercentMet` | `CALCULATE` `COUNTROWS` `DIVIDE` | Met / scored rows | Share of checks that are fully met |
| **2 · Done %** | `ActualSize` | `CALCULATE` `COUNTROWS` `ISBLANK` `INT` | Scored rows / rows with any status | How much of the work was really checked |
| **2 · Look up** | `getAuditLevel`, `getplansamplesize` | `SELECTEDVALUE` `CALCULATE` `MAX` `ISBLANK` | Auditor + category | The level and the sample of this category. If there is none, the *Strategic* one |
| **3 · Compare** | `CompletionStatus` | `IF` | `ActualSize`, `getplansamplesize` | Completed when the done % is not below the plan |
| **Column** | Month for sorting | `SWITCH` | Month | "1 - January", so the months sort in the right order |
| **Table** | Feedback summary | `GROUPBY` `COUNTX` `ADDCOLUMNS` `FILTER` | Feedback list | Number of comments for each area |

**Example.** Four checks: Met, Met, Partly met, Not met.

| Step | Calculation | Result |
|---|---|---|
| Points | 1 + 1 + 0.5 + 0 | 2.5 |
| `AvgScore` | 2.5 / 4 | 0.63 |
| `AveragePercentMet` | 2 / 4 | 50% |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SUMX` | Adds a value row by row | Points of all checks |
| `DIVIDE` | Divides, and is safe with 0 | Score and share |
| `CALCULATE` | Changes the filter of a calculation | Only rows with a result |
| `SELECTEDVALUE` | Reads one chosen value | Auditor and category of the row |
| `SWITCH` | Picks a result from a list | Points for each status |
| `GROUPBY` `COUNTX` | Groups a table and counts | Feedback summary |


## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. |
| **Overall and Details views** | Two bookmarks, `overall` and `Details`. |
| **Audit and feedback details** | Button with the action **Drill through**. It opens a hidden page for one department. |
| **Score of one department** | Gauge with `AvgScore` on the drill-through page. |
| **Choose an area** | Button slicer on the category. |
| **Monthly score** | Area chart by month and area (a line chart in the live demo). |
| **Checks of each department** | Matrix: process, then activity. |

**Field parameters are not used here:** the area buttons are a normal slicer on a column. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- The score is one average, so it works for a department, an auditor, an area or a month without new measures.
- The sample size is a rule in one measure. If the rule changes, one formula changes.
- **Next step:** add a date table, so the report can also compare years.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
