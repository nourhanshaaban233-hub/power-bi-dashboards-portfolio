# 🧭 Steering Management Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Steering committee topics, tasks and risks in one view. Dashboard with topic totals, discussion and task status, and topics by sector. Made-up data. 4 report pages. 58 visuals.">
</picture>
</p>

Shows what the steering committee is working on, what changed this month, and which important topics are at risk.

- **Problem:** Topics, updates and tasks came from several teams in separate lists.
- **What I did:** Combined the lists and built 4 pages with 58 visuals.
- **Result:** High-priority topics with late tasks appear in one table, ready for the meeting.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, SharePoint lists*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    TM[(Topics management<br/>topic · category · priority ·<br/>importance · discussion status)] --> PQ[Power Query<br/>consolidate topics,<br/>updates and tasks]
    MU[(Monthly updates)] --> PQ
    ST[(Tasks & sub-tasks)] --> PQ
    RA[(Role assignment)] --> PQ
    PQ --> CT[Consolidated topics]
    PQ --> LU[Latest update<br/>per topic]
    CT & LU --> REP[📊 Report]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class TM,REP c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PQ c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class MU c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class ST c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class RA c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class CT c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class LU c6
```

The **latest update per topic** table shows each topic's most recent status and *next focus*, so the committee reads one line per topic instead of a long history.

## Pages

| Page | What it answers | Main visuals |
|---|---|---|
| **Summary** | How many topics and updates, what's closed, and which high or critical topics have delayed or at-risk tasks? | Topic and update counts · discussion status and task status donuts · risk table · this month's selected topics |
| **Main Report** | The full topic register with its latest status | Steering topics matrix · updates and tasks lists · text filter |
| **Assignee Report** | What each person owns, and their latest update | Topics list · assigned topics and tasks with deadlines and last update |

## Measures

`TopicsThisMonth` · `ClosedTopics` · `CountUpdates`

## 🎯 What makes this report fit and distinct

**Business need**
- **Focus on what needs a decision:** the summary highlights high and critical topics with delayed or at-risk tasks, which is exactly what a steering committee exists to unblock.
- **One register across teams:** topics, monthly updates and tasks from different teams are consolidated, so nothing is discussed twice or forgotten.
- **Continuity between meetings:** each topic carries its latest update and *next focus*, so every meeting starts where the last one ended.

**User experience**
- **One line per topic:** the latest-update table replaces long update histories with a single, current row.
- **Two lenses:** by topic (Main Report) and by person (Assignee Report), matching how the chair and the members each prepare.
- **Meeting-ready:** counts and status donuts give the opening picture, and the matrices support the discussion.

> **In one sentence:** I consolidated scattered steering topics, updates and tasks into one current register and shaped it so a committee can review status and act on risks in a single meeting view.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: Steering Overview, Topics Register and Task Ownership, plus a page for one topic. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html#Steering%20Overview"><img src="page-summary.png" width="49%" alt="Steering Overview: topics, updates, tasks and their status"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html#Topics%20Register"><img src="page-main-report.png" width="49%" alt="Topics Register: every topic with its last update and tasks"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Topics, monthly updates and tasks from SharePoint lists |
| **Key idea** | Power Query keeps only the newest update of each topic |
| **Field parameters** | 2, each with a button slicer |
| **Bookmarks** | None |
| **Navigation** | Page navigator and a drill-through page for one topic |
| **Filters** | Slicers, page filters and a "Clear all slicers" button |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
