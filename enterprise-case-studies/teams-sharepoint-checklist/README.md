# ✅ Teams and SharePoint Checklist Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Monthly checks become scores, trends and follow-up. Dashboard with the average score, scores per department and per auditor and the monthly score. Made-up data. 5 report pages. 28 visuals.">
</picture>
</p>

Shows how well each department documents and runs its work in Teams and SharePoint.

- **Problem:** A long monthly checklist does not show at a glance who is improving.
- **What I did:** Turned the checks into scores, trends and a follow-up list, on 5 pages with 28 visuals.
- **Result:** Each department sees its score, its gaps, and who fixes them by when.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, SharePoint lists*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## How the audit works

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    PD[(Process per department<br/>process · activity · category)] --> PLAN[Audit plan<br/>sample size by audit level]
    PLAN --> AUD[(Audit rows<br/>auditor · status · comment)]
    AUD --> SC[Scores<br/>by department, auditor, month]
    SC --> FB[(Feedback<br/>CC manager · SMO member ·<br/>due date)]
    FB -->|corrective action| PD
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class PD c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PLAN c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class AUD c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class SC c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class FB c4
```

## Pages

| Page | What it answers | Main visuals |
|---|---|---|
| **List** | Which processes and activities are expected per department? | Activities matrix with category filter |
| **Overall** | How do departments and auditors score, and is the score improving? | % score per department · % score per auditor · monthly score trend · overall matrix |
| **Feedback Reports** | What did we ask departments to fix, and by when? | Feedback table with owner, SMO member and due date |
| **Monthly Reports** | The detailed audit log for a month | Process, activity, auditor, status, comment |
| **Drill-through** | One department in detail | Score gauge, activities, feedback |

## Measures

| Measure | Purpose |
|---|---|
| `AvgScore` | Average audit score for the current filter |
| `CompletionStatus` | Audited vs planned |
| `getAuditLevel`, `getplansamplesize`, `ActualSize` | Sample size required by the audit level vs what was actually audited |

## 🎯 What makes this report fit and distinct

**Business need**
- **Makes digital adoption measurable:** "is the department really using Teams and SharePoint properly?" becomes a score per department, auditor and month.
- **Statistically fair audits:** the sample size follows the audit level (`getAuditLevel`, `getplansamplesize`), and actual vs planned samples are tracked, so scores are comparable.
- **Audit → feedback → fix:** feedback with an owner, the SMO member and a due date turns findings into corrective action.
- **Checks the auditors too:** the score per auditor shows consistency between auditors.

**User experience**
- **Overall first, detail on demand:** a single overall page, then monthly logs and a drill-through for one department.
- **Trend at a glance:** the monthly score area chart shows whether adoption is improving.
- **The same vocabulary as the checklist:** process, activity and category match the list departments already know.

> **In one sentence:** I turned a manual process-documentation checklist into a fair, sample-based audit score with built-in follow-up, presented so departments and the governance team see progress month by month.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: Activity Catalogue, Performance Overview, Feedback and Actions, and Monthly Compliance. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html#Performance%20Overview"><img src="page-overall.png" width="49%" alt="Performance Overview: score per department, per auditor and per month"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html#Monthly%20Compliance"><img src="page-monthly.png" width="49%" alt="Monthly Compliance: each check with its status and comment"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Plan, audit and feedback lists from SharePoint |
| **Data size** | Power Query reads the large audit list in batches of 5,000 rows |
| **DAX** | Points for each status, one average score for all levels, and a check of the sample size |
| **Bookmarks** | 2: overall view and details view |
| **Navigation** | Page navigator and a drill-through button to one department |
| **Field parameters** | None. The area buttons are a normal slicer |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
