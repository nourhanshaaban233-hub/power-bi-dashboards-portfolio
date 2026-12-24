# 🛠️ Technical guide: Project Control Audit Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

1 page · 20 visuals · 16 bookmarks · metric switch with a disconnected table.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data. The live demo has more choices in the trend chart than the report, which has four.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Projects | Power Query | One row for each project: department, region, person |
| Milestones, tasks, updates, KPIs, escalations | Power Query | The details of each project |
| Daily summary | DAX | Today: one row for each project with its score, SPI and counts |
| Daily log | Power Query, from a SharePoint list | The same numbers for each day, so there is a history |
| Metrics | DAX | Names for the metric switch, with no link to other tables |

The daily log is linked to the projects by the project number. Department, region and person come from the project, so the log stays small.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: daily log</b><br/>Highest row<br/>number"]
    B["<b>Make groups</b><br/>0, 5,000, 10,000<br/>List.Numbers"]
    C["<b>Read each group</b><br/>Only needed<br/>columns<br/>Web.Contents"]
    D["<b>Open the rows</b><br/>Lists and records<br/>to columns<br/>Table.Expand…"]
    E["<b>Types, empty = 0</b><br/>SPI, progress<br/>ReplaceValue"]
    F["<b>SPI range</b><br/>Below, at or<br/>above 85%<br/>AddColumn"]
    O["<b>Load</b><br/>Daily log"]
    A --> B --> C --> D --> E --> F --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B,C k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class E,F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Find the size** | `Web.Contents` `Json.Document` | The newest row of the log | The highest row number | The query must know how many groups to read |
| 2 | **Make the groups** | `List.Numbers` `Number.RoundUp` `Table.FromList` | Highest row number | Start and end number of each group | SharePoint gives at most 5,000 rows in one call |
| 3 | **Read each group** | `Web.Contents` `try…otherwise` | Start and end number | The rows of each group | All days arrive, also when the log grows |
| 4 | **Open the rows** | `Table.ExpandListColumn` `Table.ExpandRecordColumn` | A list inside each row | One row for each project and day | Visuals need a flat table |
| 5 | **Types and empty values** | `Table.TransformColumnTypes` `Table.ReplaceValue` | Text and empty cells | Dates and numbers. Empty SPI and progress become 0 | A project with no value stays in the audit |
| 6 | **SPI range** | `Table.AddColumn` | SPI | Below, at or above 85% | The chart and the filter use one text column |

## 3. DAX

**The project score.** Two questions: does the plan have enough milestones, and is there work under them?

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: milestones</b><br/>Cancelled ones<br/>are not counted"]
    J["<b>Input: tasks</b><br/>Cancelled and<br/>extra ones are<br/>not counted"]
    A["<b>Layer 1 · Count</b><br/>Milestones<br/>COUNTROWS"]
    B["<b>Layer 1 · Count</b><br/>With tasks<br/>COUNTROWS<br/>FILTER"]
    E["<b>Layer 2 · Empty</b><br/>No tasks ÷ all<br/>DIVIDE"]
    P["<b>Layer 3 · Points</b><br/>Up to 50 + 25<br/>or 50<br/>SWITCH, MIN"]
    O["<b>Output</b><br/>Score<br/>0 to 100"]
    I --> A --> E
    J --> B --> E
    I --> B
    A --> P
    E --> P --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,J k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class P k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Question | Points |
|---|---|
| How many milestones? | 10 for each one, 50 at most |
| Less than half of them are empty? | Yes: 50. No: 25 |

**Example** with made-up numbers:

| Project | Milestones | With tasks | Empty | Score |
|---|---|---|---|---|
| A | 6 | 5 | 17% | 50 + 50 = **100** |
| B | 3 | 2 | 33% | 30 + 50 = **80** |
| C | 4 | 1 | 75% | 40 + 25 = **65** |

**From the daily log to one number**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: daily log</b><br/>Many days for<br/>each project"]
    M["<b>Input: choice</b><br/>Metrics table<br/>with no link"]
    A["<b>Newest day</b><br/>Of this filter<br/>MAX"]
    B["<b>Updates</b><br/>Only that day<br/>CALCULATE, SUM"]
    S["<b>Trend</b><br/>Which measure?<br/>SELECTEDVALUE<br/>SWITCH"]
    O["<b>Output</b><br/>Cards, matrix<br/>trend chart"]
    I --> A --> B --> O
    I --> S
    M --> S --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,M k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B,S k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Why not add the days?** The log writes the total of each project every day. A project with 4 updates has the number 4 in each row. Adding 30 days would show 120.

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | Milestones, tasks, updates, KPIs, escalations | `COUNTROWS` `FILTER` | Detail tables | Five numbers without the cancelled rows |
| **2 · Empty** | Empty milestones % | `DIVIDE` `IF` | Milestones with and without tasks | Part of the plan with no work |
| **3 · Points** | Project score | `SWITCH` `IF` `MIN` | Layer 1 and layer 2 | 0 to 100 |
| **Column** | SPI | `CALCULATE` `AVERAGE` `FILTER` `ISBLANK` | Real and planned progress | Real ÷ planned. Empty when there is no plan |
| **Table** | Daily summary | `SUMMARIZE` | All measures | One row for each project, ready for the log |
| **Log** | Last updates | `MAX` `CALCULATE` `SUM` | Daily log | Total of the newest day |
| **Log** | Expected updates | `DISTINCTCOUNT` | Projects in the filter | Projects × 3 |
| **Log** | Selected metric | `SELECTEDVALUE` `SWITCH` `AVERAGE` | Choice of the reader | Score, SPI, progress or empty milestones |

**Is it a field parameter?** No. It is a separate table, made with `DATATABLE`, and a measure. [Compare the two ways](../../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `COUNTROWS` | Counts rows | Milestones, tasks, updates |
| `FILTER` | Keeps some rows of a table | Leaves out the cancelled rows |
| `DIVIDE` | Divides, with no error for zero | Empty milestones |
| `SWITCH` | Picks a result from a list | Points, and the metric switch |
| `MIN` | Smaller of two values | The score stops at 100 |
| `MAX` | Highest value | The newest day in the log |
| `CALCULATE` | Changes the filter of a calculation | Only the rows of the newest day |
| `DISTINCTCOUNT` | Counts each value once | Projects, because each one has many days |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Four gauges** | Gauge visuals with a target line: SPI, progress, score and empty milestones. |
| **Projects by SPI range** | Bar chart on the range column. |
| **Month, department and region** | Matrix with three row levels, opened with + and -. |
| **Colours in the matrix** | Data bars, and background colour rules. [How to build it](../../COMPONENTS.md#10-conditional-colours) |
| **Metric switch** | Button slicer on the *Metrics* table. |
| **Project list** | Table with SPI range, updates, milestones and tasks. The demo sorts it by score. |
| **Show and hide** | 16 bookmarks. Each one shows a group of visuals and hides another. [How to build it](../../COMPONENTS.md#2-tabs-inside-one-page) |

**Filters:** 9 slicers in the work report. **In the live demo** they are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- Each call asks only for the columns that the report needs.
- The score is saved in the log each day, so old months are not calculated again.
- If one group cannot be read, the other groups still load.
- **Next step:** load only the new days (incremental refresh), because old days never change.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
