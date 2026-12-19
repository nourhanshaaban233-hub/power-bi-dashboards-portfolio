# 🚪 Employee Attrition Dashboard

**Who is leaving, and are they satisfied?** A compact one-page dashboard comparing current and former employees by department, age band, gender, satisfaction and performance score.

![Power BI](https://img.shields.io/badge/Power%20BI-Dashboard-F2C811?logo=powerbi&logoColor=black)
![Visuals](https://img.shields.io/badge/Visuals-7-2C62A0)
![Technique](https://img.shields.io/badge/Conditional%20age%20bands-DAX-0A7D70)

📥 **[Download Employee Attrition.pbix](Employee%20Attrition.pbix)**

---

## At a glance

| | |
|---|---|
| **Business question** | Which departments lose the most people, and how do satisfaction and performance differ? |
| **Audience** | HR business partners |
| **Data** | Single HR table: employee number, age, gender, department, monthly income, satisfaction type and rank, employee score, current vs former flag |
| **Highlights** | Turnover ratio by department · conditional age bands · field parameter to switch the comparison |

## How the page is built

```mermaid
flowchart TB
    H[(HRData)] --> K[KPI cards<br/>employees · average age ·<br/>average monthly income]
    H --> T[Turnover ratio<br/>by department]
    H --> A[Age band × gender<br/>100 % stacked columns]
    H --> S[Satisfaction rank<br/>by type and department]
    H --> P[Employee score<br/>by category and gender]
    F[Field parameter] -.switches.-> P
```

| Visual | What it answers |
|---|---|
| KPI cards | How big is the workforce and what does it look like on average? |
| Turnover ratio by department (donut) | Where is attrition concentrated? |
| Employees by age band and gender | Is the age profile balanced between men and women? |
| Satisfaction rank by department | Which teams are least satisfied? |
| Employee score by category and gender | Is performance evenly rated? |

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
