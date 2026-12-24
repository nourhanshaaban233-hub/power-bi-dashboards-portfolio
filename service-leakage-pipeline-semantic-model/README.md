# 🩺 Service Leakage: Tests Ordered but Never Done

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="A daily pipeline shows how many, where and why. Python loads the data every day into SQL Server, and Power BI shows it with 99 measures. 230K+ rows checked every month. 0.03% difference from billing.">
</picture>
</p>

A doctor orders a lab test or a scan, and the patient never completes it. This project shows how many, where and why, across 8 hospitals and clinics.

- **Problem:** Patients miss care, the hospital misses income, and nobody could see it by doctor or by payer.
- **What I did:** Built a daily job that loads 230,000+ rows a month into SQL Server, and a Power BI model with 99 measures that links them to billing.
- **Result:** One trusted view of every missed service. The totals match the billing system within 0.03% overall.

**[See the Python code](pipeline/README.md)** · **[Browse the 99 measures](measure-catalogue.md)** · **[Read the DAX code](semantic-model/leakage-measures.tmdl)** · [How it was checked](#validation)

*Python, SQL Server, Power BI, DAX*

> **Work project.** The logic and structure are real. Company names, addresses, people and data were removed. No patient data is included.

---

## At a glance

- **Business question:** Which ordered services are not completed, in which business unit, for what reason, and what does that mean by doctor, payer and service?
- **Scope:** 8 hospital and on-site clinic business units
- **Volume & cadence:** 230K+ rows a month, refreshed daily (month to date)
- **Model:** Leakage fact + reason, episode and BU dimensions, joined to the shared enterprise billing model
- **Measures:** 99 DAX measures in 10 display folders, each service and visit measure in 3 scopes
- **Validation:** Matched the source dashboard per BU; reconciled with billing to a 0.03% overall gap (±1% per BU and visit type, one small group at −2.3%)

## End-to-end architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph SRC["① Source"]
        API[(Leakage tracking API<br/>ordered services per visit)]
    end
    subgraph ETL["② Daily Python job"]
        PULL[Pull month to date<br/>with retries]
        GUARD{Row-volume<br/>safety guard}
        LOAD[One-transaction load<br/>reason · BU · episode keys]
        DQ[Data-quality checks]
        TEAMS[Run report → Teams]
        PULL --> GUARD -->|ok| LOAD --> DQ --> TEAMS
        GUARD -->|unexpected volume| STOP[Stop the load]
    end
    subgraph DB["③ SQL Server"]
        FACT[(leakage_service)]
        RSN[(leakage_reason)]
        MAP[(bu_prefix_map)]
        LOG[(run_log)]
    end
    subgraph BI["④ Power BI composite model"]
        LM[Leakage tables]
        SH[Shared billing model<br/>doctor · payer · service · dates]
        MEAS[99 measures<br/>as TMDL]
        LM --- MEAS --- SH
    end
    subgraph AI["⑤ AI layer"]
        KG[(Knowledge graph<br/>measure catalogue)] --> AG[AI agent]
    end
    API --> PULL
    LOAD --> FACT & RSN & MAP
    DQ -.run status.-> LOG
    FACT & RSN & MAP --> LM
    MEAS --> KG
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class API c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class PULL,GUARD,LOAD,DQ,TEAMS,STOP c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class FACT,RSN,MAP,LOG c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class LM,SH,MEAS c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class KG,AG c4
    style SRC fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style ETL fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style DB fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style BI fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style AI fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

## The data model

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
erDiagram
    DimServiceEpisodes ||--o{ FactServiceLeakage : "episode_key"
    DimServiceEpisodes ||--o{ FactBilling : "Episode_Key"
    DimLeakageReason ||--o{ FactServiceLeakage : "reason_key"
    DimBuPrefixMap ||--o{ FactServiceLeakage : "business_unit"
    DimDateServiceDate ||--o{ FactBilling : "DateKey"
    FactServiceLeakage {
        string business_unit
        string visit_id
        date visit_date
        date service_date
        string status "Completed / Leaked / Ordered / Duplicated"
        string classification "OPD / Ambulatory"
        int reason_key
        string episode_key
        bool is_primary "counts once for the group"
    }
    DimLeakageReason {
        int reason_key "-1 = Not specified"
        string reason_name "cleaned"
        string reason_group "set by the business"
    }
    FactBilling {
        string Episode_Key
        string DoctorKey "to doctor dim"
        string AccountKey "to payer and contract dims"
        string ServiceKey "to service dim"
    }
```

| Table | Type | Source |
|---|---|---|
| `FactServiceLeakage` | Fact: one row per ordered service | SQL |
| `DimLeakageReason` | Reasons, cleaned (`"Service Done (Visit 123…)"` → `"Service Done"`) | SQL |
| `DimServiceEpisodes` | Bridge: one row per episode key | Power Query, distinct keys |
| `DimBuPrefixMap` | Location → BU and episode-key prefix | SQL |
| `'Fact Billing'` + doctor, account, service dims · `'Dim Date - Service Date'` | Shared enterprise model | Live connection (composite) |

All relationships are one-to-many and single-direction. There is **no** relationship between the two facts, and **no** relationship between the shared date table and the leakage fact. The measures carry those filters across, as shown next.

## Key technique: carrying billing filters to leakage

Doctor, payer and service live only in the billing model. When a user picks one, every measure keeps only the leakage lines of the **episodes billed under that selection, on the dates chosen in the leakage date slicer**:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    U([User selects a doctor,<br/>payer or service]) --> FB['Fact Billing'<br/>is cross-filtered]
    FB --> EP[VALUES Episode_Key<br/>billed episodes]
    DS[Leakage date slicer<br/>service_date] -->|TREATAS onto<br/>billing dates| EP
    EP -->|TREATAS onto<br/>leakage episode_key| LL[Leakage lines of<br/>those episodes]
    LL --> M[Measure result]
    NO([No billing filter]) -->|plain count| M
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class U c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class FB c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class EP c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class DS c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class LL c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class M c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class NO c6
```

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: billing filter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Doctor, payer&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;or service&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: date slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Service date&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Test</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Is billing filtered?&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ISCROSSFILTERED&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Dates</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Billing visits of&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;these dates&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;TREATAS, VALUES&nbsp;&nbsp;&nbsp;"]
    E["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Visits</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Send the visit keys&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;to leakage&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATETABLE, TREATAS&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Layer 4 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Leaked lines&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Leaked Services&nbsp;&nbsp;&nbsp;"]
    N["&nbsp;&nbsp;&nbsp;<b>No billing filter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;All leaked lines&nbsp;&nbsp;&nbsp;"]
    I --> A
    A -->|yes| D --> E --> M --> O
    I2 --> D
    A -->|no| N --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D,E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M,N k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

The code is in [leakage-measures.tmdl](semantic-model/leakage-measures.tmdl).

| Part | Why |
|---|---|
| `ISCROSSFILTERED ( 'Fact Billing' )` | Any doctor, payer, service or episode filter switches the logic on, with no list of dimensions to maintain |
| Inner `TREATAS` on dates | Limits billing to the leakage slicer's dates, so each doctor's episode list stays small and doctor tables load fast |
| Outer `TREATAS` on `episode_key` | Moves the filter to leakage **without** a fact-to-fact relationship |
| Fallback `[_Leaked Lines]` | With no billing filter, totals match the source dashboard exactly |

A visit billed by a clinic doctor and a lab doctor counts under **both**, so doctor rows can add up to more than the total, while the Total row stays correct. Lines with no episode key (walk-in lab) never appear under a doctor, by design.

## Business rules encoded in the measures

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart TB
    L[Service line] --> S{status}
    S -->|Completed + reason ≠ Service Done| C[✅ Completed<br/>in Total]
    S -->|Completed + reason = Service Done| SD[↪ Service Done<br/>own card · not in Total<br/>counted where it was done]
    S -->|Leaked| LK[❌ Leaked<br/>in Total]
    S -->|Ordered| OR[⏳ Ordered<br/>in Total]
    S -->|Duplicated| DU[⧉ Duplicated<br/>own card · not in Total]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class L c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class C c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class SD c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class LK c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class OR c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class DU c6
```

- **Total services = Completed + Leaked + Ordered**: the denominator of every service %, so the three always add to 100%.
- **A visit is one `visit_id` inside one business unit** (IDs are only unique per BU), classed from its lines: all completed, all leaked, all ordered, or **partial**.
- **Three scopes** for every service and visit measure: **All**, **Excl. Ambulatory** (doctor-ordered OPD lines) and **Ambulatory Only** (walk-in lab and imaging). A check card enforces `All − Excl − Ambulatory = 0`.
- **Group total:** a line shared by several BUs appears in each BU's export. Per BU every copy counts (as in the source dashboard); for one group figure, `is_primary` counts each line once.

## Measure catalogue (99)

| Folder | # | Examples |
|---|---|---|
| 0 Helpers *(hidden)* | 11 | `_Leaked Lines`, `_Total Visits Raw`, `_Leaked Visits Raw` |
| 1 Services | 9 × 3 scopes | `Leaked Services`, `Total Services`, `Leaked Services %` |
| 2 Visits | 9 × 3 scopes | `Total Leakage Visits`, `Partial Visits`, `Leaked Visits %` |
| 3 Breakdowns | 9 | `Total (Count By)`, `Leaked (Count By)`, `Leaked Share of Reasons %` |
| 4 Billing | 2 | `No of Services (Leakage Episodes)` |
| 5 Group Total | 3 | `Leaked Services % (Group)` |
| 6 Trend | 3 | `Leaked Services % Change (pts)`, `Leaked Services 7-Day Avg` |
| 7 Visit Timing | 3 | `Services per Visit`, `Avg Days Visit to Service` |
| 8 Ranking & Data Quality | 6 | `Leaked % Rank (BU)`, `Reason Coverage %`, `Unlinked Lines`, `Last Successful Load` |
| 9 Reconciliation | 8 | `Billed Lab Rad Lines (Leakage Episodes)`, `Reconciliation Gap %` |

A **Count by** switch (a small calculated table) lets every breakdown flip between counting *visits* and *visit services*, as the source dashboard does. → **[Full catalogue](measure-catalogue.md)**

## Validation

**1 · Against the source dashboard.** For each BU: same dates, no classification filter, compare the *All* measures in service mode and visit mode, then OPD vs *Excl. Ambulatory* and Ambulatory vs *Ambulatory Only*. A companion SQL script produces the same numbers from the database.

**2 · Against billing (like for like).** Billing holds more lines than leakage tracking for the same episodes, because it also contains the consultation and in-clinic items (counted by quantity). After removing those, the systems agree:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    B[Billed services<br/>in leakage episodes] -->|− consultations<br/>one per OPD visit| B1[Billed services<br/>without consultations]
    B1 -->|− in-clinic items<br/>procedures · meds ·<br/>consumables| LR[Billed lab &<br/>imaging lines]
    LR -.compare.- CL[Completed services<br/>with an episode key]
    CL --> G{Gap}
    G --> OK[Overall gap 0.03% ✅<br/>±1% per BU × visit type,<br/>one small group at −2.3%]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class B c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B1 c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class LR c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class compare c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class CL c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class G c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class OK c6
```

## Lessons learned

| Problem | Fix |
|---|---|
| A new measure named `Total Visits` clashed with an existing measure in the shared model. Measure names are unique across a composite model, so references silently resolved to the *other* measure (blank values, negative partial visits, % above 100) | Renamed to `Total Leakage Visits`; check new names against the shared model first |
| A date slicer on the shared date table filters billing and switches the doctor logic on everywhere | Leakage pages use only the slicer on `FactServiceLeakage[service_date]` |
| Visit IDs repeat across BUs | Every visit measure summarises by `business_unit` + `visit_id` |
| Raw reasons embed visit numbers | Cleaned reason dimension; reports use `reason_name`, never the raw column |

## Formats

| Measures | Format |
|---|---|
| Counts | `#,0` |
| Percentages | `0.0%` |
| Change (pts), days, averages | `0.0` |

---

[← Back to the Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
