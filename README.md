# 📊 Power BI Portfolio

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.svg">
  <img src="assets/overview-light.svg" width="480" alt="Sixteen Power BI reports for work, sales, people and marketing. Five dashboards in one picture: projects, sales, ads, HR and leadership reports. 16 live dashboards in the browser. 16 technical guides.">
</picture>
</p>

Power BI dashboards for work, sales, people and marketing questions. You can click all sixteen in the browser, and read how each one is made.

- **Problem:** Leaders need to see what is late, what it costs and who owns it, without searching through files.
- **What I did:** Built the data models, the calculations and the pages. Sixteen reports have a live demo with a guided tour. The private work dashboards use made-up data.
- **Result:** 16 live demos, 16 technical guides, and one full data pipeline with 99 measures.

**[▶ Try the live dashboards](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/)** · **[See the data pipeline project](service-leakage-pipeline-semantic-model)**

🧩 **[How each component is made](COMPONENTS.md)**: filter icon, tabs, pop-ups, field parameters, data cleaning and common DAX functions, step by step. Each report also has its own technical guide.

*Power BI, DAX, Power Query, SQL Server, Python*

---

## Work dashboards

Built for a multi-entity healthcare group on SharePoint, Teams and Dataverse data. **Files are not published** because they contain company data. These summaries describe the design only.

📖 **[Full case studies →](enterprise-case-studies/README.md)** Each linked dashboard has its own page with the data architecture, every page explained, key measures and an **interactive HTML prototype** with made-up data.

| Dashboard | Scale | Purpose | Data sources & model |
|---|---|---|---|
| **[Leadership Practice Compliance](enterprise-case-studies/leadership-practice-compliance/README.md)** | 8 pages · 112 visuals | Committee governance: agenda, meeting schedule, attendance, reports and meeting tasks; executive and core reporting compliance; review-submission compliance | Dataverse committee tables + SharePoint report-submission and report-calendar lists; submission, review and meeting plans made with DAX |
| **[Projects Portfolio](enterprise-case-studies/projects-portfolio/README.md)** | 19 pages · 168 visuals | Strategic project portfolio: revenue vs non-revenue projects, expected revenue, entity and owner profiles, completion by business unit, milestones and monthly updates | Projects, sub-tasks, milestones, monthly updates, target assumptions, entity/department and KPI–objective mapping |
| **[Project Control Audit](enterprise-case-studies/project-control-audit/README.md)** | 1 page · 20 visuals | Monthly audit of all projects: project score, SPI, empty milestones, real against expected updates | Daily project log in SharePoint + project tables; score made with DAX |
| **[Report Submission Compliance](enterprise-case-studies/report-submission-compliance/README.md)** | 2 pages · 86 visuals | On-time, late and missing report files of each function, with a score out of 80 points for each file | Content plans and file lists of each function; due dates made with DAX |
| **[News and Engagement](enterprise-case-studies/news-engagement/README.md)** | 9 pages · 93 visuals | Planned vs published news per department, approval status, views and engagement rate | Workbooks, Dataverse, SharePoint news pages and search |
| **[Teams Activity](enterprise-case-studies/teams-activity/README.md)** | 3 pages · 24 visuals | User and channel activity across Microsoft Teams, with a metric selector | Microsoft 365 usage reports |
| **[SharePoint Structure](enterprise-case-studies/sharepoint-structure/README.md)** | 2 pages · 6 visuals | Inventory of all sites, libraries and folders, down to 6 levels | SharePoint REST, read by one Power Query scanner |
| **[Steering Management](enterprise-case-studies/steering-management/README.md)** | 4 pages · 58 visuals | Steering-committee topics, categories and sub-tasks consolidated across teams | SharePoint lists, consolidated in Power Query |
| **[Strategic Teams & SharePoint Checklist](enterprise-case-studies/teams-sharepoint-checklist/README.md)** | 5 pages · 28 visuals | How far each department's processes are documented in Teams and SharePoint | Process-per-department checklist |

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    SP[SharePoint lists<br/>& libraries] --> PQ[Power Query<br/>clean · merge · consolidate]
    DV[Dataverse tables] --> PQ
    M365[M365 usage reports] --> PQ
    PQ --> MOD[Star-schema model<br/>+ DAX measures]
    MOD --> R[Power BI Service<br/>scheduled refresh]
    R --> E[Executives & committees]
    R --> D[Department leads]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class SP,D c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PQ c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class DV c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M365 c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class MOD c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class R c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class E c6
