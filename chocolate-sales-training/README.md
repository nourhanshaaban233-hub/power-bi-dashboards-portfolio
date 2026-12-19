# 🎓 Chocolate Sales · Teaching Report

A 5-page report I built as the **hands-on example for my Power BI course**. Each page shows one technique students learn to use, in a realistic sales story.

![Power BI](https://img.shields.io/badge/Power%20BI-Training-F2C811?logo=powerbi&logoColor=black)
![Pages](https://img.shields.io/badge/Pages-5-0A7D70)
![Visuals](https://img.shields.io/badge/Visuals-39-2C62A0)
![Level](https://img.shields.io/badge/Level-Beginner%20→%20Intermediate-5A48C2)

📥 **[Download Chocolate Sales Training Report.pbix](Chocolate%20Sales%20Training%20Report.pbix)**

---

## Learning path

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S[1 · Summary<br/>cards · trend · treemap ·<br/>slicers · field parameter] --> R[2 · Report<br/>matrix · country insight<br/>table with % measures]
    R --> T[3 · Tooltip page<br/>custom hover detail]
    T --> D[4 · Drill-through<br/>right-click a country →<br/>its own detail page]
    D --> O[5 · Successful orders<br/>filtered copy with<br/>top-10 salespeople]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class R c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class T c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class D c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class O c4
```

| Page | Technique taught | Visuals |
|---|---|---|
| **Summary** | Cards, trends, slicers, a **field parameter** with a "selected metric value" card | Amount over time · amount by salesperson · country treemap · product by box size · page navigator |
| **Report** | **Matrix** with drill levels and a calculated **country insights** table | Product × country matrix · revenue, orders, average revenue per order, % small/medium/large orders |
| **Tooltip** | **Report-page tooltips** | Order status by product, shown on hover |
| **Drill-through** | **Drill-through** with a back button | Country KPIs · order status · top 10 salespeople |
| **Successful orders** | Page-level filters and measure variations | The summary repeated for completed orders only |

## Data

| Table | Role |
|---|---|
| `Sales` | Date, country, product, salesperson, amount, boxes, box-size category, order status |
| `Country Insights` | Calculated table of per-country KPIs (revenue, orders, average order, order-size mix) |
| `Metrics table` + `Parameter` | Lets the user choose which metric the summary visuals show |

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
