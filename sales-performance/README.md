# 💼 Sales Performance Report

**Where does revenue come from, and who drives it?** A 4-page report that starts with an executive summary and then drills into products, customers and the sales team.

![Power BI](https://img.shields.io/badge/Power%20BI-Report-F2C811?logo=powerbi&logoColor=black)
![Pages](https://img.shields.io/badge/Pages-4-0A7D70)
![Visuals](https://img.shields.io/badge/Visuals-24-2C62A0)
![Model](https://img.shields.io/badge/Model-Star%20schema-5A48C2)

📥 **[Download Sales Performance Report.pbix](Sales%20Performance%20Report.pbix)**

---

## At a glance

| | |
|---|---|
| **Business question** | How are revenue, cost and gross profit trending, and which products, customers and reps matter most? |
| **Audience** | Sales director, account managers |
| **Data** | Sample B2B sales data: 4 tables |
| **Highlights** | Executive summary with profit-vs-revenue combo chart · consistent page navigator · a drill-down date hierarchy on every trend |

## Data model

```mermaid
erDiagram
    Customers ||--o{ Sales : buys
    Products ||--o{ Sales : "sold as"
    Representatives ||--o{ Sales : "closed by"
    Sales {
        date Time
        decimal Revenue
        decimal Cost
        decimal GrossProfit
        int UnitsSold
    }
    Customers {
        string CompanyName
        string Industry
        string Region
    }
    Products {
        string ProductName
        string Category
    }
    Representatives {
        string Name
    }
```

## Report pages

```mermaid
flowchart LR
    E[🏁 Executive Summary<br/>revenue · cost · gross profit ·<br/>units · trend · region · category] --> P[📦 Product Analysis<br/>category mix & trend ·<br/>revenue by product]
    E --> C[🏢 Customer Analysis<br/>industry mix & trend ·<br/>top companies]
    E --> T[🧑‍💼 Sales Team<br/>revenue share and<br/>ranking by rep]
```

| Page | Key visuals |
|---|---|
| **Executive Summary** | 4 KPI cards · revenue, cost & gross profit over time (column + line combo) · revenue by region and by category · revenue by rep |
| **Product Analysis** | Category mix · category trend over time · revenue by product (ranked bars) |
| **Customer Analysis** | Revenue by industry · industry trend · revenue by company |
| **Sales Team Performance** | Each rep's share of revenue · rep ranking |

## Design choices

- **Summary first, detail on demand:** every analysis page follows the same layout (mix → trend → ranking), so readers learn it once.
- **Profit next to revenue:** the combo chart shows when growth is profitable and when it isn't.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
