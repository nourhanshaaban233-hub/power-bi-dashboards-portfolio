# 🛠️ Technical guide: Sales Performance Report

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-performance/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 4 tables · 3 calculated columns · 4 pages. Everything here is from the file you can download.

## 1. Model

A star schema with one fact table. Diagram: [data model](README.md#data-model).

| Table | Rows | Role |
|---|---|---|
| `Sales` | 4,819 | Fact: date, product, customer, sales person, units |
| `Products` | 24 | Name, category, price, cost |
| `Customers` | 13 | Company, industry, country, region |
| `Representatives` | 8 | Sales people |

Three many-to-one relationships, from `Sales` to each dimension, with a single filter direction.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 Excel workbook&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;4 sheets&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Headers&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Data types&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Sales&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and 3 dimensions&nbsp;&nbsp;&nbsp;"]
    S0 --> S1 --> S2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S2 k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the workbook** | `Excel.Workbook` | 1 file, 4 sheets | 4 raw tables | One query for each table |
| 2 | **Headers** | `Table.PromoteHeaders` | First row | Column names | Clear names |
| 3 | **Data types** | `Table.TransformColumnTypes` | Raw columns | IDs and units as whole numbers | Number keys are small and fast |

The source was already clean, so no rows are removed. **Next step:** set the date column to the type *Date*.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Units sold&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;price, cost&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Read</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Revenue, Cost&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;RELATED × units&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Subtract</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Gross Profit&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;revenue - cost&nbsp;&nbsp;&nbsp;"]
    S3["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Add up</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Total for each bar&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUM&nbsp;&nbsp;&nbsp;"]
    S4["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards, trend&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and rankings&nbsp;&nbsp;&nbsp;"]
    S0 --> S1 --> S2 --> S3 --> S4
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S2 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class S3 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S4 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Read** | `Revenue` | `RELATED` | Price of the product × units | Money for each sale |
| **1 · Read** | `Cost` | `RELATED` | Cost of the product × units | Cost for each sale |
| **2 · Subtract** | `Gross Profit` | – | `Revenue` - `Cost` | Profit for each sale |
| **3 · Add up** | Automatic sum in the chart | `SUM` | One of the three columns | $23.3M revenue, $6.5M profit |

The file has no measures: these are three calculated columns.

**Next step, the same with measures:** `SUMX` and `RELATED` give the totals with nothing stored in the model, and `DIVIDE` gives the margin (28%).

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `RELATED` | Reads a value from the linked table | Price and cost of the product |
| `SUM` | Adds a column | The charts use it automatically: revenue, cost, profit |
| `SUMX` | Calculates each row, then adds | The version with measures |
| `DIVIDE` | Divides, with no error for zero | Gross margin |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Page menu** | Page navigator on each page, in the same place. |
| **Revenue, cost and profit** | Combo chart: columns for `Revenue` and `Cost`, line for `Gross Profit`, and the date hierarchy (Year, Quarter, Month) on the axis. |
| **Region and category** | Two donut charts. A click filters the rest of the page. |
| **Ranking of products, companies and people** | Bar charts sorted by revenue, highest first. |
| **Same layout on each page** | One page was built first and then copied: mix, trend, ranking. |

**Not used in this file:** slicers, bookmarks, field parameters, drill-through.

**In the live demo:** the filter panel and the table by industry and month are new. The panel is explained in [filter icon and filter panel](../COMPONENTS.md#1-filter-icon-and-filter-panel). The table is a matrix with a background gradient.

## 5. Speed and quality

- Small star schema with number keys: every page opens fast.
- **Next steps:** use the measures above, add one date table and turn off *Auto date/time*. Then month-on-month growth is easy to add.

## 6. Known limits

- The type of `Sales[Time]` is *Any* in Power Query. Set it to *Date*, so a wrong value gives an error early.
- The data covers eight months, so there is no comparison with the year before.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
