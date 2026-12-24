# 🛠️ Technical guide: Employee Attrition Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/employee-attrition/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 1 flat table · 3 measures · 1 field parameter · 1 page. Everything here is from the file you can download.

## 1. Model

| Table | Rows | Role |
|---|---|---|
| `HRData` | 13,230 | One flat table: 1,470 people × 9 rows |
| `Parameter` | 2 | Field parameter: department or marital status |

There are no relationships. The table is long because the scores were turned from columns into rows. The next part explains it.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 Excel table&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1,470 people&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Data types&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;4 columns out&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Unpivot scores</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;3 columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;become rows&nbsp;&nbsp;&nbsp;"]
    S3["&nbsp;&nbsp;&nbsp;<b>4 · Unpivot satisfaction</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;3 columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;become rows&nbsp;&nbsp;&nbsp;"]
    S4["&nbsp;&nbsp;&nbsp;<b>5 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;13,230 rows&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;9 for each person&nbsp;&nbsp;&nbsp;"]
    S0 --> S1 --> S2 --> S3 --> S4
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S2,S3 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S4 k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the table** | `Excel.Workbook` | 1 file | 1,470 rows | One row for each person |
| 2 | **Data types** | `Table.TransformColumnTypes` | Raw columns | Text and numbers | Averages need numbers |
| 3 | **Columns out** | `Table.RemoveColumns` | 4 unused columns | Smaller table | Less memory |
| 4 | **Unpivot the scores** | `Table.UnpivotOtherColumns` | 3 score columns | Score name, score | One chart shows all the scores |
| 5 | **Unpivot the satisfaction** | `Table.UnpivotOtherColumns` | 3 satisfaction columns | Type, rank: 13,230 rows | A new score needs no new chart |
| 6 | **Rename** | `Table.RenameColumns` | Attribute, Value | Clear names | The charts use these names |

**What unpivot does, for one person:**

| Before: 1 row | | | → | After: 3 rows | |
|---|---|---|---|---|---|
| **Involvement** | **Balance** | **Rating** | | **Category** | **Score** |
| 3 | 2 | 4 | | Involvement | 3 |
| | | | | Balance | 2 |
| | | | | Rating | 4 |

It is done two times, so each person has 3 × 3 = **9 rows**. The DAX part shows how to count each person only once.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: HRData</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;13,230 rows&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;9 for each person&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;All people&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DISTINCTCOUNT&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Filter</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Current, former&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE&nbsp;&nbsp;&nbsp;"]
    R["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Rate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Turnover ratio&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;former / all&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards, donut&nbsp;&nbsp;&nbsp;"]
    I --> A --> B --> R --> O
    A --> R
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | All people | `DISTINCTCOUNT` | `Employee Number` | 1,470 |
| **2 · Filter** | Current people | `CALCULATE` `DISTINCTCOUNT` | People + `Attrition` = No | 1,233 |
| **2 · Filter** | Former people | `CALCULATE` `DISTINCTCOUNT` | People + `Attrition` = Yes | 237 |
| **3 · Rate** | `TurnOverRatio` | – | Former / all people | 16.1% |

**Why `DISTINCTCOUNT`?** Each person has 9 rows after the unpivot, so a normal count would be 9 times too high. An average is still right, because every person has the same number of rows.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `DISTINCTCOUNT` | Counts each value once | People, because each one has 9 rows |
| `CALCULATE` | Changes the filter of a calculation | Current people and people who left |
| `NAMEOF` | Points to a column or measure | The field parameter |

## 4. Field parameter

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Department&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Marital status&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, field, order&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    C0["&nbsp;&nbsp;&nbsp;<b>Output: donut</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Turnover ratio&nbsp;&nbsp;&nbsp;"]
    C1["&nbsp;&nbsp;&nbsp;<b>Output: bars</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Satisfaction rank&nbsp;&nbsp;&nbsp;"]
    A --> B
    B --> C0
    B --> C1
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0,C1 k4
```

| Visual | Where the parameter is |
|---|---|
| Donut with the turnover ratio | Category |
| Bars with the satisfaction rank | Legend |

The button slicer on `Parameter` has two buttons. One click changes both charts, so one page does the work of two.

## 5. How each component is made

| Component | How it is made |
|---|---|
| **Cards** | New card visual, with *reference labels* for current and former people. |
| **Department / marital status switch** | Button slicer on the field parameter. |
| **Age and gender** | 100% stacked column chart: `CF_age band` on the axis, `Gender` in the legend. |
| **Satisfaction and scores** | Clustered bar charts on the unpivoted columns. |
| **One chart that does not react** | One edited interaction. |

**Not used in this file:** bookmarks, drill-through, a date table (the data has no dates).

**In the live demo:** the age chart shows the turnover ratio for each group, and the scores are averages.

## 6. Speed and quality

- The file is small, so it is fast.
- **Next step: a better model.** Keep `Employee` with 1,470 rows, and put the scores in two tables, `Score` and `Satisfaction`, with relationships. Then `COUNTROWS` is enough, and nobody can count a person 9 times.

## 7. Known limits

- *Employee score* is a **sum** in the file. Because of the 9 rows, it is three times the real sum. The average is right.
- `/` in `TurnOverRatio` can give an error for an empty group. `DIVIDE` is safer.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
