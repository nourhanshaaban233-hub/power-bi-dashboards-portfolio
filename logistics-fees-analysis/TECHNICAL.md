# 🛠️ Technical guide: Logistics Fees Reconciliation

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/logistics-fees-analysis/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 2 sources in one table · 116,615 rows · calculated columns find the gaps. Everything here is from the file you can download.

## 1. Model

| Table | Rows | Role |
|---|---|---|
| `ERP` | 103,117 | Fees from the ERP, one row for each fee |
| `Cloud` | 13,498 | Fees from the cloud system, after the unpivot |
| `UnifiedTransactions` | 116,615 | Both together. The report uses this table |

There are no relationships. The two systems are **appended** (one under the other), and the column `Type` says where a row comes from.

**Why append and not merge?** With append, a fee that is in only one system still has a row, so it can be shown as missing. The charts can also compare the two systems with `Type` in the legend.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    E1["<b>ERP</b><br/>Excel sheet<br/>1 row for each fee"]
    E2["<b>Clean</b><br/>Headers and types<br/>Empty truck: Other<br/>2 columns out"]
    E3["<b>Label</b><br/>Type = ERP"]
    C1["<b>Cloud</b><br/>Excel table<br/>1 column for each fee"]
    C2["<b>Clean</b><br/>Unused columns out<br/>Empty amount: 0<br/>Empty text: unidentified"]
    C3["<b>Unpivot and label</b><br/>Fee columns to rows<br/>Category and fee type<br/>Type = Cloud"]
    U["<b>Append</b><br/>One table under<br/>the other"]
    F["<b>Load</b><br/>116,615 rows<br/>ready to compare"]
    E1 --> E2 --> E3 --> U
    C1 --> C2 --> C3 --> U
    U --> F
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class E1,C1 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class E2,C2 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E3,C3 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class U k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class F k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get both files** | ERP and Cloud, one query for each | Each system has its own shape and its own problems |
| 2 | **Remove columns** | 2 in ERP. In Cloud: approval, dates, container sizes and other unused columns | Smaller model, easier to read |
| 3 | **Same names** | The job code has the same column name in both | The tables can be joined under each other |
| 4 | **Fill the empty cells** | Amounts become 0. Texts become "unidentified" or "Other" | Nothing is lost in a filter or in a sum |
| 5 | **Correct a value** | One job code was written without its full number | It would not find its pair in ERP |
| 6 | **Unpivot the Cloud fees** | Each fee column becomes a row with a fee name and an amount | Now Cloud has the same shape as ERP |
| 7 | **Add labels** | System, category, and revenue or expense | The charts can compare the two systems |
| 8 | **Append** | Both tables under each other, by column name | A fee that is in only one system still has a row |
| 9 | **Check the errors** | A helper query lists the ERP cells with a wrong type | They can be corrected in the source |

## 3. DAX: find the gaps

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: 1 row</b><br/>Job, fee, truck<br/>amount, system"]
    K1["<b>Layer 1 · Key</b><br/>One truck column<br/>IF"]
    E["<b>Layer 2 · Look up</b><br/>Amount in ERP<br/>CALCULATE, MAX, FILTER"]
    C1["<b>Layer 2 · Look up</b><br/>Amount in Cloud<br/>CALCULATE, MAX, FILTER"]
    W["<b>Layer 3 · Compare</b><br/>Same, different<br/>or missing?<br/>SWITCH, ISBLANK"]
    Y["<b>Layer 4 · Fill</b><br/>Fee type, branch, date<br/>from the ERP row<br/>COUNTROWS, SWITCH"]
    O["<b>Output: flag</b><br/>Match, Mismatch<br/>Missing in ERP<br/>Missing in Cloud"]
    O2["<b>Output</b><br/>Slicers<br/>and charts"]
    I --> K1
    K1 --> E --> W
    K1 --> C1 --> W
    W --> O --> O2
    E --> Y --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class K1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E,C1 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W,Y k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Key** | `GetTruckName` | `IF` | Truck column of ERP or of Cloud | One truck name |
| **2 · Look up** | ERP amount, Cloud amount | `CALCULATE` `MAX` `FILTER` | Same job, fee and truck in the other system | Two amounts, or empty |
| **3 · Compare** | `AmountDiffFlagColumn`, `TruckDiffFlagColumn` | `SWITCH` `TRUE` `ISBLANK` | The two results of layer 2 | Match, Mismatch, Missing |
| **4 · Fill** | `FeesTypeResolved`, `BranchResolved`, `InvoiceDateResolved`… | `COUNTROWS` `CALCULATE` `MAX` `SWITCH` | The ERP row with the same key | The detail, or "Missing" |

**Why calculated columns here?** The flags are used in slicers, and a slicer needs a column, not a measure.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `CALCULATE` | Changes the filter of a calculation | Finds the amount in the other system |
| `FILTER` | Keeps some rows of a table | Same job, fee, truck and system |
| `MAX` | Highest value | Takes the one amount that was found |
| `ISBLANK` | Tests an empty value | The fee is missing in one system |
| `SWITCH` `TRUE` | Tests rules one after the other | Writes Missing, Mismatch or Match |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Fees, one under the other** | Matrix with job code, fee, truck, system, amount and flag in the rows. |
| **Find the gaps** | Dropdown slicers on the two flag columns. |
| **Find a job or a truck** | Slicers with **Search** on, because the lists are long. |
| **Compare the two systems** | Clustered bars with `Type` in the legend: two bars for each category. |

**Not used in this file:** bookmarks, measures, field parameters. The page *Tooltip* is empty and is not connected to a chart.

**In the live demo:** codes and amounts are made up. The match rate gauge and the count of lines by flag are new. In Power BI, the rate is a measure:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>Input</b><br/>Amount flag"]
    S1["<b>Layer 1 · Count</b><br/>Lines with Match<br/>CALCULATE, COUNTROWS"]
    S2["<b>Layer 2 · Rate</b><br/>Match / all lines<br/>DIVIDE"]
    S3["<b>Output</b><br/>Gauge"]
    S0 --> S1 --> S2 --> S3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class S2 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S3 k4
```

## 5. Speed and quality

| Finding | Next step |
|---|---|
| Each flag reads the whole table again for each row, so a refresh is slow | Make one key column in Power Query and use *Merge* with the other system |
| `ERP` and `Cloud` are loaded, and then again in the combined table | Turn off **Enable load** for both |
| 13 automatic date tables | Turn off *Auto date/time* |
| Invoice and payment numbers are the biggest text columns | Remove them if nobody reads them in the report |

## 6. Known limits

- In `TruckDiffFlagColumn` the first test is repeated, so *Missing in Cloud* never appears there. The amount flag is right.
- `MAX` takes one amount for each key. If a fee is booked two times, only the higher amount is compared.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
