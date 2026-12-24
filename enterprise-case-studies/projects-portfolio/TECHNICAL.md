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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Dataverse</b><br/>New projects"]
    B["<b>SharePoint lists</b><br/>Old projects"]
    C["<b>Clean</b><br/>Same column names<br/>and data types"]
    D["<b>Append</b><br/>Old and new<br/>in one table"]
    E["<b>Join</b><br/>Project, milestone<br/>and task"]
    F["<b>Load</b><br/>Model and calendar"]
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

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the data** | New projects from Dataverse, old projects from SharePoint lists | The history stays after the move to the new app |
| 2 | **Make the tables match** | Same column names and data types in both | Without it, append makes extra columns |
| 3 | **Append** | Old and new projects under each other | One table for all years |
| 4 | **Join the levels** | Project, milestone and task in one table | The weekly page shows all three levels |
| 5 | **Load** | Projects, revenue, tasks, updates, escalations and roles | Ready for the measures |

The queries of this report are private, so this part shows the main steps and not the full list.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: projects</b><br/>Progress, plan, dates"]
    I2["<b>Input: revenue</b><br/>Value<br/>Type: target or actual"]
    I3["<b>Input: activity</b><br/>Tasks, updates<br/>escalations"]
    A["<b>Layer 1 · Base</b><br/>Progress, SPI"]
    B["<b>Layer 1 · Split</b><br/>Target and actual<br/>CALCULATE, SUM"]
    N["<b>Layer 1 · Count</b><br/>COUNTROWS"]
    V["<b>Layer 2 · Compare</b><br/>Days late, achieved %<br/>DIVIDE"]
    W["<b>Layer 3 · In words</b><br/>Status and messages<br/>SWITCH, IF, FORMAT"]
    O["<b>Output</b><br/>Gauges, status<br/>project page"]
    O2["<b>Output</b><br/>Cards and lists"]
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

The formulas are private. These are the functions for this kind of measure.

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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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

## 8. Speed and quality

- Field parameters and bookmarks in place of copied pages.
- Pop-up pages have two or three visuals, because they run each time you point at a bar.
- Detail tables are on the project page, which opens for one project only.
- The page asks for a lot: more than 10 slicers on a page is slow, because each one runs a query. **Next step:** move the less used ones to the filter panel.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
