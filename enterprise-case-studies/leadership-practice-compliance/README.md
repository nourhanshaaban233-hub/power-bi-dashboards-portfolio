# 🏛️ Leadership Practice Compliance Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Meetings held, reports sent on time, reviews done. Dashboard with submission gauges, reports by status and by month. Made-up data. 8 report pages. 112 visuals.">
</picture>
</p>

Shows whether leadership committees meet as planned, and whether departments send and review their reports on time.

- **Problem:** Meetings and reports are tracked in different systems, so there was no single view of the gaps.
- **What I did:** Built 8 pages and 112 visuals that compare what was planned with what really happened.
- **Result:** One dashboard shows which department is late, on what, and by how many days.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, Dataverse, SharePoint*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## At a glance

- **Business question:** Is leadership governance happening, and is reporting compliant?
- **Audience:** Executive office, committee secretaries, department heads, the governance team
- **Two halves:** ① **Committees:** schedule, agenda, attendees, minutes, invitations, tasks ② **Reporting:** planned vs submitted vs reviewed, per department and month

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph DV["🗄️ Dataverse · committees"]
        CA[(Committee agenda)]
        CS[(Meeting schedule)]
        AT[(Attendees)]
        CR[(Committee reports)]
        MT[(Meeting tasks)]
    end
    subgraph SP["📁 SharePoint"]
        RCR[(Report calendar<br/>reference)]
        RS[(Report submissions)]
        DOC[(Minutes &<br/>documents library)]
    end
    RCR --> PLAN[DAX<br/>build the submission plan:<br/>each report × each due period]
    RS --> PLAN
    PLAN --> SUB[Submission plan<br/>due · actual · delayed]
    PLAN --> REV[Review plan<br/>reviewer · status]
    DV --> CMP[Committee meeting plan<br/>+ health score]
    SUB & REV & CMP & DOC --> REP[📊 8-page report]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class CA,CS,AT,CR,MT c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class RCR,RS,DOC c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class PLAN c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class SUB c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class REV c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class CMP c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class REP c6
    style DV fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style SP fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

**The key idea.** SharePoint only stores *what was submitted*. Compliance needs *what should have been submitted*, so a DAX table combines every report in the calendar with its due periods (weekly, monthly, quarterly) and works out the due date. It then matches actual submissions against that plan, and does the same for reviews.

## Pages

| Page | What it answers | Main visuals |
|---|---|---|
| **Committees Summary** | Which committees met, who attended, which invitations went out, what reports were discussed? | Committee list · meetings by month · invitation status · report types · tasks |
| **Executive Reporting** | Did executive reports arrive on time? | Monthly submission · planned reports · departmental compliance · reports by submission status |
| **Core Reporting** | The same for core operational reports | Same layout, filtered to core reports |
| **Actions and Tasks for Reports** | What follow-up came out of each report? | Tasks linked to reports, with assignee, due date and status |
| **Reviewing Submission Compliance** | Are reviewers reviewing what they are assigned? | Reviewers report · reviewers compliance · completion rate |
| **Meeting Tasks** | Are committee actions closed? | Task list · tasks by status and priority |
| **Compliance Report** | Committee health at a glance | Held vs planned meetings, days variance, finished tasks, health score |

## Measures

| Measure | Purpose |
|---|---|
| `Planned Reports`, `Submitted Reports`, `Pending`, `Compliance` | Submission compliance per department and month |
| `AllPlannedReports`, `ActualPlannedReports`, `Total Submitted Reports`, `%Submission`, `%Delayed`, `NotSubmittedDelayed` | Plan-based compliance from the expanded submission plan |
| `Total_Submissions_Assigned`, `Total_Reviews_Completed`, `Total_Reviews_Pending`, `Overall_Review_Completion_Rate` | Reviewer compliance |
| `AllMeetings`, `HealthScore` | Committee activity, and a score from 0 to 100: 60% meetings held, 40% tasks finished |

## 🎯 What makes this report fit and distinct

**Business need**
- **Measures what is missing, not just what arrived:** the generated submission plan (each report × each due period) makes late and never-submitted reports visible. Most reporting dashboards can't do this.
- **Governance in one place:** committee meetings, minutes, tasks, report submissions and reviews were spread across Dataverse, SharePoint lists and document libraries; now they're one view.
- **Closes the loop:** it tracks not only submission but **review** and the **follow-up tasks** that come out of reports, so compliance means action, not just uploads.
- **Fair comparison:** compliance per department and month, against each report's own frequency and due-date rule.

**User experience**
- **Same layout, different audience:** the Executive, Core and Review pages share one design, so users learn it once.
- **From number to evidence:** a compliance percentage leads to the list of reports and then to the minutes in SharePoint, without leaving the report.
- **Built for the meeting:** Committee Summary answers the secretary's questions (who met, who attended, invitations sent) on one page.

> **In one sentence:** I turned scattered governance records into a plan-versus-actual compliance engine, presented so committee owners and executives can spot gaps and drill to the evidence in a few clicks.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html)**: the main pages of the report in a newer design, with **made-up data**. Pages: Committees Overview, Executive Reports, Core Reports and Meeting Compliance. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html#Committees%20Overview"><img src="page-committees.png" width="49%" alt="Committees Overview: meetings, tasks, reports and invitations"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html#Executive%20Reports"><img src="page-reporting.png" width="49%" alt="Executive Reports: reports by submission status, department and month"></a>
</p>

## Design techniques

- **Plan made with DAX** (report × due period), which makes "missing" visible: you can't count what was never submitted unless you plan it first.
- **One template, three audiences:** Executive, Core and Review pages share a layout, with different filters.
- **Field parameters** to switch committee and review views, and direct links to minutes in the SharePoint library.

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Dataverse tables and SharePoint lists in one model |
| **Key idea** | A plan table made with DAX: one row for each expected report, so a missing report can be counted |
| **DAX** | Planned, submitted, delayed and upcoming reports |
| **Field parameters** | 2. One changes the split of the committees chart, one is for the reviews |
| **Bookmarks** | Summary and details views |
| **Navigation** | Buttons with the action Page navigation |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: cleaned, with neutral names.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
