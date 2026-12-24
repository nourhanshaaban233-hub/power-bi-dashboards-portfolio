# 📁 Strategic Projects Portfolio Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Progress, value and owner of every strategic project. Dashboard with project totals, progress and SPI gauges, projects by status and value by month. Made-up data. 20 report pages. 188 visuals.">
</picture>
</p>

Shows every strategic project in the group: how far along it is, what it should earn or save, who owns it, and what is late. Every month, an audit checks how well each project is planned and updated.

- **Problem:** Leaders had no single view of project progress and value. A project could also look fine in a list and still have milestones with no tasks, or no updates for weeks.
- **What I did:** Built the projects report (19 pages, 168 visuals) and the monthly project control audit (1 page, 20 visuals), with one score for each project.
- **Result:** A leader can go from the whole portfolio to one project's profile in one click, and the project office sees the weakest projects first. It is also built into the [project app](https://github.com/nourhanshaaban233-hub/power-platform-dataverse-solutions/tree/main/project-management-module).

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, Dataverse*

> **Work project.** The report file and its data are private. At work it is two report files on the same project data. The live demo joins them in one dashboard, with made-up data.

---

## At a glance

- **Business question:** Is the strategic portfolio on track, and where is value or delivery at risk?
- **Audience:** Executives, Strategy & PMO office, BU and department heads, project owners
- **Scope:** Revenue-generating, cost-saving and non-revenue projects across entities, regions, BUs and departments
- **Headline metrics:** Number of projects · % actual progress · % SPI · expected vs actual revenue · delayed list · workload per owner · project score · empty milestones

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph DV["🗄️ Dataverse · Project Module"]
        P[(Projects)]
        M[(Milestones)]
        T[(Tasks & sub-tasks)]
        U[(Updates)]
        E[(Escalations)]
        R[(Revenue · targets & actuals)]
        RA[(Role assignment)]
    end
    DV --> PQ[Power Query<br/>clean · rename ·<br/>unpivot the revenue]
    PQ --> MOD[Model with DAX tables<br/>project → milestone → task<br/>roles, calendar, parameters]
    MOD --> REP[📊 19-page report]
    REP --> APP[Embedded in the<br/>model-driven app]
    REP --> SVC[Power BI Service<br/>scheduled refresh]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class P,M,T,U,E,R,RA c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class PQ c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class MOD c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class REP c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class APP c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class SVC c6
    style DV fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

**The monthly audit needs a history,** and the project tables show only today. So a daily log keeps the numbers of each project and day:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Projects</b><br/>Projects, milestones<br/>tasks, updates"]
    B["<b>Daily summary</b><br/>Score, SPI, counts<br/>of each project<br/>DAX table"]
    C["<b>Daily log</b><br/>One row for each<br/>project and day<br/>SharePoint list"]
    D["<b>Power Query</b><br/>Reads the log<br/>in groups"]
    E["<b>Model</b><br/>Log linked to<br/>the projects"]
    O["<b>Audit report</b><br/>Month, department<br/>region"]
    A --> B --> C --> D --> E --> O
    A --> E
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,C k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class E k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Key modelling choices**
- A **consolidated project → milestone → task** table drives the weekly delivery view and the project profile.
- **One source:** the records of the old SharePoint lists were moved into Dataverse, so the report reads one system and the history stays.
- **Field parameters** switch the breakdown (category, entity / department, KPI / objective) without duplicating visuals.
- **A daily log** keeps each day, so months can be compared. Its counts are running totals, so a measure takes only the newest day.

## Pages

| Page | What it answers | Main visuals |
|---|---|---|
| **Projects Summary** | How many projects, in what status, how far along, and which are delayed? | KPI cards for escalations, tasks and updates · gauges for % SPI and % actual progress · projects by status and category · revenue by category · searchable project list |
| **Revenue & Cost Saving Projects** | Are value-generating projects delivering the expected money? | Revenue by category, region and sub-category · target vs actual over months · avg SPI and progress gauges |
| **Non Revenue Projects** | Are enabling projects progressing? | Completion by department, category and region · funnel · avg SPI |
| **Assignee & SMO/PMO** | Who owns what, and how loaded are they? | Assigned person selector · their projects and SPI · completion by priority level |
| **Project Profile** *(drill-through)* | Everything about one project | Milestones and tasks with baseline vs actual dates · updates for the selected months · revenue (KPI, calculation method, impact start) · variance and SPI messages |
| **Updates Report** · **Escalations Report** *(drill-through)* | What happened this month, and what is blocked? | Monthly updates with next MVP; escalations with needed intervention and status |
| **Report Extraction** · **Weekly** | Exports for meetings | Full project list with status, SPI and progress; weekly milestone and task tracker |
| **Project control audit** | Which projects are weak, and who sends no updates? | Project score, SPI, progress and empty milestones gauges · projects by SPI range · one trend chart with many measures · month, department and region matrix. The demo has 2 pages for it: *Monthly Audit* and *Monthly Snapshot* |
| **10 pop-up pages** *(tooltips)* | What is behind this bar? | Entity profile, project profile, BU completion, BU revenue… The demo shows 4 of them |

