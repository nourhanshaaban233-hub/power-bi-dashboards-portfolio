# 🛠️ Technical guide: Steering Management Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

4 pages · 2 field parameters · drill-through · no bookmarks.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Topics | Power Query | One row for each topic: department, category, priority, importance, status, month |
| Monthly updates | Power Query | News of each topic, with a date and the next focus |
| Tasks | Power Query | Tasks with owner, deadline and status |
| Consolidated topics | DAX | Topic + updates + tasks in one table, for the lists |
| Latest update per topic | DAX | Only the newest update of each topic |
| Role assignment | DAX | One row for each person, role and topic or task |
| Two parameter tables | DAX | [Field parameters](#4-field-parameters) |

The relationships filter in both directions, so a click on a task also filters its topic.

**Row-level security:** four roles decide which topics a person can see.

## 2. Data cleaning and transformation

Power Query only cleans. The tables are joined later, in DAX.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: SharePoint lists</b><br/>Topics, updates<br/>tasks"]
    B["<b>Layer 1 · Keep</b><br/>Only issues<br/>of the steering level<br/>Table.SelectRows"]
    E["<b>Layer 2 · Expand</b><br/>People and lookup<br/>columns to text<br/>ExpandListColumn<br/>ExpandRecordColumn"]
    F["<b>Output</b><br/>3 clean tables"]
    A --> B --> E --> F
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the lists** | `SharePoint.Tables` | Topics, updates, tasks | 3 raw tables | The teams write in SharePoint |
| 2 | **Only the right rows** | `Table.SelectRows` | Update type, level of the topic | Issues of the steering level | Other notes are in the same list |
| 3 | **Open the lists** | `Table.ExpandListColumn` | A person column with many people | 1 row for each person | Each person can be filtered |
| 4 | **Open the records** | `Table.ExpandRecordColumn` | A person or lookup record | Name as text | A record alone shows no name |


## 3. DAX

**Tables made with DAX**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input</b><br/>Topics<br/>updates, tasks"]
    B["<b>Join</b><br/>Topic + updates<br/>+ tasks<br/>NATURALLEFTOUTERJOIN"]
    N["<b>Fill</b><br/>No Updates<br/>No Tasks<br/>ADDCOLUMNS, IF"]
    O["<b>Output</b><br/>Lists and register"]
    A2["<b>Input</b><br/>All updates"]
    T["<b>Newest one</b><br/>Sort by date, then ID<br/>keep 1 row<br/>TOPN, MAXX"]
    X["<b>Add</b><br/>All tasks in one text<br/>CONCATENATEX"]
    O2["<b>Output</b><br/>Last update<br/>and next focus"]
    A3["<b>Input</b><br/>6 roles of a topic<br/>2 roles of a task"]
    U["<b>Put under each other</b><br/>1 row for each role<br/>UNION, RELATED"]
    O3["<b>Output</b><br/>Person slicer"]
    A --> B --> N --> O
    A2 --> T --> X --> O2
    A3 --> U --> O3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,A2,A3 k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B,T,U k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class N,X k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2,O3 k4
```

**Measures**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: topics</b><br/>Status, month"]
    I2["<b>Input: updates, tasks</b><br/>1 row for each"]
    A["<b>Layer 1 · Count</b><br/>Topics<br/>DISTINCTCOUNT"]
    U["<b>Layer 1 · Count</b><br/>Updates, tasks<br/>COUNTROWS"]
    B["<b>Layer 2 · Filter</b><br/>This month, closed<br/>CALCULATE, TODAY"]
    P["<b>Field parameter</b><br/>Sector, category<br/>priority"]
    O["<b>Output</b><br/>Cards, bars<br/>and rings"]
    I --> A --> B --> O
    A --> P
    I2 --> U --> P --> O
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
| **Table** | Consolidated topics | `NATURALLEFTOUTERJOIN` `SELECTCOLUMNS` `ADDCOLUMNS` | Topics, updates, tasks | One table. A topic with no update stays in it and shows "No Updates" |
| **Table** | Latest update per topic | `ADDCOLUMNS` `TOPN` `MAXX` | All updates | 1 row for each topic: date, text, next focus. Two updates on one day: the higher ID wins |
| **Column** | List of tasks | `CONCATENATEX` `FILTER` | Tasks of the update | All tasks in one text |
| **Table** | Role assignment | `UNION` `SELECTCOLUMNS` `CROSSJOIN` `FILTER` `RELATED` | 8 role columns | Person, role, topic or task |
| **Column** | Status texts | `SWITCH` `RELATED` | Dates and status | A clear word for each row |
| **1 · Count** | `CountUpdates`, `CountTasks` | `COUNTROWS` | Rows in the filter | Number of updates and tasks |
| **2 · Filter** | `TopicsThisMonth` | `CALCULATE` `FORMAT` `TODAY` | Topics + month + status | Topics of this month that are still to be discussed |
| **2 · Filter** | `ClosedTopics` | `CALCULATE` | Topics + status | Closed topics |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `TOPN` | Sorts and keeps the first rows | The newest update |
| `NATURALLEFTOUTERJOIN` | Joins two tables and keeps all rows of the first | Topic, update and task |
| `CONCATENATEX` | Joins many rows in one text | Tasks of an update |
| `UNION` | Puts tables under each other | One row for each role |
| `CALCULATE` | Changes the filter of a calculation | Closed topics, topics of this month |
| `NAMEOF` | Points to a column or measure | The field parameters |


## 4. Field parameters

| Parameter | Choices | Where |
|---|---|---|
| Topic split | Category, sector, priority | Charts with the number of topics, updates and tasks, with a button slicer |
| Person split | Role, topic | Page of one person |

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: button slicer</b><br/>Category, sector<br/>priority"]
    B["<b>Parameter table</b><br/>Name, field, order<br/>NAMEOF"]
    C0["<b>Output: bars</b><br/>Number of topics"]
    C1["<b>Output: bars</b><br/>Updates and tasks"]
    A --> B
    B --> C0
    B --> C1
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0,C1 k4
```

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

- The newest update is found once at refresh, in a DAX table, not in a measure for each row.
- Tables show only rows that need an action.
- **Next step:** use one synced set of slicers for the pages. Now each page has 12 of them or more.
- **Next step:** find the newest update in Power Query. The model then needs one table less.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
