# 📬 Report Submission Compliance Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Did every report arrive on time? One score for each function, with clear rules. Dashboard with one compliance score, its rules and files by status. Made-up data. 80 points for each file. 28 bookmarks.">
</picture>
</p>

Gives every submitted report file a score for its plan, its date and its name.

- **Problem:** Each function sends many report files. Nobody could see which ones were late, missing or had a wrong name.
- **What I did:** Compared each sent file with the content plan, found its due date with DAX, and gave points for time and name.
- **Result:** One fair score for each function, and the list of files behind it.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, DAX, Power Query, SharePoint*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Content plans</b><br/>Planned files<br/>of each function"]
    B["<b>Sent files</b><br/>Files of each<br/>function"]
    C["<b>Library log</b><br/>Problems in the<br/>document sites"]
    P["<b>Power Query</b><br/>Headers, types<br/>parts of the name"]
    U["<b>DAX tables</b><br/>One plan table<br/>one file table"]
    S["<b>Score</b><br/>Due date, late<br/>days, points"]
    O["<b>Report</b><br/>Functions, files<br/>problems"]
    A --> P
    B --> P
    C --> P
    P --> U --> S --> O
    P --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B,C k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class P k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class U k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class S k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

## Pages

| Page in the demo | What it answers | Main visuals |
|---|---|---|
| **Submission Score** | Did the reports arrive on time? | Score gauge · rules of the score · files by status · files by function and status · monthly score |
| **Function Summary** | Which function needs help? | Score of each function · planned and sent files |
| **Files and Content Plan** | Why did a file lose points? | Each file with due date, sent date, late days and points · the content plan |
| **Violation Log** | Which problems are still open? | Problems of the document libraries by reason and status |

The work report has 2 pages. The lists open there as pop-ups, made with 28 bookmarks. The demo shows them on 4 normal pages.

## Design techniques

- **One formula for each due date:** weekly, two-week, monthly and quarterly files have different rules.
- **A missing file counts as 0,** so a function cannot get a high score by sending less.
- **The rules are on the page,** next to the score.

## 🎯 What makes this report fit and distinct

**Business need**
- **Clear rules:** each function knows how it gets its points.
- **Late and missing are different:** a late file still gets points, a missing file gets none.
- **Good names help everybody:** files with the right name are easy to find and to read by a query.

**User experience**
- **From one score to one file:** function, file, points.
- **Colours with a meaning:** orange needs a check, red was not sent.
- **A problem log** in the same report, so the next action is clear.

> **In one sentence:** I turned the submission rules of all functions into one score out of 80 points for each file, so leaders see late and missing reports without asking for them.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html)**: the report in a newer design, with **made-up data**. Pages: Submission Score, Function Summary, Files and Content Plan and Violation Log. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html#Submission%20Score"><img src="page-submission-score.png" width="49%" alt="Submission Score: one score, its rules and files by function and status"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html#Function%20Summary"><img src="page-function-summary.png" width="49%" alt="Function Summary: score of each function"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | Content plans and file lists of each function, and the library log |
| **Score** | DAX columns: due date, late days, points for time and name |
| **Bookmarks** | 28, for pop-ups and tabs |
| **Field parameters** | None |
| **Navigation** | Buttons in the work report, page tabs in the demo |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
