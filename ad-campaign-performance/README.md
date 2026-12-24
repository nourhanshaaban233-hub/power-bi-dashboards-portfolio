# 📣 Ad Campaign Performance

<p align="center">
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html"><img src="page-dashboard.png" width="480" alt="Ads dashboard with impressions, rates and budget, by weekday, age, gender and hour"></a>
</p>

**Which platforms, ad types and audiences turn impressions into engagement and purchases?** A one-page marketing dashboard built on a 4-table event model, using field parameters so the viewer picks the metric and the breakdown.

*Power BI, DAX, field parameters · 1 page, 22 visuals*

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [Download the .pbix](Ad%20Campaign%20Performance.pbix) (13 MB)

The demo shows the same sample data in a newer design, so it looks different from the file. The file opens in Power BI Desktop (free).

---

## At a glance

- **Business question:** Where should the next marketing dollar go: which platform, ad type, audience and time of day?
- **Audience:** Marketing managers, campaign owners
- **Data:** Public ad-campaign dataset: campaigns, ads, ad events (impressions, clicks, engagements, purchases), users
- **Highlights:** **3 field parameters** (change the metric of 8 visuals) · funnel rates as DAX measures · new card and slicer visuals

## More pages

<p>
<a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html"><img src="page-audience.png" width="270" alt="Audience and Reach page"></a>
</p>

## Data model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
erDiagram
    campaigns ||--o{ ads : contains
    ads ||--o{ ad_events : generates
    users ||--o{ ad_events : "seen by"
    campaigns {
        string name
        decimal total_budget
    }
    ads {
        string ad_platform
        string ad_type
        string target_gender
        string target_age_group
        string target_interests
    }
    ad_events {
        datetime timestamp
        string event_type
        string day_of_week
        int hour_of_day
    }
    users {
        string country
    }
```

## The funnel the measures follow

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I[👁️ Impressions] -->|CTR Rate| C[🖱️ Clicks]
    I -->|Engagement Rate| E[💬 Engagements<br/>clicks · comments · shares]
    C -->|Conversion Rate| P[🛒 Purchases]
    B[💰 Total Budget] --> AB[Avg. Budget<br/>per Campaign]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class C c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class E c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class P c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class AB c5
```

| Measure | Meaning |
|---|---|
| `Impressions`, `Clicks`, `Engagements`, `Comments`, `Shares`, `Purchases` | Event counts from `ad_events` |
| `CTR Rate` | Clicks ÷ impressions |
| `Engagement Rate` | Engagements ÷ impressions |
| `Conversion Rate`, `Purchase Rate` | Purchases relative to clicks / impressions |
| `Total Budget`, `Avg. Budget per Campaign` | Spend context for every rate |

## What's on the page

- **KPI cards:** impressions, budget, engagement rate, comments.
- **Audience:** comments by gender (donut) and by age group (bars).
- **Timing:** impressions by weekday × ad type.
- **Slicers:** platform, campaign, target interests, date.
- **Field parameters:** the viewer chooses which metric the main visuals show, so one page answers many questions.

## 🛠️ How it is built

| Part | How |
|---|---|
| **Model** | Snowflake: 400,000 events, ads, campaigns, users |
| **Power Query** | Split date and time, remove empty rows |
| **DAX** | 13 measures for counts and rates |
| **Field parameters** | 3. They change the measure of 8 visuals |
| **Speed** | Which columns are biggest, and what to remove |
| **Bookmarks** | None |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. **[Model code as TMDL files](model)**: every measure and query.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
