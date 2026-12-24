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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    E1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>ERP</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Excel sheet<br/>1 row for each fee"]
    E2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Clean</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Headers and types<br/>Empty truck: Other<br/>2 columns out"]
    E3["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Label</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Type = ERP"]
    C1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Cloud</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Excel table<br/>1 column for each fee"]
    C2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Clean</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Unused columns out<br/>Empty amount: 0<br/>Empty text: unidentified"]
    C3["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Unpivot and label</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Fee columns to rows<br/>Category and fee type<br/>Type = Cloud"]
    U["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Append</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>One table under<br/>the other"]
    F["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Load</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>116,615 rows<br/>ready to compare"]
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

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get both files** | `Excel.Workbook` | ERP file, Cloud file | 2 raw tables | Each system has its own shape |
| 2 | **Columns out** | `Table.RemoveColumns` | Unused columns | Smaller tables | Easier to read |
| 3 | **Same names** | `Table.RenameColumns` | Two names for the job code | One name in both | The tables can be put together |
| 4 | **Fill the empty cells** | `Table.ReplaceValue` | Empty amounts and texts | 0, "unidentified", "Other" | Nothing is lost in a filter |
| 5 | **Unpivot the Cloud fees** | `Table.Unpivot` | 1 column for each fee | `FeesName`, `ActualAmount` | Cloud has the same shape as ERP |
| 6 | **Labels** | `Table.AddColumn` `List.Contains` | Fee name | System, category, revenue or expense | The charts compare the two systems |
| 7 | **Append** | `Table.Combine` | ERP + Cloud | `UnifiedTransactions`, 116,615 rows | A fee in only one system still has a row |

## 3. DAX: find the gaps

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Input: 1 row</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Job, fee, truck<br/>amount, system"]
    K1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 1 · Key</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>One truck column<br/>IF"]
    E["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 2 · Look up</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Amount in ERP<br/>CALCULATE, MAX, FILTER"]
    C1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 2 · Look up</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Amount in Cloud<br/>CALCULATE, MAX, FILTER"]
    W["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 3 · Compare</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Same, different<br/>or missing?<br/>SWITCH, ISBLANK"]
    Y["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 4 · Fill</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Fee type, branch, date<br/>from the ERP row<br/>COUNTROWS, SWITCH"]
    O["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Output: flag</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Match, Mismatch<br/>Missing in ERP<br/>Missing in Cloud"]
    O2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Slicers<br/>and charts"]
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Amount flag"]
    S1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Lines with Match<br/>CALCULATE, COUNTROWS"]
    S2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 2 · Rate</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Match / all lines<br/>DIVIDE"]
    S3["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>Gauge"]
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
