# 🚪 Employee Attrition Dashboard

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html"><img src="page-dashboard.png" width="480" alt="Dashboard with employees, turnover ratio by department and age, and satisfaction by type"></a>
</p>

**Who is leaving, and are they satisfied?** A compact one-page dashboard comparing current and former employees by department, age band, gender, satisfaction and performance score.

*Power BI, DAX · 7 visuals*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [Download the .pbix](Employee%20Attrition.pbix)

The demo shows the same sample data in a newer design, so it looks different from the file. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** Which departments lose the most people, and how do satisfaction and performance differ?
- **Audience:** HR business partners
- **Data:** Single HR table: employee number, age, gender, department, monthly income, satisfaction type and rank, employee score, current vs former flag
- **Highlights:** Turnover ratio by department · conditional age bands · field parameter to switch the comparison

## How the page is built

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart TB
    H[(HRData)] --> K[KPI cards<br/>employees · average age ·<br/>average monthly income]
    H --> T[Turnover ratio<br/>by department]
    H --> A[Age band × gender<br/>100 % stacked columns]
    H --> S[Satisfaction rank<br/>by type and department]
    H --> P[Employee score<br/>by category and gender]
    F[Field parameter<br/>department · marital status] -.switches.-> T
    F -.switches.-> S
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class H c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class K c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class T c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class A c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class P c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F c6
```

| Visual | What it answers |
|---|---|
| KPI cards | How big is the workforce and what does it look like on average? |
| Turnover ratio by department (donut) | Where is attrition concentrated? |
| Employees by age band and gender | Is the age profile balanced between men and women? |
| Satisfaction rank by department | Which teams are least satisfied? |
| Employee score by category and gender | Is performance evenly rated? |

## 🛠️ How it is built

| Part | How |
|---|---|
| **Model** | One flat table |
| **Power Query** | Unpivot two times, so one chart shows all scores |
| **DAX** | `DISTINCTCOUNT`, because each person has 9 rows |
| **Field parameters** | 1. Department or marital status, for two charts |
| **Bookmarks** | None |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: every measure and query.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
