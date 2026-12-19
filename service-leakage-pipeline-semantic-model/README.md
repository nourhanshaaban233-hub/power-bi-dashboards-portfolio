# 🩺 Service Leakage · Data Pipeline & Semantic Model

**Patients are ordered a lab test, scan or procedure, and never complete it. How much does that cost, where does it happen, and why?** This end-to-end solution tracks those *leaked* services across **8 hospital and on-site clinic business units**, from a daily automated pipeline to a Power BI semantic model that links every leaked service to billing.

![Status](https://img.shields.io/badge/Status-Design%20overview%20·%20code%20coming%20soon-C98A0B)
![Python](https://img.shields.io/badge/Python-daily%20job-3776AB?logo=python&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL%20Server-T--SQL-CC2927?logo=microsoftsqlserver&logoColor=white)
![Power BI](https://img.shields.io/badge/Power%20BI-composite%20model-F2C811?logo=powerbi&logoColor=black)
![TMDL](https://img.shields.io/badge/DAX-19%20measures%20as%20TMDL-0A7D70)

> **Work project, published as a case study.** The production code and data belong to the employer. A sanitised version with synthetic data will be added here; this page describes the architecture.

---

## At a glance

| | |
|---|---|
| **Business question** | Which ordered services are not completed, in which business unit, for what reason, and what revenue is lost (by doctor, payer and service)? |
| **Scope** | 8 hospital and on-site clinic business units |
| **Volume** | 230K+ rows loaded per month |
| **Cadence** | Daily, month-to-date refresh |
| **Consumers** | Operations and finance leaders in Power BI, plus an AI agent that reads the measure catalogue |

## End-to-end architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph SRC["① Source"]
        API[(Source system API<br/>ordered vs completed services)]
    end
    subgraph ETL["② Daily Python job"]
        PULL[Pull month-to-date<br/>with retries]
        GUARD{Row-volume<br/>safety guard}
        LOAD[Load in ONE transaction<br/>reason · business-unit ·<br/>episode keys]
        DQ[Data-quality checks]
        TEAMS[Run report<br/>posted to Teams]
        PULL --> GUARD -->|volume looks right| LOAD --> DQ --> TEAMS
        GUARD -->|unexpected volume| STOP[Stop the load]
    end
    subgraph DB["③ SQL Server"]
        FACT[(Service leakage fact)]
    end
    subgraph BI["④ Power BI composite model"]
        SM[Leakage ⟷ billing<br/>doctor · payer · service]
        MEAS[19 DAX measures<br/>generated as TMDL]
        SM --- MEAS
    end
    subgraph AI["⑤ AI layer"]
        KG[(NeoCortex<br/>knowledge graph<br/>measure catalogue)]
        AG[AI agent answers<br/>questions with<br/>governed measures]
        KG --> AG
    end
    API --> PULL
    LOAD --> FACT --> SM
    MEAS --> KG
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class API c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PULL,GUARD,LOAD,DQ,TEAMS,STOP c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class FACT c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class SM,MEAS c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class KG,AG c4
    style SRC fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style ETL fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style DB fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style BI fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style AI fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

## Design choices

| Choice | Why it matters |
|---|---|
| **Month-to-date pull every day** | Changes made in the source during the month are picked up on the next run |
| **Retries + row-volume safety guard** | A failed or abnormal API response doesn't flow into the reports |
| **Single-transaction load** | A run either loads completely or not at all, so reports never see a half-loaded table |
| **Reason, business-unit and episode keys** | Every leaked service can be explained (why), located (where) and linked to its episode |
| **Run report to Teams** | Owners see each run's row counts and data-quality results without opening anything |
| **Composite model linking to billing** | Leakage becomes money: lost revenue by doctor, payer and service |
| **Measures generated as TMDL** | All 19 measures are text: reviewable, version-controlled and consistent across reports |
| **Measures catalogued in a knowledge graph** | The AI agent uses the *same* governed definitions as the dashboards, so it doesn't invent its own maths |

## Daily run, step by step

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
sequenceDiagram
    autonumber
    participant SCH as Scheduler
    participant JOB as Python job
    participant API as Source API
    participant SQL as SQL Server
    participant T as Teams channel
    SCH->>JOB: Start (daily)
    JOB->>API: Request month-to-date services
    API-->>JOB: Rows (retry on failure)
    JOB->>JOB: Row-volume safety guard
    JOB->>SQL: One transaction: load rows with reason, BU and episode keys
    JOB->>SQL: Data-quality checks
    JOB->>T: Run report: rows, checks, status
```

## What will be published here

- [ ] Python pipeline (config from environment variables, synthetic source)
- [ ] SQL Server schema
- [ ] TMDL definition of the semantic model and the 19 measures
- [ ] Sample report pages with synthetic data
- [ ] Knowledge-graph export format for the measure catalogue

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
