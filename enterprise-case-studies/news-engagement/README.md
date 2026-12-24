# 📰 News and Engagement Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Which news do people really read? From the plan, to the approval, to the reader. Dashboard with published news, views, likes and comments by month. Made-up data. 9 report pages. 93 visuals.">
</picture>
</p>

Follows company news from the plan, to the approval, to the people who read it.

- **Problem:** The news plan, the published news, the approvals and the views were in different places.
- **What I did:** Put four sources in one model and built 9 pages and 93 visuals: plan, published, gap, approvals and engagement.
- **Result:** The news team sees what is late, what waits for approval and which topics people like.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, SharePoint, Dataverse*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Workbooks</b><br/>Old news<br/>of each month"]
    B["<b>Dataverse</b><br/>News of the<br/>new app"]
    C["<b>SharePoint</b><br/>News pages and<br/>approval status"]
    D["<b>SharePoint search</b><br/>Views, likes<br/>comments"]
    P["<b>Power Query</b><br/>Same names<br/>one history"]
    M["<b>Model</b><br/>Plan, published<br/>pages, calendar"]
    O["<b>Report</b><br/>Plan, gap<br/>approval, readers"]
    A --> P
    B --> P
    C --> P
    D --> P
    P --> M --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B,C,D k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class P k1
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

## Pages

| Page in the demo | What it answers | Main visuals |
|---|---|---|
| **Publishing Overview** | What did people read and like? | Cards · published news and views by month, total or average · engagement rate by topic |
| **Planning Status** | What comes this week, and what is delayed? | This week and this month · status of the plan · people with delayed news |
| **Plan vs Published** | What was planned and not published? | Plan and result by month · news gap by department |
| **Approvals** | What waits for a decision? | Approved and pending pages · oldest pending news first |
| **Planned News Register** | What is in the plan? | One row for each planned topic |
| **Engagement Details** | How did each news item do? | Views, likes, comments and engagement rate of each item |

The work report has 9 pages. The demo puts the main ones on 6 pages.

## Design techniques

- **Old and new source in one table:** the team moved from a workbook to an app, and the trend has no break.
- **Engagement rate** = (likes + comments) ÷ views × 100, so news with a small audience can be compared with large news.
- **News gap** = planned news − published news, for each department.

## 🎯 What makes this report fit and distinct

**Business need**
- **Plan against result:** each department sees which planned news is missing.
- **Approvals do not get lost:** the oldest pending page is at the top.
- **Topics from real reading:** the team can plan more of what people read.

**User experience**
- **The order of the pages** is the order of the work: read, plan, compare, approve.
- **Total or average** with one button, because a month with more news always has more views.
- **A list behind each chart,** to find the news item and its owner.

> **In one sentence:** I joined the news plan, the approvals and the reading numbers in one report, so the news team follows each item until people read it.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: Publishing Overview, Planning Status, Plan vs Published, Approvals, Planned News Register and Engagement Details. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html#Publishing%20Overview"><img src="page-publishing-overview.png" width="49%" alt="Publishing Overview: published news, views and engagement rate by topic"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html#Plan%20vs%20Published"><img src="page-plan-vs-published.png" width="49%" alt="Plan vs Published: planned and published news and the gap of each department"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Workbooks, Dataverse, the SharePoint page library and SharePoint search |
| **Time measures** | `TODAY` and `WEEKDAY`: this week and this month |
| **Bookmarks** | None |
| **Field parameters** | None |
| **Navigation** | Page navigator |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
