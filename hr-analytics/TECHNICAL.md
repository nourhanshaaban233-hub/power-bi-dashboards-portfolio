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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>5 CSV files<br/>from the web"]
    S1["<b>2 · Clean</b><br/>Headers<br/>Data types"]
    S2["<b>3 · Shape</b><br/>Age groups for<br/>each employee"]
    S3["<b>4 · Load</b><br/>1 fact table<br/>4 dimensions"]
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

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the files** | One query for each CSV file | Every table can be refreshed alone |
| 2 | **Use the first row as headers** | The first row becomes the column names | The names are clear in the model |
| 3 | **Set the data types** | Dates, numbers and text | Dates and averages work only with the right type |
| 4 | **Add the age groups** | New column: under 20, 20-29, 30-39, 40-49, 50 and over | The groups never change with a filter, so they are made once |
| 5 | **Load** | Employees, reviews and three tables with the level names | Ready for the star schema |

The date table is not from a file. It is made with DAX.

## 3. DAX

**Headcount and rate**

```dax
TotalEmployees    = COUNT ( DimEmployee[EmployeeID] )
InactiveEmployees = CALCULATE ( [TotalEmployees], DimEmployee[Attrition] = "yes" )
% Attrition Rate  = [InactiveEmployees] / [TotalEmployees]
```

**Turn on an inactive relationship** for one measure. The hiring trend needs the hire date, not the review date:

```dax
TotalEmployeesDate =
CALCULATE ( [TotalEmployees], USERELATIONSHIP ( DimDate[Date], DimEmployee[HireDate] ) )

JobSatisfaction =
CALCULATE (
    MAX ( FactPerformanceRating[JobSatisfaction] ),
    USERELATIONSHIP ( FactPerformanceRating[JobSatisfaction], DimSatisfiedLevel[SatisfactionID] )
)
```

`MAX` gives the score of one person in one year. For a group of people it shows the highest score, not the average.

**Date table:** `ADDCOLUMNS ( CALENDAR ( … ) )` from the first to the last hire year. The variable `_fiscalStart = 4` moves the financial year.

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
