# 🛠️ Technical guide: Microsoft Teams Activity Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

3 pages · metric switch with a disconnected table · no bookmarks.

> **What is real here.** Pages, visuals and tables are listed from my report. The report is private, so the code blocks marked **Pattern** show the technique with simple names. They are not a copy of the private file.

## 1. Model

| Table | Role |
|---|---|
| User activity | One row for each person and month: posts, replies, chats, meetings |
| Channel activity | One row for each team or channel and month: posts, replies, reactions, cause, action |
| Metric selector | Disconnected table with the names of the metrics |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>Microsoft 365<br/>usage reports"]
    S1["<b>2 · Snapshot</b><br/>Keep the data<br/>of each month"]
    S2["<b>3 · Map</b><br/>Name, department<br/>and level"]
    S3["<b>4 · Add up</b><br/>Posts + replies<br/>+ reactions"]
    S4["<b>5 · Load</b><br/>Users and<br/>channels"]
    S0 --> S1 --> S2 --> S3 --> S4
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S2,S3 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S4 k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the reports** | User activity and channel activity | Microsoft gives only the last days |
| 2 | **Keep a snapshot for each month** | Every row has its month | Months can be compared |
| 3 | **Map the people** | Name, department and level for each user | The usage report does not have them |
| 4 | **Add up the engagement** | Posts + replies + reactions | A team with many answers is also active |

The queries of this report are private, so this part shows the main steps and not the full list.

## 3. The posts / replies switch

Three charts (top 10 users, levels, departments) use the measure `Selected Metric Value`. The switch is a button slicer on a table with no relationship:

```dax
-- Pattern
Selected Metric Value =
SWITCH (
    SELECTEDVALUE ( 'Metric Selector'[Metric], "Posts" ),
    "Posts",   SUM ( 'User Activity'[Posts] ),
    "Replies", SUM ( 'User Activity'[Replies] )
)
```

**Is it a field parameter?** No. It is a separate table and a measure. A field parameter could do the same with fewer steps. [Compare the two ways](../../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

### Common DAX functions

The formulas are private. These are the functions for this kind of measure.

| Function | What it does | Can be used for |
|---|---|---|
| `SELECTEDVALUE` | Reads the choice of the reader | Posts or replies |
| `SWITCH` | Picks a result from a list | The measure behind the choice |
| `SUM` | Adds a column | Posts, replies, reactions |
| `AVERAGE` | Average of a column | Average posts and replies |
| `DIVIDE` | Divides, with no error for zero | Share of active users |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. |
| **Metric switch** | Button slicer on `Metric Selector`, with **Single select**. |
| **Top 10 users and teams** | Bar charts that show only the first 10 (*Top N* filter by the measure). |
| **Active or inactive** | Donut on a status column of the user or channel table. |
| **Follow-up of quiet teams** | Table with *Root cause* and *Corrective action* next to the numbers. |
| **Filters** | 3 to 6 dropdown slicers: department, level, team, month. |

**Not used in this report:** bookmarks, drill-through. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- One switch in place of a second page.
- Department and level are columns, so slicers are fast.
- **Next step:** put people in their own table (one row for each person) and link it to the monthly activity.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
