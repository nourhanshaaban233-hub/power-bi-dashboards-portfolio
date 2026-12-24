# 💬 Microsoft Teams Activity Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Active people, teams and channels, by department. Dashboard with active users, average posts and replies, and the top ten users. Made-up data. 3 report pages. 24 visuals.">
</picture>
</p>

Shows who really uses Microsoft Teams, and which teams and channels are active.

- **Problem:** It was not clear which teams and channels were still in use.
- **What I did:** Built 3 pages and 24 visuals on Microsoft's usage reports. One switch changes every chart between posts and replies.
- **Result:** Inactive teams get a follow-up list with the cause and the next action.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, Microsoft 365 usage reports*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    UA[(User activity<br/>posts · replies · chats ·<br/>meetings per user)] --> PQ[Power Query<br/>clean, add up engagement,<br/>find quiet teams]
    CA[(Channel activity<br/>posts · replies · reactions ·<br/>active users per team)] --> PQ
    EM[(Employees<br/>name · department · title)] --> PQ
    PQ --> MOD[Model<br/>running totals become<br/>monthly numbers in DAX]
    MS[[Metric selector<br/>disconnected table]] --> MOD
    MOD --> REP[📊 Report]
    REP --> ACT[Root cause &<br/>corrective action per team]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class UA c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PQ c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class CA c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class MOD c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class MS c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class REP c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class ACT c6
    class EM c0
```

## Pages

| Page | What it answers | Main visuals |
|---|---|---|
| **User Activity** | Who is active, by department and level, and who are the top users? | User status donut · top 10 users · per level · per department, with a **metric selector** (posts, replies) |
| **Teams Activity** | Which teams and channels are active? | Channel status · top 10 most active teams by total engagement |
| **Report** | Follow-up list | User and team activity tables with root cause and corrective action |

## Design techniques

- **Metric selector:** a table with no relationship and a `SWITCH` measure, so one set of charts serves posts and replies.
- **Engagement score** = posts + replies + reactions per team, so teams are ranked by real interaction, not just membership.
- **Monthly numbers from running totals:** a DAX column subtracts the month before, so the months can be compared.

## 🎯 What makes this report fit and distinct

**Business need**
- **Evidence for the Teams restructure:** it shows which teams and channels are alive and which should be merged or archived, which feeds directly into the Teams & SharePoint governance plan.
- **Adoption by organisation, not just by user:** activity is mapped to department and job level, so leaders see where adoption lags.
- **From insight to action:** root cause and corrective action are recorded next to each low-activity team.

**User experience**
- **One chart set, two metrics:** the metric selector switches between posts and replies without new pages.
- **Top-10 rankings** make the most and least engaged teams and users obvious at a glance.
- **Readable trends:** Microsoft's usage reports are reshaped into clear monthly views.

> **In one sentence:** I reshaped raw Microsoft 365 usage logs into an organisation-aware adoption view with one flexible chart set, giving the governance team the evidence to restructure Teams and follow up with each department.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: User Engagement, Team Engagement and Activity Details. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html#User%20Engagement"><img src="page-user-activity.png" width="49%" alt="User Engagement: top ten users, departments and levels"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html#Team%20Engagement"><img src="page-teams-activity.png" width="49%" alt="Team Engagement: most active teams, channel status and inactive teams"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Microsoft 365 usage reports of each month, and the employee list from Dataverse |
| **Metric switch** | A table with no relationship and a `SWITCH` measure (not a field parameter) |
| **Top 10 charts** | Top N filter by the chosen metric |
| **Bookmarks** | None |
| **Navigation** | Page navigator |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
