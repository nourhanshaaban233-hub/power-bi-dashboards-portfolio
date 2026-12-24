# 🍫 Sales Executive Dashboard · Time Intelligence

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html"><img src="page-dashboard.png" width="480" alt="Dashboard with sales by year, quarter and month, a team ranking and sales by day, category and product"></a>
</p>

**One screen that answers "how are we doing *right now* versus last period?"** YTD, QTD and MTD sales with growth against the prior period, product and salesperson leaderboards with photos, and a dynamic month/quarter switch.

*Power BI, DAX time intelligence · 1 page, 25 visuals*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html?tour)** · [Download the .pbix](Sales%20Executive%20Dashboard.pbix)

The demo has the same pages and the same sample data as the file. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** Are sales, profit and units on track this month, quarter and year, and who and what is driving it?
- **Audience:** Sales executives (one-page cockpit)
- **Data:** Sample chocolate-company data: shipments, products, salespeople, calendar
- **Highlights:** **YTD / QTD / MTD and PYTD / PMTD / PQTD measures** with growth % · month ↔ quarter toggle · product images and salesperson photos in tables · "last refreshed" stamp

## Data model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class Y,PM c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class Q c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M,MG c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class PY,C c4
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class PQ c6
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
