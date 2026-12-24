# 🛠️ Technical guide: Steering Management Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

4 pages · 2 field parameters · drill-through · no bookmarks.

> **What is real here.** Pages, visuals, buttons and parameters are listed from my report. The report is private, so its code is not published. The diagrams show the layers, the functions, the input and the output.

## 1. Model

| Table | Role |
|---|---|
| Topics | One row for each topic: department, category, priority, importance, status |
| Monthly updates | News of each topic, with a date |
| Tasks | Tasks with owner, deadline and calculated status |
| Consolidated topics | Topic + updates + tasks in one table, for the lists |
| Latest update per topic | Only the newest update of each topic |
| Role assignment | Person, role, topic or task |
| Two parameter tables | [Field parameters](#4-field-parameters) |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>SharePoint lists</b><br/>Topics, updates<br/>tasks, roles"]
    C["<b>Consolidate</b><br/>Topic, updates<br/>and tasks together"]
    D["<b>Newest update</b><br/>1 row for<br/>each topic"]
    F["<b>Load</b><br/>Model"]
    A --> C --> F
    A --> D --> F
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class C,D k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the lists** | Topics, monthly updates, tasks and roles | Each team wrote in its own list |
| 2 | **Consolidate** | Topic, updates and tasks in one table | The meeting sees everything about a topic in one place |
| 3 | **Keep the newest update** | A second table with one row for each topic | The list shows the last news, not all the history |
| 4 | **Filter on the page** | A page filter keeps approved topics that are not cancelled | The committee sees only valid topics |

The queries of this report are private, so this part shows the main steps and not the full list.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: topics</b><br/>Status, priority<br/>month"]
    I2["<b>Input: updates</b><br/>1 row for each update"]
    A["<b>Layer 1 · Count</b><br/>Topics<br/>DISTINCTCOUNT"]
    B["<b>Layer 2 · Filter</b><br/>This month, closed<br/>CALCULATE"]
    U["<b>Layer 1 · Count</b><br/>Updates<br/>COUNTROWS"]
    P["<b>Field parameter</b><br/>Sector, category<br/>priority…"]
    O["<b>Output</b><br/>Cards, bars<br/>and rings"]
    I --> A --> B --> O
    I2 --> U --> P --> O
    A --> P
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,U k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class P k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | Number of topics | `DISTINCTCOUNT` | Topic ID | Topics, each one once |
| **1 · Count** | `CountUpdates` | `COUNTROWS` | Updates + dates | Number of updates |
| **2 · Filter** | `TopicsThisMonth` | `CALCULATE` | Topics + month | Topics of the meeting |
| **2 · Filter** | `ClosedTopics` | `CALCULATE` | Topics + status | Closed topics |

The formulas are private. The measures and pages are from the report. The functions are the usual ones for this kind of measure.

### Common DAX functions

The formulas are private. These are the functions for this kind of measure.

| Function | What it does | Can be used for |
|---|---|---|
| `CALCULATE` | Changes the filter of a calculation | Closed topics, topics of this month |
| `DISTINCTCOUNT` | Counts each value once | Topics, when one topic has many rows |
| `COUNTROWS` | Counts rows | Updates and tasks |
| `NAMEOF` | Points to a column or measure | The field parameters |

## 4. Field parameters

Two parameters, each with a button slicer. The first one changes the split of *Number of topics* and *Number of updates and tasks*: sector, category, priority and more. The second one is on the page of one topic.

[How to build a field parameter](../../COMPONENTS.md#8-field-parameters)

## 5. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. |
| **Clear all filters** | Button with the action **Clear all slicers**. |
| **High and critical topics with late tasks** | Table with visual filters on priority and task status. |
| **Discussion and task status** | Two donut charts. A click filters the page. |
| **Search for a topic** | Text filter custom visual. |
| **Only approved topics** | Page filters in the filter pane: *approved* and *not cancelled*. |
| **Details of one topic** | Hidden drill-through page with a **Back** button, cards, a matrix and a date slicer. |
| **Topics of one person** | Slicers for person, role and source on the role table. |

**Not used in this report:** bookmarks. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 6. Speed and quality

- The newest update is found once in Power Query, not in a measure for each row.
- Tables show only rows that need an action.
- **Next step:** use one synced set of slicers for the pages. Now each page has 12 of them or more.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
