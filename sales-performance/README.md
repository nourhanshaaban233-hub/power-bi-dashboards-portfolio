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

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
