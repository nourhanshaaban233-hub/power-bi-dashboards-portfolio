# 🛠️ Technical guide: Microsoft Teams Activity Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

3 pages · metric switch with a disconnected table · no bookmarks.

> **What is real here.** Pages, visuals and tables are listed from my report. The report is private, so its code is not published. The diagrams show the layers, the functions, the input and the output.

## 1. Model

| Table | Role |
|---|---|
| User activity | One row for each person and month: posts, replies, chats, meetings |
| Channel activity | One row for each team or channel and month: posts, replies, reactions, cause, action |
| Metric selector | Disconnected table with the names of the metrics |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Microsoft 365&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;usage reports&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Snapshot</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Keep the data&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;of each month&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Map</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, department&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and level&nbsp;&nbsp;&nbsp;"]
    S3["&nbsp;&nbsp;&nbsp;<b>4 · Add up</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Posts + replies&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;+ reactions&nbsp;&nbsp;&nbsp;"]
    S4["&nbsp;&nbsp;&nbsp;<b>5 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Users and&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;channels&nbsp;&nbsp;&nbsp;"]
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

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Monthly snapshot** | `Table.Combine` | Usage report of each month | All months in one table | Microsoft gives only the last days |
| 2 | **Map the people** | `Table.NestedJoin` | User + employee list | Name, department, level | The usage report does not have them |
| 3 | **Engagement** | `Table.AddColumn` | Posts, replies, reactions | Total engagement | A team with many answers is also active |

The queries of this report are private. The diagram shows the main steps, and the table names the functions for this kind of step.

## 3. DAX: the posts / replies switch

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: activity</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Posts, replies&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Input: choice</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Metric Selector&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;a table with no link&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Add</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Posts, Replies&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUM&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Read</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Which button?&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SELECTEDVALUE&nbsp;&nbsp;&nbsp;"]
    W["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Choose</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Selected Metric Value&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SWITCH&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Top 10 users&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;levels, departments&nbsp;&nbsp;&nbsp;"]
    I --> A --> W
    M --> B --> W
    W --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,M k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Add** | Posts, replies | `SUM` | User activity | Two totals |
| **2 · Read** | The choice | `SELECTEDVALUE` | `Metric Selector` | "Posts" or "Replies" |
| **3 · Choose** | `Selected Metric Value` | `SWITCH` | Layer 1 and layer 2 | One number for three charts |

**Is it a field parameter?** No. It is a separate table and a measure. A field parameter could do the same with fewer steps. [Compare the two ways](../../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

The formulas are private. The measures and pages are from the report. The functions are the usual ones for this kind of measure.

### Common DAX functions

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
