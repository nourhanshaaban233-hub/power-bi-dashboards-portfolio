# 👥 HR Analytics Report

**Who works here, who leaves, and why?** A 4-page HR report that follows the employee life cycle, from hiring trends and demographics to individual performance reviews and attrition drivers.

![Power BI](https://img.shields.io/badge/Power%20BI-Report-F2C811?logo=powerbi&logoColor=black)
![Pages](https://img.shields.io/badge/Pages-4-0A7D70)
![Visuals](https://img.shields.io/badge/Visuals-45-2C62A0)
![Model](https://img.shields.io/badge/Model-Star%20schema-5A48C2)

📥 **[Download HR Analytics Report.pbix](HR%20Analytics%20Report.pbix)** · open in Power BI Desktop (free)

---

## At a glance

| | |
|---|---|
| **Business question** | How is the workforce changing, how satisfied are people, and where is attrition highest? |
| **Audience** | HR leadership, department heads, people managers |
| **Data** | Fictional "Atlas Labs" HR dataset: employees, performance reviews, rating and satisfaction scales |
| **Highlights** | Dedicated `_Measures` table · date hierarchy drill-down · employee-level performance tracker · Charticulator custom visual · page navigator |

## Data model

```mermaid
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
flowchart LR
    O[📊 Overview<br/>headcount · hiring trend ·<br/>active by department & role] --> D[🧑‍🤝‍🧑 Demographics<br/>age bins · gender ·<br/>ethnicity vs salary · marital status]
    D --> P[⭐ Performance Tracker<br/>pick an employee → satisfaction<br/>& self vs manager rating by year]
    P --> A[🚪 Attrition<br/>rate over time · by travel,<br/>tenure, overtime, dept & role]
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
| `EnvironmentSatisfaction`, `JobSatisfaction`, `RelationshipSatisfaction`, `WorkLifeBalance` | Average review scores for the selected employee or group |
| `SelfRating`, `ManagerRating` | Gap between how employees and managers rate performance |
| `LastReviewDate`, `NextReviewDate` | Review cycle tracking per employee |

## Design choices

- **One measures table** keeps business logic in one place, away from the dimension tables.
- **The Performance Tracker** turns a company-wide report into a tool for 1:1 review conversations.
- **The attrition page** sets *who leaves* against *likely reasons* (travel, overtime, tenure) side by side.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
