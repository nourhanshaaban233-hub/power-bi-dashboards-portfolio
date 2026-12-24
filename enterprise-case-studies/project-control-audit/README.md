# 🧮 Project Control Audit Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Is every project really on track? One score, SPI and updates, checked every month. Dashboard with project score, SPI, progress and empty milestones, and projects by SPI range. Made-up data. 20 visuals. 16 bookmarks.">
</picture>
</p>

Checks how well each project is planned and updated, every month, from a daily log.

- **Problem:** A project can look fine in a list and still have milestones with no tasks, or no updates for weeks.
- **What I did:** Built the project score, the SPI check and a monthly audit on a daily log of all projects.
- **Result:** The project office sees the weakest projects first, with the person to call.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, SharePoint, Dataverse*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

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

## Pages

| Page in the demo | What it answers | Main visuals |
|---|---|---|
| **Monthly Audit** | Which projects are weak, and why? | Cards · project score, SPI, progress and empty milestones gauges · projects by SPI range · projects with the lowest score first · one trend chart with ten measures |
| **Monthly Snapshot** | Did each department send its updates? | Month, department and region switch · snapshot table · heat table of new updates · real against expected updates |

The work report is 1 page with 20 visuals and 16 bookmarks. The demo uses 2 pages, so the charts are larger, and it adds the project list sorted by score and the heat tables.

## Design techniques

- **A history from a daily log:** the project lists show only today. The log keeps each day, so months can be compared.
- **Only the newest row counts:** the number of updates is a running total, so a measure takes the last day and does not add the days together.
- **One chart, many measures:** a small table and a `SWITCH` measure change the trend chart.

## 🎯 What makes this report fit and distinct

**Business need**
- **Control of the plan, not only of the progress:** empty milestones show a plan with no work behind it.
- **A fair rule for all:** each project gets its score from the same points.
- **Updates are measured:** the report expects 3 updates for each project and shows who sends fewer.

**User experience**
- **Lowest score first:** the first row is the first call to make.
- **One click on a range** shows only the projects below the limit.
- **A heat table** shows quiet departments without reading numbers.

> **In one sentence:** I turned a daily project log into a monthly audit with one clear score, so the project office helps the weak projects early.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html)**: the audit in a newer design, with **made-up data**. Pages: Monthly Audit and Monthly Snapshot. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html#Monthly%20Audit"><img src="page-monthly-audit.png" width="49%" alt="Monthly Audit: project score, SPI, progress, empty milestones and the weakest projects"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html#Monthly%20Snapshot"><img src="page-monthly-snapshot.png" width="49%" alt="Monthly Snapshot: updates of each month and department"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Daily log in a SharePoint list, and the project tables |
| **Score** | DAX: points for milestones and for tasks under them |
| **Metric switch** | A table with no relationship and a `SWITCH` measure (not a field parameter) |
| **Bookmarks** | 16, to show and hide parts of the page |
| **Navigation** | One page in the work report, page tabs in the demo |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
