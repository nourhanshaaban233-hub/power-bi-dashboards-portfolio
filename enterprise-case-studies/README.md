# 🏥 Enterprise Power BI Dashboards · Case Studies

Production dashboards I designed and built for a multi-entity healthcare group, on **Dataverse, SharePoint and Microsoft 365** data. Files and data are confidential, so each case study explains the business question, the data architecture, every page and the key measures. Each one has an **interactive HTML prototype** with made-up data, so you can click through it like the real report.

| | Dashboard | Pages · visuals | Business question | Prototype |
|---|---|---|---|---|
| 📁 | **[Strategic Projects Portfolio](projects-portfolio/README.md)** | 19 · 168 | Is the strategic portfolio on track, and where is value or delivery at risk? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/projects-portfolio/prototype.html) |
| 🏛️ | **[Leadership Practice Compliance](leadership-practice-compliance/README.md)** | 8 · 112 | Are committees meeting, and are reports submitted and reviewed on time? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html) |
| 🧭 | **[Steering Management](steering-management/README.md)** | 4 · 58 | What is the steering committee working on, and what is at risk? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/steering-management/prototype.html) |
| ✅ | **[Teams & SharePoint Checklist](teams-sharepoint-checklist/README.md)** | 5 · 28 | How well do departments document and run their processes in Teams & SharePoint? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-sharepoint-checklist/prototype.html) |
| 💬 | **[Teams Activity](teams-activity/README.md)** | 3 · 24 | Who uses Teams, and which teams and channels are alive? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/teams-activity/prototype.html) |
| 🧮 | **[Project Control Audit](project-control-audit/README.md)** | 1 · 20 | Which projects are weak, and who sends no updates? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/project-control-audit/prototype.html) |
| 📬 | **[Report Submission Compliance](report-submission-compliance/README.md)** | 2 · 86 | Did every function send its reports on time, with the right name? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/report-submission-compliance/prototype.html) |
| 📰 | **[News and Engagement](news-engagement/README.md)** | 9 · 93 | Which planned news is missing, and what do people read? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/news-engagement/prototype.html) |
| 🗂️ | **[SharePoint Structure](sharepoint-structure/README.md)** | 2 · 6 | What is in every SharePoint site, and what should be cleaned? | [▶ open](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html) |

## The common architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    DV[(Dataverse<br/>apps)] --> PQ[Power Query<br/>clean · rename ·<br/>reshape]
    SP[(SharePoint<br/>lists & libraries)] --> PQ
    M365[(Microsoft 365<br/>usage reports)] --> PQ
    PQ --> MOD[Models with<br/>plan tables, measures &<br/>field parameters]
    MOD --> SVC[Power BI Service<br/>scheduled refresh]
    SVC --> EMB[Embedded in<br/>model-driven apps]
    SVC --> EX[Executives &<br/>committees]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class DV,EX c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PQ c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class SP c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M365 c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class MOD c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class SVC c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class EMB c6
```

## Techniques used across the dashboards

- **Drill-through profiles** and **report-page tooltips** for detail on demand
- **Plan tables made with DAX** to measure compliance against what *should* have happened
- **Field parameters** and **layered layouts** to reuse one page for many views
- **Narrative measures** that write the status in words for executives
- **Embedding** in model-driven apps, so users stay in one place

🧩 **[How each component is made](../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step. Each dashboard also has a technical guide with its model, queries and formulas.

---

[← Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
