# 🛠️ Technical guide: News and Engagement Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

9 pages · 93 visuals · page navigator · no bookmarks · no field parameters.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Published news | Power Query | One row for each news item: topic, department, date, views, likes, comments |
| Planned news | Power Query | One row for each planned topic: department, person, date, status |
| News pages | Power Query, from SharePoint | Category, type and approval status of each page |
| Page views | Power Query, from SharePoint search | Views, likes and comments of each page |
| Calendar | DAX | One row for each day, with month and year |

Planned and published news use the same department names, so one slicer filters both.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Workbooks</b><br/>Old news<br/>1 table a month"]
    B["<b>Dataverse</b><br/>News of the<br/>new app"]
    C["<b>SharePoint</b><br/>News pages and<br/>approval"]
    E["<b>Search</b><br/>Views, likes<br/>comments"]
    A2["<b>Append</b><br/>Same columns<br/>Table.Combine"]
    B2["<b>Clean</b><br/>Only finished<br/>split the title<br/>SelectRows"]
    E2["<b>Read in groups</b><br/>500 rows each<br/>own function"]
    E3["<b>Pivot</b><br/>8 rows become<br/>1 row<br/>Table.Pivot"]
    P["<b>Published news</b><br/>Old + new<br/>engagement rate"]
    O["<b>Load</b><br/>Model"]
    A --> A2 --> P
    B --> B2 --> P --> O
    C --> O
    E --> E2 --> E3 --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B,C,E k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A2,B2,E2 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E3,P k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Read the months** | `Excel.Workbook` `Table.Skip` | One table for each month | The same columns in all | The old numbers were written in a workbook |
| 2 | **Put them together** | `Table.Combine` `Table.RenameColumns` | All months | One history table | A trend needs one table |
| 3 | **Add the new app** | `CommonDataService.Database` `Table.SelectRows` | News table in Dataverse | Published news only | The team moved from a workbook to an app |
| 4 | **Split the function** | `Text.BeforeDelimiter` `Text.AfterDelimiter` | One text with two levels | Two columns | Each level can be a filter |
| 5 | **Engagement rate** | `Table.AddColumn` `Number.Round` | Views, likes, comments | (likes + comments) ÷ views × 100 | No views gives 0, not an error |
| 6 | **Read the views** | `Web.Contents` `Xml.Tables` | Start row: 0, 500, 1,000 … | Groups of rows | The search gives 500 rows in one call |
| 7 | **Rows to columns** | `Number.IntegerDivide` `Table.Pivot` | 8 rows for each page (name and value) | 1 row for each page | The answer of the search is one long list |
| 8 | **News pages** | `SharePoint.Tables` `Table.ExpandListColumn` `Table.ExpandRecordColumn` | Page library | Category, type, department, approval | Lists and records must become text |

**Example of "rows to columns"** with made-up numbers:

| Before: name | Before: value | | After: page | After: views | After: likes |
|---|---|---|---|---|---|
| Title | New clinic opens | → | New clinic opens | 320 | 24 |
| Views | 320 | | | | |
| Likes | 24 | | | | |

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: published</b><br/>1 row for<br/>each news item"]
    J["<b>Input: planned</b><br/>1 row for<br/>each topic"]
    A["<b>Layer 1 · Count</b><br/>Published<br/>COUNTROWS"]
    B["<b>Layer 1 · Count</b><br/>Planned<br/>COUNTROWS"]
    T["<b>Layer 2 · Time</b><br/>This month<br/>this week<br/>TODAY, WEEKDAY"]
    G["<b>Layer 3 · Compare</b><br/>News gap =<br/>planned - published"]
    O["<b>Output</b><br/>Cards, trend<br/>gap by department"]
    I --> A --> T --> O
    J --> B --> T
    A --> G
    B --> G --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,J k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class T k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class G k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Example** with made-up numbers:

| Department | Planned | Published | News gap |
|---|---|---|---|
| Pharmacy | 6 | 4 | **2** |
| Training | 3 | 3 | **0** |

| News item | Views | Likes + comments | Engagement rate |
|---|---|---|---|
| A | 1,000 | 30 | **3%** |
| B | 200 | 24 | **12%** |

Item B has fewer readers, but they like it more.

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | Published news, planned news | `COUNTROWS` | News rows | Two numbers |
| **1 · Add** | Views, likes, comments | `SUM` `AVERAGE` | Published news | Total, or average for one item |
| **2 · Time** | Published and planned this month | `CALCULATE` `MONTH` `YEAR` `TODAY` | Date of the news | This month. "+ 0" shows 0 and not an empty card |
| **2 · Time** | Published and due this week | `CALCULATE` `WEEKDAY` `TODAY` | Date of the news | Monday to Sunday |
| **3 · Compare** | News gap | `-` | Layer 1 | Planned news that is not published |
| **Approval** | Approved news, pending news | `CALCULATE` `COUNTROWS` | Status of the page | Pages that wait for approval |
| **Table** | Calendar | `CALENDARAUTO` `ADDCOLUMNS` `FORMAT` | All dates in the model | Year and month |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `COUNTROWS` | Counts rows | Planned and published news |
| `CALCULATE` | Changes the filter of a calculation | This week, this month, pending only |
| `TODAY` | The date of today | Measures that move with the calendar |
| `WEEKDAY` | Number of the day in the week | Finds the Monday of this week |
| `SUM` `AVERAGE` | Total and average of a column | Views of a month, or of one item |
| `CALENDARAUTO` | Makes a table with all days | The calendar |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. [How to build it](../../COMPONENTS.md#4-menu-between-pages) |
| **Views and news by month** | Combo chart: columns for the news, a line for the views. |
| **News gap** | Bar chart on the measure, one bar for each department. |
| **People with delayed news** | Bar chart with a filter on the status *Delayed*. |
| **Pending news** | Table with a filter on *Pending*, sorted by the created date. |
| **Filters** | Up to 3 slicers on each page. |
| **Total or average (demo)** | Two buttons that change the measure of the chart. |

**Not used in this report:** bookmarks, field parameters, drill-through. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- The engagement rate is made in Power Query, so visuals only read it.
- The search is read in groups, with one function for all groups.
- "+ 0" keeps the cards readable in a week with no news.
- **Next step:** mark the calendar as a date table and add a comparison with the month before.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
