# 🛠️ Technical guide: Report Submission Compliance Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

2 pages · 86 visuals · 28 bookmarks for pop-ups and tabs · no field parameters.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Plan of each function | Power Query | The planned files: name, type, frequency, deadline |
| Files of each function | Power Query | The files that were sent: date and parts of the name |
| Content plan | DAX | All plans in one table |
| Submitted files | DAX | All sent files in one table |
| Compliance | DAX | Each sent file with its plan row, due date and points |
| Library status and log | Power Query | Status of each document library, and its problems |
| Functions | Power Query | List for the slicers |

The plan and the files have no common number. The report finds the plan row of a file by its folder, its function and its name.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: plans</b><br/>Workbook of<br/>each function"]
    B["<b>Input: files</b><br/>File list of<br/>each function"]
    C["<b>Clean</b><br/>Headers and types<br/>PromoteHeaders"]
    D["<b>Clean</b><br/>Headers and types<br/>PromoteHeaders"]
    U["<b>Put together</b><br/>1 plan table<br/>1 file table<br/>UNION"]
    M["<b>Find the plan</b><br/>Folder, function<br/>and file name<br/>CONTAINSSTRING"]
    O["<b>Load</b><br/>Compliance<br/>table"]
    A --> C --> U
    B --> D --> U
    U --> M --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class C,D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class U k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Read the workbooks** | `Excel.Workbook` `Web.Contents` | Plan and file list of each function | Raw tables | Each function keeps its own workbook |
| 2 | **Headers and types** | `Table.PromoteHeaders` `Table.TransformColumnTypes` | Raw tables | Dates, numbers, text | Late days need real dates |
| 3 | **Put together (DAX)** | `UNION` | Tables of all functions | One plan table, one file table | One measure works for all functions |
| 4 | **Find the plan row (DAX)** | `FILTER` `CONTAINSSTRING` `LOWER` `TRIM` `MAXX` | A sent file and the plan | Deadline, type, region and frequency of the file | Small and capital letters and extra spaces do not matter |
| 5 | **Month as a number (DAX)** | `DATEVALUE` `MONTH` `ISERROR` | "March" or "Mar" | 3 | People write months in different ways |

## 3. DAX

**The points of one file (80)**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: plan</b><br/>Frequency, month<br/>deadline day"]
    J["<b>Input: file</b><br/>Sent date and<br/>file name"]
    D["<b>Due date</b><br/>Rule for each<br/>frequency<br/>SWITCH, DATE"]
    L["<b>Late days</b><br/>Due date to<br/>sent date<br/>DATEDIFF"]
    T["<b>Plan, date: 60</b><br/>5 points less<br/>for each late day<br/>IF"]
    N["<b>Name: 20</b><br/>4 parts, 5 points<br/>for each one<br/>IF, OR"]
    O["<b>Output</b><br/>Points of the<br/>file, out of 80"]
    I --> D --> L --> T --> O
    J --> L
    J --> N --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,J k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class L k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class T,N k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Part | Points | Rule |
|---|---|---|
| **In the plan** | 30 | The file has a row in the content plan |
| **On time** | 30 | 5 points less for each late day. From day 6: 0 |
| **Name** | 20 | File type, year, month and PDCA step: 5 points for each one |

**How the due date is found**

| Frequency | Due date |
|---|---|
| Weekly | The Sunday of the next week |
| Every two weeks | Day 15, or day 30 (the last day in February) |
| Monthly report | The deadline day of the next month |
| Monthly plan | The deadline day of the month before |
| Quarterly | The deadline day of the month after the quarter |

**From files to a function**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: files</b><br/>Points of each<br/>file, out of 80"]
    P["<b>Input: plan</b><br/>Planned number<br/>of files"]
    A["<b>Layer 1 · Add</b><br/>All points<br/>SUM, ALLEXCEPT"]
    B["<b>Layer 1 · Add</b><br/>Planned files<br/>SUM, ALLEXCEPT"]
    F["<b>Layer 2 · Divide</b><br/>Points ÷<br/>(files × 80)<br/>DIVIDE"]
    O["<b>Output</b><br/>Gauge, trend<br/>functions"]
    I --> A --> F
    P --> B --> F
    F --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,P k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class F k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Example** with made-up numbers. A function plans 4 files and sends 3. They get 80, 75 and 50 points. Score = 205 ÷ (4 × 80) = **64%**. The missing file has 0 points.

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **Table** | Content plan, submitted files | `UNION` | Tables of each function | Two tables |
| **Table** | Compliance | `ADDCOLUMNS` `FILTER` `CONTAINSSTRING` `MAXX` | File and plan | The file with the values of its plan row |
| **Column** | Due date | `IF` `SWITCH` `DATE` `WEEKDAY` `EOMONTH` | Frequency, month, deadline | The last day to send the file |
| **Column** | Late days | `DATEDIFF` | Due date, sent date | Number of days, or 0 |
| **Column** | Points for plan and date | `IF` `VALUE` | Late days | 30 to 60 |
| **Column** | Points for the name | `IF` `OR` `SWITCH` | Parts of the name | 0 to 20 |
| **1 · Add** | Points and planned files | `SUM` `CALCULATE` `ALLEXCEPT` | Compliance and plan | Two totals for each function |
| **2 · Divide** | Score | `DIVIDE` | Layer 1 | Per cent of the possible points |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `UNION` | Puts tables under each other | One table for all functions |
| `CONTAINSSTRING` | Looks for a text inside a text | Finds the plan name in the file name |
| `MAXX` | Highest value of the rows found | Takes one value from the plan row |
| `SWITCH` | Picks a result from a list | Due date rule of each frequency |
| `EOMONTH` | Last day of a month | Due dates at the end of a month |
| `DATEDIFF` | Counts the days between two dates | Late days |
| `ALLEXCEPT` | Removes all filters but one | The total of a function stays complete |
| `DIVIDE` | Divides, with no error for zero | Score of a function with no plan yet |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Pop-ups and tabs** | Groups of visuals, buttons and bookmarks: one bookmark shows a group and hides the others. [How to build it](../../COMPONENTS.md#2-tabs-inside-one-page) |
| **Two gauges** | Score of the function, and sent files against the plan. |
| **Late files** | Table with due date, sent date, late days and points. |
| **Status of the libraries** | Pie charts and tables. |
| **Problem log** | Table with a date slicer. |

**Not used in this report:** field parameters, drill-through. **In the live demo** the slicers are in a panel behind the funnel icon, and the pop-up lists are normal pages. [How to build a filter panel](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- The points are columns, so the page only adds and divides.
- A file with no plan row is not in the score, so extra files do not change it.
- In the demo, the rules are written on the page, so a function can check its own points.
- **Next step:** put the due dates and points in a small rules table, so a rule can change without a new formula.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
