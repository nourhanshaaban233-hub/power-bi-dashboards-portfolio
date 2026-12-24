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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>SharePoint lists</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Topics, updates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;tasks, roles&nbsp;&nbsp;&nbsp;"]
    C["&nbsp;&nbsp;&nbsp;<b>Consolidate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Topic, updates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and tasks together&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Newest update</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 row for&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;each topic&nbsp;&nbsp;&nbsp;"]
    F["&nbsp;&nbsp;&nbsp;<b>Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Model&nbsp;&nbsp;&nbsp;"]
    A --> C --> F
    A --> D --> F
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class C,D k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the lists** | `SharePoint.Tables` | Topics, updates, tasks, roles | 4 raw tables | Each team has its own list |
| 2 | **Consolidate** | `Table.NestedJoin` | Topics + updates + tasks | Consolidated topics | Everything about a topic in one place |
| 3 | **Newest update** | `Table.Sort` `Table.Distinct` | All updates | 1 row for each topic | The list shows only the last news |

The queries of this report are private. The diagram shows the main steps, and the table names the functions for this kind of step.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: topics</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Status, priority&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;month&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: updates</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 row for each update&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Topics&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DISTINCTCOUNT&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Filter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;This month, closed&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE&nbsp;&nbsp;&nbsp;"]
    U["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Updates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;COUNTROWS&nbsp;&nbsp;&nbsp;"]
    P["&nbsp;&nbsp;&nbsp;<b>Field parameter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Sector, category&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;priority…&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards, bars&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and rings&nbsp;&nbsp;&nbsp;"]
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
