# 🛠️ Technical guide: HR Analytics Report

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 7 tables · 16 measures · 4 pages. Everything here is from the file you can download.

## 1. Model

A star schema: one table of facts (reviews) and the tables that describe them. Diagram: [data model](README.md#data-model).

| Table | Rows | Role | Loaded from |
|---|---|---|---|
| `FactPerformanceRating` | 6,709 | Fact: one row for each review | CSV on the web |
| `DimEmployee` | 1,470 | One row for each person | CSV on the web |
| `DimDate` | 4,018 | Date table, 28 columns, financial year starts in April | DAX |
| `DimEducationLevel`, `DimRatingLevel`, `DimSatisfiedLevel` | 5 each | Names of the levels 1 to 5 | CSV on the web |
| `_Measures` | – | Empty table that holds all measures | DAX |

**Relationships:** all are many-to-one with a single filter direction. Some dimensions play more than one role, so only one relationship can be active:

| Dimension | Active on | Inactive on |
|---|---|---|
| `DimDate` | `ReviewDate` | `DimEmployee[HireDate]` |
| `DimSatisfiedLevel` | `EnvironmentSatisfaction` | `JobSatisfaction`, `RelationshipSatisfaction`, `WorkLifeBalance` |
| `DimRatingLevel` | `SelfRating` | `ManagerRating` |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;5 CSV files&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;from the web&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Headers&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Data types&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Shape</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Age groups for&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;each employee&nbsp;&nbsp;&nbsp;"]
    S3["&nbsp;&nbsp;&nbsp;<b>4 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 fact table&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;4 dimensions&nbsp;&nbsp;&nbsp;"]
    S0 --> S1 --> S2 --> S3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S2 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S3 k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the files** | `Web.Contents` `Csv.Document` | 5 CSV links | 5 raw tables | Each table refreshes alone |
| 2 | **Headers** | `Table.PromoteHeaders` | First row | Column names | Clear names |
| 3 | **Data types** | `Table.TransformColumnTypes` | Text columns | Dates, numbers, text | Dates and averages need the right type |
| 4 | **Age groups** | `Table.AddColumn` | `Age` | `AgeBins`, 5 groups | The groups never change with a filter |

The date table is not from a file. It is made with DAX.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I1["&nbsp;&nbsp;&nbsp;<b>Input: employees</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ID, attrition, salary&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;hire date&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: reviews</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Scores, review date&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Base</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;TotalEmployees&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;AverageSalary&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;COUNT, AVERAGE&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Scores</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Self rating, last review&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;MAX&nbsp;&nbsp;&nbsp;"]
    E["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Filter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Active, inactive&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE&nbsp;&nbsp;&nbsp;"]
    H["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Other link</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Employees by hire date&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and satisfaction&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;USERELATIONSHIP&nbsp;&nbsp;&nbsp;"]
    R["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Rate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Attrition rate&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;inactive / total&nbsp;&nbsp;&nbsp;"]
    O1["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards, hiring trend&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;attrition charts&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Page of&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;one employee&nbsp;&nbsp;&nbsp;"]
    I1 --> A --> E --> R --> O1
    A --> H --> O1
    I2 --> B --> H
    H --> O2
    B --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I1,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E,H k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O1,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Base** | `TotalEmployees` | `COUNT` | `EmployeeID` | 1,470 |
| **1 · Base** | `AverageSalary` | `AVERAGE` | `Salary` | Average pay |
| **1 · Base** | `LastReviewDate` | `IF` `MAX` `BLANK` | `ReviewDate` | A date, or "No Review has happened" |
| **2 · Filter** | `ActiveEmployees`, `InactiveEmployees` | `CALCULATE` | `TotalEmployees` + `Attrition` | 1,233 and 237 |
| **2 · Other link** | `TotalEmployeesDate` | `CALCULATE` `USERELATIONSHIP` | `TotalEmployees` + hire date | People by hire year |
| **2 · Other link** | `JobSatisfaction`, `WorkLifeBalance`… | `CALCULATE` `MAX` `USERELATIONSHIP` | Score + level table | Score from 1 to 5 |
| **3 · Rate** | `% Attrition Rate` | – | `InactiveEmployees` / `TotalEmployees` | 16.1% |
| **3 · Rate** | `% Attrition Rate Date` | `DIVIDE` | The same two, by hire date | Rate for each year |

**Why another link?** One date table filters the review date. `USERELATIONSHIP` turns on the hire date for one measure only.

`MAX` gives the score of one person in one year. For a group it shows the highest score, not the average.

**Date table:** made with `CALENDAR` and `ADDCOLUMNS`, from the first to the last hire year. The financial year starts in April.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `CALCULATE` | Changes the filter of a calculation | People who left, people who are still here |
| `COUNT` | Counts the values of a column | Number of employees |
| `USERELATIONSHIP` | Turns on an inactive relationship | Hire date, and most of the satisfaction scores |
| `DIVIDE` | Divides, with no error for zero | Attrition rate by date |
| `AVERAGE` | Average of a column | Average salary |
| `MAX` | Highest or newest value | Last review date, scores |
| `IF` | Chooses between two results | "No review has happened" for an empty date |
| `CALENDAR` `ADDCOLUMNS` | Makes a list of dates and adds columns | The date table |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator. It makes one button for each page. |
| **Hiring trend with Year → Quarter → Month** | Column chart with the date hierarchy on the axis and `Attrition` in the legend. The arrows on the chart go up and down. |
| **Department and job role** | Treemap with two fields in *Category*: `Department`, then `JobRole`. |
| **Cards that follow a click** | *Edit interactions*: the treemap is set to **Filter** for the four cards. |
| **Number of people and average pay** | Combo chart: columns for people, line for `AverageSalary`. |
| **Choose an employee** | Dropdown slicer on `FullName`, with **Search** on and **Single select** on, so the page always shows one person. `FullName` is a calculated column. |
| **Six small charts** | Six line charts on `DimDate[Year]`, each with one measure. |
| **Meaning of 1 to 5** | Two small tables from the level dimensions. |
| **People page filter** | A page filter on `Attrition`, in the filter pane. |

**Not used in this file:** bookmarks, field parameters, drill-through.

**In the live demo:** the Department / Job role and Year / Quarter / Month switches are buttons. In Power BI you can build them with a [field parameter](../COMPONENTS.md#8-field-parameters).

## 5. Speed and quality

- Star schema with single-direction filters, so there is only one path between two tables.
- Measures have their own table and are not mixed with the columns.
- **Next step:** turn off *Auto date/time*. It adds 10 hidden date tables that this report does not need, because `DimDate` exists. The two trend charts use the automatic hierarchy, so move them to `DimDate` columns first.

## 6. Known limits

- `NextReviewDate` adds 365 days two times, so it shows a date two years after the last review. One `+ 365` must be removed.
- `% Attrition Rate` uses `/`. `DIVIDE` is safer when a filter leaves no people.
- The age group `50>` starts at 50, so `50+` is a better name.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
