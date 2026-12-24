# 🛠️ Technical guide: Strategic Projects Portfolio Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

19 pages (9 with content, 10 pop-ups) · 3 field parameters · 16 bookmarks · drill-through.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: Dataverse</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Projects, milestones&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;tasks, updates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;escalations&nbsp;&nbsp;&nbsp;"]
    A2["&nbsp;&nbsp;&nbsp;<b>Input: Dataverse</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Revenue: 24 columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;12 actual, 12 target&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Fewer columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;clear names&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;only active rows&nbsp;&nbsp;&nbsp;"]
    U["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Reshape</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Columns to rows&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Table.Unpivot&nbsp;&nbsp;&nbsp;"]
    V["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Split</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Actual or Target&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and the month&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Table.SplitColumn&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;12 tables&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;in the model&nbsp;&nbsp;&nbsp;"]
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Projects&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;milestones, tasks&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Join</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Project + milestone&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;+ task&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NATURALLEFTOUTERJOIN&nbsp;&nbsp;&nbsp;"]
    C1["&nbsp;&nbsp;&nbsp;<b>Add</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Task or subtask?&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;No milestones?&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ADDCOLUMNS, IF&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Weekly page&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;5 person columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;of a project&nbsp;&nbsp;&nbsp;"]
    E["&nbsp;&nbsp;&nbsp;<b>Put under each other</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;One row for each role&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;UNION, SELECTCOLUMNS&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Person slicer&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;on the owner page&nbsp;&nbsp;&nbsp;"]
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: tasks</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Planned and real dates&nbsp;&nbsp;&nbsp;"]
    I1["&nbsp;&nbsp;&nbsp;<b>Input: one project</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Progress, plan, SPI&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;due date, end date&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: revenue</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Value + type&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Dates</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Start and end&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;of each milestone&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE, MIN, MAX&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Read</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Values of the project&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SELECTEDVALUE&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Split</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Target, actual&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE, SUM&nbsp;&nbsp;&nbsp;"]
    A2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Status</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Late, At Risk&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Done On Time&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;IF, TODAY&nbsp;&nbsp;&nbsp;"]
    B2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Compare</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Days late, gap&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DATEDIFF, ABS&nbsp;&nbsp;&nbsp;"]
    D2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Achieved</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DIVIDE, ROUND&nbsp;&nbsp;&nbsp;"]
    W["&nbsp;&nbsp;&nbsp;<b>Layer 3 · In words</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;One sentence&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SWITCH, FORMAT&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Milestone table&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Page of&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;one project&nbsp;&nbsp;&nbsp;"]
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
| `NAMEOF` | Points to a column or measure | The field parameters |


## 4. Field parameters

| Parameter | Choices | Where |
|---|---|---|
| `ProjectCategory` | Departments, regions, strategies, subcategories, BUs, tiers | *Number of projects* and *% completion* on the summary page |
| `Entity-Dep` | Departments or entities that have a delay | Delay chart on the summary page |
| `KPI-Obj` | Assigned employee, project objective, main objective | Page of one project |

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Department, region&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;strategy, subcategory&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;BU, tier&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, field, order&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    C0["&nbsp;&nbsp;&nbsp;<b>Output: bars</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Number of projects&nbsp;&nbsp;&nbsp;"]
    C1["&nbsp;&nbsp;&nbsp;<b>Output: bars</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;% completion&nbsp;&nbsp;&nbsp;"]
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

## 8. Speed and quality

- Field parameters and bookmarks in place of copied pages.
- Pop-up pages have two or three visuals, because they run each time you point at a bar.
- Detail tables are on the project page, which opens for one project only.
- The page asks for a lot: more than 10 slicers on a page is slow, because each one runs a query. **Next step:** move the less used ones to the filter panel.
- Milestone dates are calculated columns that search the task table for each row. **Next step:** group the tasks by milestone in Power Query, which is faster at refresh.
- *Auto date/time* is on, so Power BI makes a hidden date table for each date column. **Next step:** turn it off and use the calendar only.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
