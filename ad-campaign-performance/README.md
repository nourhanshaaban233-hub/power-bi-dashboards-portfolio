# 📣 Ad Campaign Performance

**Which platforms, ad types and audiences turn impressions into engagement and purchases?** A one-page marketing dashboard built on a 4-table event model, using field parameters so the viewer picks the metric and the breakdown.

![Power BI](https://img.shields.io/badge/Power%20BI-Dashboard-F2C811?logo=powerbi&logoColor=black)
![Field parameters](https://img.shields.io/badge/Field%20parameters-3-0A7D70)
![Visuals](https://img.shields.io/badge/Visuals-22-2C62A0)

📥 **[Download Ad Campaign Performance.pbix](Ad%20Campaign%20Performance.pbix)** (13 MB)

---

## At a glance

| | |
|---|---|
| **Business question** | Where should the next marketing dollar go: which platform, ad type, audience and time of day? |
| **Audience** | Marketing managers, campaign owners |
| **Data** | Public ad-campaign dataset: campaigns, ads, ad events (impressions, clicks, engagements, purchases), users |
| **Highlights** | **3 field parameters** (swap metric / dimension on the fly) · funnel rates as DAX measures · new card and slicer visuals |

## Data model

```mermaid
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
flowchart LR
    I[👁️ Impressions] -->|CTR Rate| C[🖱️ Clicks]
    I -->|Engagement Rate| E[💬 Engagements<br/>likes · comments · shares]
    C -->|Conversion Rate| P[🛒 Purchases]
    B[💰 Total Budget] --> AB[Avg. Budget<br/>per Campaign]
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
- **Field parameters:** the viewer chooses which metric and which dimension the main visuals show, so one page answers many questions.

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
