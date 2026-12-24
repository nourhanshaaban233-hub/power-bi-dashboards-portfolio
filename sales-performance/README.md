# 💼 Sales Performance Report

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html"><img src="page-executive-summary.png" width="480" alt="Sales report with revenue, cost, gross profit and units sold, by month, region and category"></a>
</p>

**Where does revenue come from, and who drives it?** A 4-page report that starts with an executive summary and then drills into products, customers and the sales team.

*Power BI, DAX, star schema · 4 pages, 24 visuals*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [Download the .pbix](Sales%20Performance%20Report.pbix)

The demo shows the same sample data in a newer design, so it looks different from the file. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** How are revenue, cost and gross profit trending, and which products, customers and reps matter most?
- **Audience:** Sales director, account managers
- **Data:** Sample B2B sales data: 4 tables
- **Highlights:** Executive summary with profit-vs-revenue combo chart · consistent page navigator · a drill-down date hierarchy on every trend

## More pages

<p>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html"><img src="page-product-analysis.png" width="270" alt="Product Analysis page"></a>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html"><img src="page-customer-analysis.png" width="270" alt="Customer Analysis page"></a>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html"><img src="page-sales-team-performance.png" width="270" alt="Sales Team page"></a>
</p>

## Data model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    E[🏁 Executive Summary<br/>revenue · cost · gross profit ·<br/>units · trend · region · category] --> P[📦 Product Analysis<br/>category mix & trend ·<br/>revenue by product]
    E --> C[🏢 Customer Analysis<br/>industry mix & trend ·<br/>top companies]
    E --> T[🧑‍💼 Sales Team<br/>revenue share and<br/>ranking by rep]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class E c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class P c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class C c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class T c3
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

## 🛠️ How it is built

| Part | How |
|---|---|
| **Model** | Star schema: sales, products, customers, representatives |
| **Power Query** | One workbook, one query for each sheet |
| **DAX** | 3 calculated columns with `RELATED`. The guide shows the same with measures |
| **Navigation** | Page navigator |
| **Bookmarks, field parameters** | None |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: every measure and query.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
