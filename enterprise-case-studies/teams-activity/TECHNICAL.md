# 🛠️ Technical guide: Microsoft Teams Activity Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

3 pages · metric switch with a disconnected table · no bookmarks.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| User activity | Power Query | One row for each person and month: posts, replies, chats, meetings |
| Channel activity | Power Query | One row for each team and month: posts, replies, reactions, active users, root cause, corrective action |
| Employees | Power Query, from Dataverse | Name, department and title of each person |
| Metric selector | DAX | Names of the two metrics, with no link to other tables |

User activity is linked to Employees by the email address. The usage report and the employee list write emails in different ways, so both sides are first changed to small letters.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: workbook</b><br/>Usage reports<br/>1 row for each month"]
    B["<b>Headers</b><br/>First row<br/>becomes names<br/>PromoteHeaders"]
    E["<b>Clean</b><br/>#N/A becomes none<br/>Set the types<br/>ReplaceValue"]
    F["<b>Department</b><br/>Section, or the<br/>mapped department<br/>AddColumn"]
    H["<b>Empty rows out</b><br/>SelectRows"]
    C2["<b>Add up</b><br/>Posts + replies<br/>+ reactions<br/>AddColumn"]
    S2["<b>Status</b><br/>More than 30 days<br/>quiet: Inactive<br/>Duration.Days"]
    O["<b>Load</b><br/>Users and teams"]
    P["<b>Input: Dataverse</b><br/>Employee list"]
    A --> B
    B -- users --> E --> F --> H --> O
    B -- teams --> C2 --> S2 --> O
    P --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,P k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B,E k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class F,C2 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class H,S2 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the reports** | `Excel.Workbook` `Web.Contents` | A workbook with the usage reports of each month | Users sheet, teams sheet | The months stay together in one file |
| 2 | **Headers and types** | `Table.PromoteHeaders` `Table.TransformColumnTypes` | Two raw sheets | Dates, numbers, text | Sums and dates need the right type |
| 3 | **Fix the missing department** | `Table.ReplaceValue` | `#N/A` from a lookup in Excel | `none` | An error text would become a department in the chart |
| 4 | **Choose the department** | `Table.AddColumn` | Section and mapped department | Section if there is one, if not the mapped department | Every person has one place |
| 5 | **Remove empty rows** | `Table.SelectRows` `List.IsEmpty` | Users sheet | Only rows with data | Empty rows would be counted |
| 6 | **Total engagement** | `Table.AddColumn` | Posts, replies, reactions | One number for each team | A team with many answers is also active |
| 7 | **Team status** | `Table.AddColumn` `Duration.Days` | Report date and last activity date | Active, or Inactive after 30 days | Shows the quiet teams |
| 8 | **Employees** | `CommonDataService.Database` | Employee table in Dataverse | Name, department, title | Names and titles come from one place and stay up to date |


## 3. DAX

**From a running total to one month.** The source gives a total that grows every month. To compare months, a calculated column subtracts the month before.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: this month</b><br/>Running total<br/>of the person"]
    I2["<b>Input: month before</b><br/>Its running total<br/>EDATE, MAX"]
    A["<b>Subtract</b><br/>This month<br/>- month before<br/>CALCULATE, FILTER"]
    F["<b>First month?</b><br/>Keep the total<br/>label: Till July<br/>IF, MONTH"]
    O["<b>Output</b><br/>Posts written<br/>in one month"]
    I --> A
    I2 --> A --> F --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Example** with made-up numbers. One person, posts:

| Month | Running total | Calculation | Posts in the month |
|---|---|---|---|
| Till July | 40 | First month | 40 |
| August | 55 | 55 - 40 | 15 |
| September | 63 | 63 - 55 | 8 |

**The posts / replies switch**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: activity</b><br/>Posts and replies<br/>of each month"]
    M["<b>Input: choice</b><br/>Metric Selector<br/>a table with no link"]
    A["<b>Layer 1 · Add</b><br/>Posts, Replies<br/>SUM"]
    B["<b>Layer 2 · Read</b><br/>Which button?<br/>SELECTEDVALUE"]
    W["<b>Layer 3 · Choose</b><br/>Selected Metric Value<br/>SWITCH"]
    O["<b>Output</b><br/>Top 10 users<br/>levels, departments"]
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
| **Column** | Posts, replies, chats, meetings of one month | `CALCULATE` `MAX` `FILTER` `EDATE` `MONTH` `ABS` | Running total of two months | The work of one month |
| **Column** | Month label | `IF` `MONTH` | Report date | "Till July" for the first total, then the month name |
| **Column** | `User Status` | `DATEDIFF` `TODAY` `IF` | Last activity date | Inactive after more than 30 days |
| **Column** | Email in small letters | `LOWER` | Email in two tables | A key that is the same in both |
| **Column** | Name, department, title | `CALCULATE` `MIN` `CROSSFILTER` | Employees | The person details next to the activity |
| **1 · Add** | Posts, replies | `SUM` | Monthly columns | Two totals |
| **2 · Read** | The choice | `SELECTEDVALUE` | `Metric Selector` | "Posts" or "Replies" |
| **3 · Choose** | `Selected Metric Value` | `SWITCH` | Layer 1 and layer 2 | One number for three charts |

**Is it a field parameter?** No. It is a separate table, made with `DATATABLE`, and a measure. A field parameter could do the same with fewer steps. [Compare the two ways](../../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SELECTEDVALUE` | Reads the choice of the reader | Posts or replies |
| `SWITCH` | Picks a result from a list | The measure behind the choice |
| `CALCULATE` | Changes the filter of a calculation | The total of the month before |
| `EDATE` | Moves a date by months | Finds the month before |
| `CROSSFILTER` | Sets the direction of a relationship in one formula | Name and department of a user |
| `DATEDIFF` | Counts the days between two dates | Active or inactive |
| `LOWER` | Changes a text to small letters | The email key |


## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. |
| **Metric switch** | Button slicer on `Metric Selector`, with **Single select**. |
| **Top 10 users and teams** | Bar charts that show only the first 10 (*Top N* filter by the measure). |
| **Active or inactive** | Donut on a status column of the user or channel table. |
| **Follow-up of quiet teams** | Table with *Root cause* and *Corrective action* next to the numbers. |
| **Filters** | 3 to 6 dropdown slicers: department, level, name, team, month. |

**Not used in this report:** bookmarks, drill-through. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- One switch in place of a second page.
- Department and level are columns, so slicers are fast.
- **Next step:** keep only the employee columns that the report uses. The employee table has almost 200, and the report needs four.
- **Next step:** make the monthly columns in Power Query, and compare the year too. The model is then smaller, and the report can run for more than 12 months.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
