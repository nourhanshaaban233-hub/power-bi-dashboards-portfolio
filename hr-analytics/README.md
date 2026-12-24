# 👥 HR Analytics Report

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html"><img src="page-overview.png" width="480" alt="HR report with total, active and inactive employees, hiring by year and active employees by department"></a>
</p>

**Who works here, who leaves, and why?** A 4-page HR report that follows the employee life cycle, from hiring trends and demographics to individual performance reviews and attrition drivers.

*Power BI, DAX, star schema · 4 pages, 45 visuals*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [Download the .pbix](HR%20Analytics%20Report.pbix)

The demo shows the same sample data in a newer design, so it looks different from the file. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** How is the workforce changing, how satisfied are people, and where is attrition highest?
- **Audience:** HR leadership, department heads, people managers
- **Data:** Fictional "Atlas Labs" HR dataset: employees, performance reviews, rating and satisfaction scales
- **Highlights:** Dedicated `_Measures` table · date hierarchy drill-down · employee-level performance tracker · page navigator

## More pages

<p>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html"><img src="page-demographics.png" width="270" alt="Demographics page"></a>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html"><img src="page-performance-tracker.png" width="270" alt="Performance Reviews page"></a>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html"><img src="page-attrition.png" width="270" alt="Attrition Analysis page"></a>
</p>

## Data model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
erDiagram
    DimEmployee ||--o{ FactPerformanceRating : "is reviewed in"
    DimDate ||--o{ FactPerformanceRating : "review date"
    DimDate ||--o{ DimEmployee : "hire date"
    DimRatingLevel ||--o{ FactPerformanceRating : "self / manager rating"
    DimSatisfiedLevel ||--o{ FactPerformanceRating : "satisfaction scores"
    DimEducationLevel ||--o{ DimEmployee : "education"
    DimEmployee {
        string FullName
        string Department
        string JobRole
        int Age
        string Gender
        string Ethnicity
        string BusinessTravel
        bool OverTime
        string Attrition
    }
    FactPerformanceRating {
        date ReviewDate
        int EnvironmentSatisfaction
        int JobSatisfaction
        int RelationshipSatisfaction
        int WorkLifeBalance
        int SelfRating
        int ManagerRating
    }
```

## Report pages

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    O[📊 Overview<br/>headcount · hiring trend ·<br/>active by department & role] --> D[🧑‍🤝‍🧑 Demographics<br/>age bins · gender ·<br/>ethnicity vs salary · marital status]
    D --> P[⭐ Performance Tracker<br/>pick an employee → satisfaction<br/>& self vs manager rating by year]
    P --> A[🚪 Attrition<br/>rate over time · by travel,<br/>tenure, overtime, dept & role]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class O c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class P c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class A c3
```

| Page | Key visuals |
|---|---|
| **Overview** | KPI cards (total, active, inactive, % attrition) · hiring trend with year → quarter → month drill-down · active employees by department and job role (treemap) |
| **Demographics** | Youngest/oldest employee · employees by age bin and gender (100 % stacked) · ethnicity vs average salary (combo chart) · marital status |
| **Performance Tracker** | Employee selector · hire date, last and next review · 6 trend lines: environment, job and relationship satisfaction, work-life balance, self rating, manager rating |
| **Attrition** | Attrition over time · by business travel (combo) · by years at company · by overtime · department × job role treemap |

## Key measures (`_Measures`)

| Measure | Purpose |
|---|---|
| `TotalEmployees`, `ActiveEmployees`, `InactiveEmployees` | Headcount split by attrition status |
| `% Attrition Rate`, `% Attrition Rate Date` | Share of employees who left, overall and over time |
| `AverageSalary` | Pay comparison across groups |
| `EnvironmentSatisfaction`, `JobSatisfaction`, `RelationshipSatisfaction`, `WorkLifeBalance` | Review scores of the selected employee |
| `SelfRating`, `ManagerRating` | Gap between how employees and managers rate performance |
| `LastReviewDate`, `NextReviewDate` | Review cycle tracking per employee |

## Design choices

- **One measures table** keeps business logic in one place, away from the dimension tables.
- **The Performance Tracker** turns a company-wide report into a tool for 1:1 review conversations.
- **The attrition page** sets *who leaves* against *likely reasons* (travel, overtime, tenure) side by side.

## 🛠️ How it is built

| Part | How |
|---|---|
| **Model** | Star schema with a date table and level tables |
| **Power Query** | CSV from the web, types, age groups |
| **DAX** | `USERELATIONSHIP` for hire date and for the scores |
| **Navigation** | Page navigator |
| **Filters** | Search slicer for one employee, clicks between charts |
| **Bookmarks, field parameters** | None |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: every measure and query.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