```

## Sales, HR, marketing and finance reports

Each one has a live demo with a guided tour, a technical guide and its model code.

| Report | Demo | Pages | What it shows | Techniques |
|---|---|---|---|---|
| [**HR Analytics**](hr-analytics) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/hr-analytics/prototype.html) | Overview · Demographics · Performance Tracker · Attrition | Workforce size, hiring and attrition over time, demographics, satisfaction and self vs manager performance ratings | Star schema (`DimEmployee`, `DimDate`, rating and satisfaction dims), a measures table, attrition-rate and active-employee DAX, age bins, page navigator |
| [**Sales Performance**](sales-performance) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html) | Executive Summary · Product · Customer · Sales Team | Revenue, cost, gross profit and units sold by product category, customer industry, region and sales rep | 4-table star model (Sales, Customers, Products, Representatives), KPI cards, combo charts, page navigation |
| [**Sales Executive Dashboard**](sales-executive-dashboard) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html) | Dashboard | Sales, cost, profit and units with YTD, QTD, MTD and growth vs prior periods, best team, category and day | **DAX time intelligence** (YTD/QTD/MTD, PYTD, PMTD, growth %), dynamic Month/Quarter switch, conditional colour measures, bookmarks, last-refresh stamp |
| [**Ad Campaign Performance**](ad-campaign-performance) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html) | Campaign dashboard | Impressions, clicks, CTR, engagement, conversion and purchase rates by platform, ad type, audience and hour of day | 3 field parameters to change the metric, rate measures, new card and slicer visuals |
| [**Employee Attrition**](employee-attrition) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html) | Attrition | Current vs former employees, turnover ratio, satisfaction rank, income and age bands | Conditional age bands, field parameters, 100 % stacked columns |
| [**Financial Analysis: Logistics Fees**](logistics-fees-analysis) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html) | Main report | Actual fee amounts by category, fee name, fee type and truck, with **difference flags** that highlight amount or truck mismatches between sources | Unified transactions table from several sources, flag columns for reconciliation, 7 slicers for drill-down |
| [**Chocolate Sales (training)**](chocolate-sales-training) | [▶ Open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/chocolate-sales-training/prototype.html) | Summary · Report · Tooltip · Drill-through · Successful orders | Sales by country, product and month | Report-page tooltips, drill-through pages, metrics table, field parameters. Built as a teaching example for my Power BI course |

### The data pipeline project: [Service Leakage · Data Pipeline & Semantic Model](service-leakage-pipeline-semantic-model/README.md)
A daily Python → SQL Server pipeline across 8 business units (230K+ rows a month) feeding a Power BI composite model that links leaked services to billing: **99 DAX measures as TMDL**, a filter-bridging pattern between two facts with no relationship, and a billing reconciliation with a 0.03% overall gap. [Technical guide](service-leakage-pipeline-semantic-model/TECHNICAL.md) · [Python code](service-leakage-pipeline-semantic-model/pipeline/README.md) · [Measure catalogue](service-leakage-pipeline-semantic-model/measure-catalogue.md)

Click a report name for its walkthrough: the data model, every page and the main calculations. All datasets are public or sample data.

### Skills shown across the reports

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
mindmap
  root((Power BI))
    Modelling
      Star schema
      Measures table
      Calculated tables
    DAX
      Time intelligence YTD QTD MTD
      Prior-period growth %
      Rates and ratios
    Power Query
      Append multiple sources
      Reconciliation flags
    Interactivity
      Field parameters
      Drill-through
      Report-page tooltips
      Page navigator
    Design
      Executive one-pagers
      Pop-up pages
```

---

**Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221) · [More projects](https://github.com/nourhanshaaban233-hub)
