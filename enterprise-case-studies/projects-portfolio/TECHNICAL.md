# 🛠️ Technical guide: Strategic Projects Portfolio Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

19 pages (9 with content, 10 pop-ups) · 3 field parameters · 16 bookmarks · drill-through.

> **What is real here.** Pages, visuals, buttons, bookmarks and parameters are listed from my report. The report is private, so its code is not published. The diagrams show the layers, the functions, the input and the output.

## 1. Model

| Table | Role |
|---|---|
| Projects | One row for each project: department, region, BU, tier, status, progress, planned progress, SPI, dates |
| Revenue | Targets and actuals by month. The column *Type (A/T)* says which one a row is |
| Milestones, Sub-tasks | Tasks of each project, with planned and real dates |
| Updates, Escalations | News and problems, with their month |
| Role assignment | Person, role and project |
| Consolidated projects | Project → milestone → task in one table, for the weekly page |
| Calendar | Dates, and the measures that count tasks, updates and escalations |
| Three parameter tables | [Field parameters](#4-field-parameters) |

**Target and actual in one column.** With *Type* in the legend, one chart shows both, and a new type (for example *Forecast*) needs no new measure.

**One row for each person and role.** A project has an owner, a PMO member, a creator and a follow-up person. In the role table each one is a row, so one slicer finds all projects of a person.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Dataverse</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;New projects&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>SharePoint lists</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Old projects&nbsp;&nbsp;&nbsp;"]
    C["&nbsp;&nbsp;&nbsp;<b>Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Same column names&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and data types&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Append</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Old and new&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;in one table&nbsp;&nbsp;&nbsp;"]
    E["&nbsp;&nbsp;&nbsp;<b>Join</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Project, milestone&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and task&nbsp;&nbsp;&nbsp;"]
    F["&nbsp;&nbsp;&nbsp;<b>Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Model and calendar&nbsp;&nbsp;&nbsp;"]
    A --> C
    B --> C
    C --> D --> E --> F
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class C k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D,E k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Make the tables match** | `Table.RenameColumns` `Table.TransformColumnTypes` | Dataverse projects, SharePoint projects | Same names and types | Without it, append makes extra columns |
| 2 | **Append** | `Table.Combine` | Old + new projects | All projects in one table | The history stays after the move |
| 3 | **Join the levels** | `Table.NestedJoin` | Projects, milestones, tasks | One consolidated table | The weekly page shows all three levels |

The queries of this report are private. The diagram shows the main steps, and the table names the functions for this kind of step.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: projects</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Progress, plan, dates&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: revenue</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Value&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Type: target or actual&nbsp;&nbsp;&nbsp;"]
    I3["&nbsp;&nbsp;&nbsp;<b>Input: activity</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Tasks, updates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;escalations&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Base</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Progress, SPI&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Split</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Target and actual&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE, SUM&nbsp;&nbsp;&nbsp;"]
    N["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;COUNTROWS&nbsp;&nbsp;&nbsp;"]
    V["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Compare</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Days late, achieved %&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DIVIDE&nbsp;&nbsp;&nbsp;"]
    W["&nbsp;&nbsp;&nbsp;<b>Layer 3 · In words</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Status and messages&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SWITCH, IF, FORMAT&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Gauges, status&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;project page&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards and lists&nbsp;&nbsp;&nbsp;"]
    I --> A --> V --> W --> O
    I2 --> B --> V
    I3 --> N --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2,I3 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B,N k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class V k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Split** | Target, actual | `CALCULATE` `SUM` | Revenue + type | Two values from one column |
| **1 · Count** | `CountTasks`, `CountUpdates`, `CountEscalations`, `CountMilestones` | `COUNTROWS` | Activity + dates | Cards |
| **2 · Compare** | `FinalVariance` | – | Planned date, real date | Days late |
| **3 · In words** | `FinalProjectStatus` | `SWITCH` | Progress, recorded state | One status |
| **3 · In words** | `VarianceMessage`, `SPIMessage`, `AchievementSummary` | `IF` `FORMAT` `DIVIDE` | Layer 1 and layer 2 | A sentence, such as "Achieved 78% of the target" |
| **Format** | `FinancialValueFormatted` | `FORMAT` `SWITCH` | Money | K or M |

The formulas are private. The measures and pages are from the report. The functions are the usual ones for this kind of measure.

### Common DAX functions

| Function | What it does | Can be used for |
|---|---|---|
| `CALCULATE` | Changes the filter of a calculation | Target and actual from one value column |
| `DIVIDE` | Divides, with no error for zero | Achieved % of the target |
| `SWITCH` | Picks a result from a list | One status for each project |
| `FORMAT` | Turns a number into text | Money as K or M, sentences with numbers |
| `IF` `ISBLANK` | Tests an empty value | "This is a non revenue project" |
| `NAMEOF` | Points to a column or measure | The field parameters |

## 4. Field parameters

| Parameter | Choices | Where |
|---|---|---|
| `Entity-Dep` | Departments, regions, strategies, subcategories, BUs, tiers | *Number of projects* and *% completion* |
| `ProjectCategory` | Splits for the project category | Summary and revenue pages |
| `KPI-Obj` | KPI or objective | Page of one project |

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

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
