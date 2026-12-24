# 🛠️ Technical guide: Strategic Projects Portfolio Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

Projects report: 19 pages (9 with content, 10 pop-ups) · 3 field parameters · 16 bookmarks · drill-through. Project control audit: 1 page · 20 visuals · 16 bookmarks · metric switch.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The reports and their data are private, so the diagrams show how they work and not the data. At work these are two report files. The live demo joins them. The audit has its own section: [8. Project control audit](#8-project-control-audit).

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Projects | Power Query | One row for each project: department, region, BU, tier, status, progress, planned progress, SPI, dates |
| Milestones, Tasks | Power Query | The work in each project, with planned and real dates |
| Revenue, KPI | Power Query | Target and actual for each month, and the KPI with its start date |
| Updates, Escalations | Power Query | News and problems |
| Departments, Regions, Business units, Companies | Power Query | Lookup tables for the slicers |
| Consolidated projects | DAX | Project → milestone → task in one table, for the weekly page |
| Role assignment | DAX | One row for each person and role in a project |
| Updates with tasks | DAX | Each update with its tasks in one text |
| Calendar, employee names, parameters | DAX | Dates, one list of people, and the [field parameters](#4-field-parameters) |

| Relationship | Filter direction |
|---|---|
| Revenue, updates, escalations → projects | Single |
| Milestones → projects, tasks → milestones | Both, so a task filter also changes the projects |
| Projects → departments | Both |
| Projects → region, BU, company | Single |
| Role assignment → projects | Single |

**Target and actual in one column.** With *Type* in the legend, one chart shows both, and a new type (for example *Forecast*) needs no new measure.

**One row for each person and role.** A project has an owner, two PMO members, a creator and a follow-up person. In the role table each one is a row, so one slicer finds all projects of a person.

**Row-level security:** five roles decide who sees which projects and escalations.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: Dataverse</b><br/>Projects, milestones<br/>tasks, updates<br/>escalations"]
    A2["<b>Input: Dataverse</b><br/>Revenue: 24 columns<br/>12 actual, 12 target"]
    B["<b>Layer 1 · Clean</b><br/>Fewer columns<br/>clear names<br/>only active rows"]
    U["<b>Layer 2 · Reshape</b><br/>Columns to rows<br/>Table.Unpivot"]
    V["<b>Layer 3 · Split</b><br/>Actual or Target<br/>and the month<br/>Table.SplitColumn"]
    M["<b>Output</b><br/>12 tables<br/>in the model"]
    A --> B --> M
    A2 --> U --> V --> M
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,A2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class U,V k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class M k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the tables** | `CommonDataService.Database` | Dataverse | 12 raw tables | One source for all projects |
| 2 | **Remove columns** | `Table.RemoveColumns` | System columns and links to other tables | Smaller tables | A Dataverse table brings many columns that no chart uses |
| 3 | **Clear names** | `Table.RenameColumns` | Technical names | Names such as `ProjectName` | The same words as in the report |
| 4 | **Only active rows** | `Table.SelectRows` | Cancel status | Active milestones and tasks | Cancelled work must not count |
| 5 | **Fill the empty cells** | `Table.ReplaceValue` | Empty task values | A text or a number | Nothing is lost in a filter |
| 6 | **Unpivot the revenue** | `Table.Unpivot` | 24 month columns | 1 row for each month | One value column for all charts |
| 7 | **Split the name** | `Table.SplitColumn` `Splitter.SplitTextByPositions` | `ActualMonth1`, `TargetMonth1` | `Type` and `Month` | The type can be used in the legend |

The report reads Dataverse only. Records from the old lists were moved there first, so the report does not join two systems.

## 3. DAX

**Tables made with DAX**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input</b><br/>Projects<br/>milestones, tasks"]
    B["<b>Join</b><br/>Project + milestone<br/>+ task<br/>NATURALLEFTOUTERJOIN"]
    C1["<b>Add</b><br/>Task or subtask?<br/>No milestones?<br/>ADDCOLUMNS, IF"]
    O["<b>Output</b><br/>Weekly page"]
    D["<b>Input</b><br/>5 person columns<br/>of a project"]
    E["<b>Put under each other</b><br/>One row for each role<br/>UNION, SELECTCOLUMNS"]
    O2["<b>Output</b><br/>Person slicer<br/>on the owner page"]
    A --> B --> C1 --> O
    D --> E --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,D k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B,E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class C1 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

**Measures and columns**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: tasks</b><br/>Planned and real dates"]
    I1["<b>Input: one project</b><br/>Progress, plan, SPI<br/>due date, end date"]
    I2["<b>Input: revenue</b><br/>Value + type"]
    A["<b>Layer 1 · Dates</b><br/>Start and end<br/>of each milestone<br/>CALCULATE, MIN, MAX"]
    B["<b>Layer 1 · Read</b><br/>Values of the project<br/>SELECTEDVALUE"]
    D["<b>Layer 1 · Split</b><br/>Target, actual<br/>CALCULATE, SUM"]
    A2["<b>Layer 2 · Status</b><br/>Late, At Risk<br/>Done On Time<br/>IF, TODAY"]
    B2["<b>Layer 2 · Compare</b><br/>Days late, gap<br/>DATEDIFF, ABS"]
    D2["<b>Layer 2 · Achieved</b><br/>DIVIDE, ROUND"]
    W["<b>Layer 3 · In words</b><br/>One sentence<br/>SWITCH, FORMAT"]
    O["<b>Output</b><br/>Milestone table"]
    O2["<b>Output</b><br/>Page of<br/>one project"]
    I --> A --> A2 --> O
    I1 --> B --> B2 --> W
    I2 --> D --> D2 --> W
    W --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I1,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B,D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A2,B2,D2 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **Table** | Consolidated projects | `NATURALLEFTOUTERJOIN` `SELECTCOLUMNS` `ADDCOLUMNS` | Projects, milestones, tasks | One table with three levels. A project with no milestone stays in it |
| **Table** | Role assignment | `UNION` `SELECTCOLUMNS` | 5 person columns | Person, role, project |
| **Table** | Updates with tasks | `CONCATENATEX` `FILTER` `RELATED` | Updates, tasks | All tasks of an update in one text |
| **Table** | Employee names | `UNION` `DISTINCT` `FILTER` | Owners of projects and tasks | Each name once |
| **Table** | Calendar | `CALENDAR` `ADDCOLUMNS` `REMOVEFILTERS` | First and last milestone date | Dates + 30 days |
| **1 · Dates** | `Milestone Baseline End`, `Milestone Actual End`… | `CALCULATE` `MAX` `MIN` `FILTER` | Tasks of the milestone | Dates of the milestone |
| **2 · Status** | `MilestoneCalculatedStatus` | `IF` `ISBLANK` `TODAY` | Planned end, real end | Late, At Risk (7 days or less), In Progress, Done On Time, Done Late, Unassigned |
| **1 · Count** | `CountTasks`, `CountUpdates`, `CountMilestones` | `COUNTROWS` `IF` `ISBLANK` | Rows in the filter | A number, and 0 when it is empty |
| **1 · Count** | `CountEscalations` | `DISTINCTCOUNT` | Escalation ID | Each escalation once |
| **1 · Count** | `CountDelayedProjects` | `CALCULATE` `COUNT` `FILTER` | Project status | Delayed projects |
| **2 · Compare** | `FinalVariance` | `SELECTEDVALUE` `DATEDIFF` `TODAY` | Due date, real end or today | Days late, never less than 0 |
| **3 · In words** | `VarianceMessage` | `SWITCH` `FORMAT` `ABS` | Days before or after the due date | "12 days after the deadline" |
| **3 · In words** | `SPIMessage` | `SWITCH` `TRUE` `FORMAT` | Progress - plan, SPI | "Minor delay", "Ahead of schedule" |
| **3 · In words** | `FinalProjectStatus` | `SWITCH` `IF` `FORMAT` | Progress, due date and SPI | The two messages in one sentence |
| **3 · In words** | `AchievementSummary` | `CALCULATE` `SUM` `DIVIDE` `ROUND` `SWITCH` | Target and actual of the project | "Achieved 78% of the target", or why there is no number |
| **Format** | `FinancialValueFormatted` | `SUM` `ABS` `SWITCH` `FORMAT` | Money | K, M or B |
| **Column** | `RealMonthName` | `RELATED` `EDATE` `FORMAT` | "Month3" + KPI start date | The real month, such as March |

**Safe with empty values:** each message first tests that its inputs exist. If not, it says "No data available" and does not show a wrong number.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SELECTEDVALUE` | Reads the value when only one is selected | All messages on the page of one project |
| `SWITCH(TRUE())` | Picks the first rule that is true | Status, messages, K / M / B |
| `IF` `ISBLANK` | Tests an empty value | 0 in a card, "No Milestones" |
| `CALCULATE` | Changes the filter of a calculation | Target and actual from one value column |
| `DATEDIFF` `TODAY` | Days between two dates | Days late |
| `UNION` `SELECTCOLUMNS` | Puts columns under each other | One row for each role |
| `NATURALLEFTOUTERJOIN` | Joins two tables and keeps all rows of the first | Project, milestone and task |
| `FILTER` | Keeps some rows of a table | Leaves out the cancelled rows |
| `COUNTROWS` | Counts rows | Milestones, tasks, updates |
| `DISTINCTCOUNT` | Counts each value once | Escalations, and projects in the daily log |
| `DIVIDE` | Divides, with no error for zero | Achieved %, empty milestones % |
| `MIN` `MAX` | Lowest and highest value | Dates of a milestone, the newest day in the log |
| `NAMEOF` | Points to a column or measure | The field parameters |


## 4. Field parameters

| Parameter | Choices | Where |
|---|---|---|
| `ProjectCategory` | Departments, regions, strategies, subcategories, BUs, tiers | *Number of projects* and *% completion* on the summary page |
| `Entity-Dep` | Departments or entities that have a delay | Delay chart on the summary page |
| `KPI-Obj` | Assigned employee, project objective, main objective | Page of one project |

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: button slicer</b><br/>Department, region<br/>strategy, subcategory<br/>BU, tier"]
    B["<b>Parameter table</b><br/>Name, field, order<br/>NAMEOF"]
    C0["<b>Output: bars</b><br/>Number of projects"]
    C1["<b>Output: bars</b><br/>% completion"]
    A --> B
    B --> C0
    B --> C1
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0,C1 k4
```

A **button slicer** shows the six choices. The parameter is on the axis of the bar charts, so two charts do the work of twelve.

## 5. Pop-ups on the charts

Ten hidden pages open when you point at a chart. They are **report page tooltips**: [how to build one](../../COMPONENTS.md#6-pop-up-on-a-chart-report-page-tooltip).

| Pop-up page | Size | Shows |
|---|---|---|
| Expected revenue | 300 × 150 | Target and actual |
| Average completion | 150 × 150 | One progress gauge |
| Projects by subcategory | 320 × 240 | Progress gauge, target and actual |
| **Project profile** (progress) | 500 × 350 | Name, priority, status |
| **Project profile** (money) | 400 × 300 | Progress gauge, status, priority, target and actual |
| **BU completion** | 700 × 450 | Progress by BU and by department |
| **BU revenue** | 700 × 450 | Revenue by BU and by department |
| **Entity profile** | 500 × 150 | Progress gauge, projects by category |
| Entity summary | 320 × 240 | Projects by category, target and actual |
| Entity completion | 320 × 240 | Progress gauge, status, priority |

**The live demo shows four ideas from this list:**

| Pop-up in the demo | Point at |
|---|---|
| Entity profile | A department, region, tier… on the overview |
| Project profile | A project in a list or bar chart |
| BU and department revenue | A region, subcategory, category or month |
| BU and department progress | A region or subcategory of the enabling projects |

<p align="center"><img src="page-popup.png" width="70%" alt="A pop-up page over a bar of the progress chart"></p>

The page sends its filters and the bar to the pop-up, so a small page answers "what is behind this bar?" without a click.

## 6. Bookmarks

| Bookmarks | Use |
|---|---|
| `OVERVIEW2`, `MILESTones2`, `UPDATES2`, `REVENUE2` | The four **tabs** on the page of one project |
| `TreeView`, `TableView` | Milestones as a tree or as a table |
| `viewmain`, `viewsub`, `viewsubl2` (and the same with `%`) | Views for main projects, subprojects and the second level |
| `viewrevenueentity`, `viewnonrevenueentity` | Revenue or non revenue view |
| `update`, `Escalate` | Views for updates and escalations |

Each tab is a button with **Action > Bookmark**. [How to build tabs](../../COMPONENTS.md#2-tabs-inside-one-page)

## 7. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator on each page. |
| **Clear all filters** | Button with the action **Clear all slicers**. No bookmark. |
| **Full-screen dashboard** | Button with the action **Web URL**. |
| **Check details of the selected project** | Button with the action **Drill through**. It is grey until a project is selected, and its tooltip says "Select a project name from table". |
| **Back** | Button with the action **Back**. |
| **Search for a project** | Text search custom visual on the project name. |
| **Filters** | 11 to 14 dropdown slicers at the top of the page. |
| **Progress and SPI** | Gauges with a target. |
| **Page of one project** | Hidden drill-through page, 4500 × 2500. |

**Filter icon:** the report has its slicers on the page. In the live demo they are in a panel behind the funnel icon. [How to build it with two bookmarks](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 8. Project control audit

The audit asks two questions every month: is the plan good, and does the team update it? It reads the same project tables, and a daily log for the history.

| Table | Made in | Role |
|---|---|---|
| Daily summary | DAX | Today: one row for each project with its score, SPI and counts |
| Daily log | Power Query, from a SharePoint list | The same numbers for each day, so there is a history |
| Metrics | DAX | Names for the metric switch, with no link to other tables |

The daily log is linked to the projects by the project number. Department, region and person come from the project, so the log stays small.

### Reading the daily log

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

### The score and the trend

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

**Is the metric switch a field parameter?** No. It is a separate table, made with `DATATABLE`, and a measure. [Compare the two ways](../../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

### Parts of the audit pages

| Component | How it is made |
|---|---|
| **Four gauges** | Gauge visuals with a target line: SPI, progress, score and empty milestones. |
| **Projects by SPI range** | Bar chart on the range column. |
| **Month, department and region** | Matrix with three row levels, opened with + and -. |
| **Colours in the matrix** | Data bars, and background colour rules. [How to build it](../../COMPONENTS.md#10-conditional-colours) |
| **Metric switch** | Button slicer on the *Metrics* table. |
| **Project list** | Table with SPI range, updates, milestones and tasks. The demo sorts it by score. |
| **Show and hide** | 16 bookmarks. Each one shows a group of visuals and hides another. [How to build it](../../COMPONENTS.md#2-tabs-inside-one-page) |

**In the demo** the audit counts only started projects, so its last month always agrees with the other pages. The trend chart has ten choices, and the work report has four.

## 9. Speed and quality

- Field parameters and bookmarks in place of copied pages.
- Pop-up pages have two or three visuals, because they run each time you point at a bar.
- Detail tables are on the project page, which opens for one project only.
- The page asks for a lot: more than 10 slicers on a page is slow, because each one runs a query. **Next step:** move the less used ones to the filter panel.
- Milestone dates are calculated columns that search the task table for each row. **Next step:** group the tasks by milestone in Power Query, which is faster at refresh.
- *Auto date/time* is on, so Power BI makes a hidden date table for each date column. **Next step:** turn it off and use the calendar only.
- **Audit:** each call to the log asks only for the columns that the report needs, and if one group cannot be read, the other groups still load.
- **Audit:** the score is saved in the log each day, so old months are not calculated again. **Next step:** load only the new days (incremental refresh), because old days never change.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
