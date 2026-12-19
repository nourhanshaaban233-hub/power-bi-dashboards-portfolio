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
flowchart LR
    S[1 · Summary<br/>cards · trend · treemap ·<br/>slicers · field parameter] --> R[2 · Report<br/>matrix · country insight<br/>table with % measures]
    R --> T[3 · Tooltip page<br/>custom hover detail]
    T --> D[4 · Drill-through<br/>right-click a country →<br/>its own detail page]
    D --> O[5 · Successful orders<br/>filtered copy with<br/>top-10 salespeople]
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
