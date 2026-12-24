# 🛠️ Technical guide: Teams and SharePoint Checklist Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

5 pages · 2 bookmarks · drill-through.

> **What is real here.** Pages, visuals, buttons, bookmarks and measures are listed from my report. The report is private, so its code is not published. The diagrams show the layers, the functions, the input and the output.

## 1. Model

| Table | Role |
|---|---|
| Process per department | The plan: which checks each department must do |
| Audit rows | The result of each check: department, auditor, month, status, comment |
| Feedback | Advice with area, people and due date |

**Plan and result are two tables.** Only with the plan can the report show a check that nobody did.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>SharePoint lists<br/>plan, audit, feedback"]
    S1["<b>2 · Connect</b><br/>Plan with<br/>the audit rows"]
    S2["<b>3 · Score</b><br/>Status becomes<br/>a number"]
    S3["<b>4 · Load</b><br/>Model"]
    S0 --> S1 --> S2 --> S3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S1,S2 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S3 k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the lists** | The plan for each department, the audit rows and the feedback | The work is planned and checked in SharePoint |
| 2 | **Connect plan and audit** | By department, process and activity | A check that nobody did is also visible |
| 3 | **Give a score** | Each audit gets a number | It can be averaged for a department, an auditor or a month |
| 4 | **Load** | Plan, audits and feedback | Ready for the measures |

The queries of this report are private, so this part shows the main steps and not the full list.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: audits</b><br/>Score of each check"]
    I2["<b>Input: plan</b><br/>Audit level"]
    A["<b>Layer 1 · Base</b><br/>AvgScore<br/>ActualSize<br/>AVERAGE, COUNTROWS"]
    B["<b>Layer 2 · Rule</b><br/>Sample size for<br/>this level<br/>SELECTEDVALUE, SWITCH"]
    R["<b>Layer 3 · Compare</b><br/>Enough checks?<br/>IF"]
    O["<b>Output</b><br/>Gauge, bars<br/>monthly score"]
    O2["<b>Output</b><br/>Completed or<br/>not completed"]
    I --> A --> O
    I2 --> B --> R --> O2
    A --> R
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Base** | `AvgScore` | `AVERAGE` | Score of each check | Average score |
| **1 · Base** | `ActualSize` | `COUNTROWS` | Audit rows | Number of checks done |
| **2 · Rule** | `getAuditLevel` | `SELECTEDVALUE` | Department | Its audit level |
| **2 · Rule** | `getplansamplesize` | `SWITCH` | Audit level | Number of checks needed |
| **3 · Compare** | `CompletionStatus` | `IF` | Done and needed | Completed or not completed |

The formulas are private. The measures and pages are from the report. The functions are the usual ones for this kind of measure.

### Common DAX functions

The formulas are private. These are the functions for this kind of measure.

| Function | What it does | Can be used for |
|---|---|---|
| `AVERAGE` | Average of a column | Score of a department, an auditor or a month |
| `COUNTROWS` | Counts rows | How many checks were done |
| `SELECTEDVALUE` | Reads one chosen value | Audit level of the department |
| `SWITCH` | Picks a result from a list | Sample size for each level |
| `IF` | Chooses between two results | Completed or not completed |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. |
| **Overall and Details views** | Two bookmarks, `overall` and `Details`. |
| **Audit and feedback details** | Button with the action **Drill through**. It opens a hidden page for one department. |
| **Score of one department** | Gauge with `AvgScore` on the drill-through page. |
| **Choose an area** | Button slicer on the category. |
| **Monthly score** | Area chart by month and area (a line chart in the live demo). |
| **Checks of each department** | Matrix: process, then activity. |

**Field parameters are not used here:** the area buttons are a normal slicer on a column. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- The score is one average, so it works for a department, an auditor, an area or a month without new measures.
- The sample size is a rule in one measure. If the rule changes, one formula changes.
- **Next step:** add a date table, so months sort by themselves.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
