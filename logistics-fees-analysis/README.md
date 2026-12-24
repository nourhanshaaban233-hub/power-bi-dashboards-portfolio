# 🚚 Financial Analysis · Logistics Fees Reconciliation

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html"><img src="page-main-report.png" width="480" alt="Fees from two systems with match flags, a match rate gauge and amounts by category"></a>
</p>

**Do the ERP and the cloud system agree on what was charged, and for which truck?** This report merges both sources into one transaction table and **flags every amount or truck mismatch**, so finance can reconcile in minutes instead of comparing spreadsheets line by line.

*Power BI, Power Query · Compares amounts between sources*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [Download the .pbix](Financial%20Analysis%20Dashboard.pbix) (12 MB)

The demo uses made-up codes and amounts, in a newer design. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** Which fees differ between the ERP and the cloud system, by how much, and on which trucks?
- **Audience:** Finance and operations controllers
- **Data:** Two source systems (ERP and cloud) with fee transactions per truck
- **Highlights:** Power Query append into `UnifiedTransactions` · difference-flag columns for amount and truck · 7 slicers for fast drill-down

## Architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    ERP[(ERP<br/>fee transactions)] --> PQ[Power Query<br/>clean · align columns ·<br/>append]
    CL[(Cloud system<br/>fee transactions)] --> PQ
    PQ --> U[UnifiedTransactions<br/>Type = ERP / Cloud]
    U --> F1[AmountDiffFlag<br/>same fee, different amount]
    U --> F2[TruckDiffFlag<br/>same fee, different truck]
    F1 & F2 --> R[Main report<br/>matrix + bar charts +<br/>slicers on every flag]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class ERP c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PQ c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class CL c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class U c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class F1 c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class F2 c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class R c6
```

## What's on the report

| Area | Content |
|---|---|
| **Reconciliation matrix** | Fee name × IST code, actual amount per source (Type) and both difference flags side by side |
| **Charts** | Actual amount by category and source · by fee type and source |
| **Slicers** | Category · Type (source) · amount-difference flag · truck-difference flag · truck code · fee type · IST code |

## How it is used

1. Filter **AmountDiffFlag = mismatch** to see every fee whose amount differs between the two systems.
2. Switch to **TruckDiffFlag** to catch fees booked against the wrong truck.
3. Drill to one truck code or fee type, and export the list for correction.

## 🛠️ How it is built

| Part | How |
|---|---|
| **Model** | ERP and Cloud appended into one table |
| **Power Query** | About 40 cleaning steps and an unpivot for the cloud file |
| **DAX** | Calculated columns that compare the two systems and write a flag |
| **Filters** | 7 slicers, two of them on the flags |
| **Speed** | Why the flags are slow, and a faster way |
| **Bookmarks, field parameters** | None |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: every measure and query.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