## Measures (examples)

| Measure | Purpose |
|---|---|
| `AchievementSummary`, `FinalVariance`, `VarianceMessage`, `SPIMessage` | Turn progress vs plan into a readable sentence on the project profile |
| `FinalProjectStatus` | One status that combines calculated progress with the recorded state |
| `FinancialValueFormatted` | Revenue and cost saving shown in K, M or B |
| `CountEscalations`, `CountTasks`, `CountMilestones`, `CountUpdates` | Activity counts filtered by the calendar |
| `MilestoneCalculatedStatus` | Late, at risk or done, from the dates of the tasks |
| Project score | 0 to 100: enough milestones, and tasks under them |
| Selected metric | One trend chart shows the measure that the reader chooses |

## 🎯 What makes this report fit and distinct

**Business need**
- **One portfolio, three kinds of value:** revenue-generating, cost-saving and non-revenue projects are each judged on their own terms (money for the first two, completion for enablers), so enabling work isn't hidden behind revenue charts.
- **Value and delivery together:** expected vs actual revenue sits beside SPI and progress, so leaders see both *is it worth it?* and *is it on time?*
- **History survives the platform change:** the old SharePoint records were moved into Dataverse with the live data, so trends continue.
- **Accountability built in:** the Assignee & SMO/PMO page shows every owner's load and performance, not just the projects.
- **Control of the plan, not only of the progress:** empty milestones show a plan with no work behind it, and each project gets its score from the same points.

**User experience**
- **Executive-first:** gauges and counts at the top; the detail is one right-click away (the drill-through profile).
- **Plain-language status:** narrative measures write the variance and SPI story in words, so non-analysts read it instantly.
- **Find anything fast:** a search box plus 10+ synced filters, and the same filter bar on every page.
- **Lives where people work:** embedded in the project app, so users never switch tools to check status.

> **In one sentence:** I unified two generations of project data into one governed model and designed it so an executive sees portfolio health in seconds and any project's full story in one click.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: Portfolio Overview, Revenue & Cost Saving, Enabling Projects, Resource Workload, Progress Updates, Escalations, Monthly Audit and Monthly Snapshot, plus a page for one project. All pages use the same projects, so you can go from a low score to the details of that project. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html#Portfolio%20Overview"><img src="page-summary.png" width="49%" alt="Portfolio Overview: totals, gauges, projects by status, value by month and the project list"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html#Revenue%20%26%20Cost%20Saving"><img src="page-revenue.png" width="49%" alt="Revenue & Cost Saving: actual against target for each project, region and month"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html#Portfolio%20Overview"><img src="page-popup.png" width="49%" alt="A pop-up page over a bar: progress, projects by category and expected value of one department"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html#Monthly%20Audit"><img src="page-monthly-audit.png" width="49%" alt="Monthly Audit: project score, SPI, progress, empty milestones and the weakest projects"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html#Monthly%20Snapshot"><img src="page-monthly-snapshot.png" width="49%" alt="Monthly Snapshot: updates of each month, department and region"></a>
</p>

## Design techniques

- **Drill-through profile:** right-click any project to open its full profile, with milestones, tasks, updates, escalations and revenue.
- **Pop-up pages** (10 hidden tooltip pages) open when you point at a chart. In the demo, charts with *pop-up* in the title have one.
- **Layered layouts:** several charts share one area of the page, so the summary stays dense without scrolling.
- **Search slicer** plus 10+ synced slicers (category, sector, tier, entity, region, BU, status, priority, creation month and year).
- **Narrative measures** write the variance and SPI story in words for executives.

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Dataverse. Projects, milestones and tasks are joined into one table with DAX. A daily log in a SharePoint list keeps the history for the audit |
| **DAX** | Status, variance and SPI as sentences, money as K or M |
| **Field parameters** | 3. One button slicer changes the split of the charts: department, region, strategy, tier… |
| **Project score** | DAX: points for milestones and for tasks under them |
| **Metric switch** | A table with no relationship and a `SWITCH` measure (not a field parameter) |
| **Pop-ups** | 10 hidden tooltip pages. The demo shows 4 of them |
| **Bookmarks** | 16 in the projects report, mainly for the four tabs of one project, and 16 in the audit |
| **Navigation** | Page navigator, drill-through button, Back button |
| **Filters** | Slicers and a "Clear all slicers" button |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: cleaned, with neutral names.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
