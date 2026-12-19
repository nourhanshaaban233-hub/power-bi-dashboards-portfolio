# 🍫 Sales Executive Dashboard · Time Intelligence

**One screen that answers "how are we doing *right now* versus last period?"** YTD, QTD and MTD sales with growth against the prior period, product and salesperson leaderboards with photos, and a dynamic month/quarter switch.

![Power BI](https://img.shields.io/badge/Power%20BI-Dashboard-F2C811?logo=powerbi&logoColor=black)
![DAX](https://img.shields.io/badge/DAX-Time%20Intelligence-0A7D70)
![Visuals](https://img.shields.io/badge/Visuals-25-2C62A0)
![Custom visual](https://img.shields.io/badge/Custom%20visual-included-5A48C2)

📥 **[Download Sales Executive Dashboard.pbix](Sales%20Executive%20Dashboard.pbix)**

---

## At a glance

| | |
|---|---|
| **Business question** | Are sales, profit and units on track this month, quarter and year, and who and what is driving it? |
| **Audience** | Sales executives (one-page cockpit) |
| **Data** | Sample chocolate-company data: shipments, products, salespeople, calendar |
| **Highlights** | **YTD / QTD / MTD and PYTD / PMTD / PQTD measures** with growth % · month ↔ quarter toggle · product images and salesperson photos in tables · "last refreshed" stamp |

## Data model

```mermaid
erDiagram
    calendar ||--o{ shipments : date
    products ||--o{ shipments : product
    people ||--o{ shipments : "sales person"
    shipments {
        date Date
        decimal Amount
        int Boxes
        decimal Profit
    }
    products {
        string Product
        string Category
        decimal CostPerBox
        string ImageLink
    }
    people {
        string SalesPerson
        string Team
        string Picture
    }
    calendar {
        date Date
        int Year
        string MonthYear
        string QuarterYear
        string WeekdayName
    }
```

Helper tables: `_Measures` (all DAX), `Metrics` and `Period` (field switching), `Month-Quarter` / `Quarter-Month` (granularity toggle), `Reload Time` (refresh stamp).

## How the time intelligence works

```mermaid
flowchart LR
    S[Sales] --> Y[Sales YTD]
    S --> Q[Sales QTD]
    S --> M[Sales MTD]
    Y --> PY[Sales PYTD] --> GY[Sales Growth %]
    Q --> PQ[Sales PQTD] --> GQ[Sales Q Growth %]
    M --> PM[Sales PMTD] --> GM[Sales M Growth %]
    S --> MG[Sales Margin %]
    C[Cost] --> MG
    style GY fill:#DFF3EF
    style GQ fill:#DFF3EF
    style GM fill:#DFF3EF
```

The same pattern repeats for **profit, cost and units sold** (`Profit PYTD`, `Cost Growth %`, `Unit Sold Growth %`, `MTD Profit Variance %` …), so every KPI tile shows the current value *and* how it compares with the same period last year.

## What's on the page

| Area | Visuals |
|---|---|
| **KPI strip** | Sales YTD / QTD / MTD · profit, units, cost · sales margin % |
| **Trends** | Ribbon charts: category ranking by month, team ranking by quarter |
| **Breakdowns** | Sales by weekday · sales and profit/cost by category (donuts) · category × month matrix |
| **Leaderboards** | Product table with images, profit and profit % · salesperson table with photos and team |
| **Controls** | Year selector · month/quarter granularity switch |

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
