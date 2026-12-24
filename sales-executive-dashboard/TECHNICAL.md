# 🛠️ Technical guide: Sales Executive Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/sales-executive-dashboard/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 51 measures · 1 date table · 3 field parameters · bookmarks · 1 page. Everything here is from the file you can download.

## 1. Model

A star schema. Diagram: [data model](README.md#data-model).

| Table | Rows | Role |
|---|---|---|
| `shipments` | 5,661 | Fact: date, product, sales person, sales, units |
| `products` | 22 | Category, price, cost |
| `people` | 25 | Sales person and team |
| `calendar` | 730 | Date table for 2022 and 2023, marked as date table |
| `_Measures` | – | Empty table that holds the measures |
| `Month-Quarter`, `Metrics`, `Period` | 2, 5, 3 | Field parameters |
| `Reload Time` | 1 | Time of the last refresh |

Three many-to-one relationships with a single filter direction. There are no automatic date tables, because the model has its own.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>1 Excel workbook<br/>path in a parameter"]
    S1["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Data types"]
    S2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>3 · Shape</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Table for the<br/>last refresh time"]
    S3["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>4 · Load</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Shipments, products<br/>and people"]
    S0 --> S1 --> S2 --> S3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S2 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S3 k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the workbook** | `Excel.Workbook` | File path from the parameter `DataSource1` | 3 tables | If the file moves, one value changes |
| 2 | **Data types** | `Table.TransformColumnTypes` | Raw columns | Dates, sales, units, price, cost | Time calculations need a real date |
| 3 | **Refresh time** | `DateTime.FixedLocalNow` | The time now | `Reload Time`, 1 row | The page shows how new the data is |

The date table for 2022 and 2023 is made with DAX.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Sales, units<br/>product cost"]
    I2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Input: calendar</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Marked date table"]
    A["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 1 · Base</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Sales, Units, Cost<br/>SUM, SUMX, RELATED"]
    P["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 2 · Profit</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Profit, Margin %<br/>DIVIDE"]
    T["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 3 · To date</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>YTD, QTD, MTD<br/>CALCULATE<br/>DATESYTD, DATESQTD, DATESMTD"]
    B["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 4 · Before</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>PYTD, PQTD, PMTD<br/>DATEADD"]
    R["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 5 · Growth</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Growth %<br/>IF, DIVIDE"]
    O["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Cards with the<br/>period before"]
    N["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Rank and colour</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>RANKX, ALLSELECTED<br/>MAXX, ALL"]
    O2["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Best person,<br/>best day"]
    I --> A --> P --> T --> B --> R --> O
    I2 --> T
    T --> R
    A --> N --> O2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,P k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class T,B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R,N k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Base** | `Sales`, `Units Sold` | `SUM` | `shipments` | Totals |
| **1 · Base** | `Cost` | `SUMX` `RELATED` | Units × cost of the product | Total cost |
| **2 · Profit** | `Profit`, `Sales Margin %` | `DIVIDE` | `Sales`, `Cost` | Profit and 32% margin |
| **3 · To date** | `Sales YTD`, `Sales QTD`, `Sales MTD` | `CALCULATE` `DATESYTD` `DATESQTD` `DATESMTD` | `Sales` + date table | Total from the start of the period |
| **4 · Before** | `Sales PYTD`, `Sales PQTD`, `Sales PMTD` | `CALCULATE` `DATEADD` | The measure of layer 3 | The same, one period earlier |
| **5 · Growth** | `Sales Growth %` | `IF` `DIVIDE` `BLANK` | Layer 3 and layer 4 | Growth %, or empty if there are no sales |
| **Rank** | `Rank1_Name`, `Rank2_Name`, `Rank3_Name` | `ADDCOLUMNS` `RANKX` `ALLSELECTED` `FILTER` | `Sales` for each person | Name of the best people |
| **Colour** | `Max Sales Weekly Color` | `MAXX` `ALL` `IF` | `Sales` for each day | Strong colour for the best day |

**One pattern, used again:** layers 3 to 5 are the same for sales, profit, cost and units. Each measure uses the one before it, so a rule is written once.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SUM` | Adds a column | Sales and units |
| `CALCULATE` | Changes the filter of a calculation | In 28 formulas: every period and comparison |
| `DATESYTD` `DATESQTD` `DATESMTD` | Dates from the start of the year, quarter or month | Year, quarter and month to date |
| `DATEADD` | Moves the dates back or forward | The period before |
| `DIVIDE` | Divides, with no error for zero | Growth % and margin % |
| `SUMX` `RELATED` | Calculates each row, then adds | Cost: units × cost of the product |
| `RANKX` | Gives a rank | Best sales person, second and third |
| `ALLSELECTED` | Keeps only the filters of the reader | The rank follows the chosen year |
| `MAXX` `ALL` | Highest value of all categories | Strong colour for the best column |
| `NAMEOF` | Points to a column or measure | The three field parameters |

## 4. Field parameters

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Month or Quarter"]
    B["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Name, field, order<br/>NAMEOF"]
    C0["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Output: ribbon chart</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>Sales per team"]
    X["&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b>Layer 2 · Name</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br/>M becomes Month<br/>IF, MAX<br/>Title of the chart"]
    A --> B
    B --> C0
    B --> X
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class X k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0 k4
```

| Parameter | Choices | Used in |
|---|---|---|
| `Month-Quarter` | Month, quarter | Axis of the ribbon chart *Sales per Team* |
| `Metrics` | Sales, units, profit, profit %, shipments | A ribbon chart by category that is hidden on the page |
| `Period` | Quarter, month, day | Ready, not on the page |

**The title follows the choice.** A calculated column changes `M` to `Month`, and a text measure writes the title. The diagram above shows it.

## 5. Bookmarks

| Bookmarks | Use |
|---|---|
| `Trend Analysis`, `Product Category`, `Product Details`, `Sales Person` (one group) | Show one layer of visuals and hide the others |
| `card`, `kpi info`, `Trend info`, `category info`, `slicer info`, `sales person info`… | Show a help picture over one part of the page |
| `Close info` | Hides the help. The ✕ button has the action **Bookmark > Close info** |

**Settings:** *Data* is off, so the year stays selected. *Selected visuals* is on, so a bookmark changes only its own parts.

## 6. How each component is made

| Component | How it is made |
|---|---|
| **Cards with the period before** | New card visual. The *reference label* shows the previous period and the growth %, and a rule colours it green or red. |
| **Month / quarter switch** | Button slicer on the field parameter, with **Single select**. |
| **Year switch** | Button slicer on `calendar[Year]`, with **Single select** and its own tooltip. |
| **Best day in a strong colour** | Column chart. The colour is the measure `Max Sales Weekly Color` (fx > Field value). |
| **Category by month table** | Matrix with `Category` and `Product` in the rows. The background goes from white to violet by `Sales`. |
| **Margin in the middle of a ring** | A card on top of a donut chart, in the same place. |
| **Last reload** | Text measure on the `Reload Time` table. |
| **What a click filters** | 13 edited interactions, so the KPI cards do not change by accident. |

**In the live demo:** the margin is a gauge, and the category table has a Product button. In the file you open a category with **+**.

## 7. Speed and quality

- Its own date table, and no automatic date tables.
- Measures build on each other, so a rule is written once.
- Field parameter in place of two copies of the same chart.
- **Next steps:** remove the empty columns `Column1` to `Column4` from `shipments`, and the hidden visuals that are not used.

## 8. Known limits

- The bookmarks were made on an earlier copy of the page. Their visual IDs do not match the page any more, so each one needs **Update** in the Bookmarks pane.
- `Cost PYTD` goes back one **quarter**, not one year. `QUARTER` must be `YEAR`.
- The hidden product and sales person tables still use old field names (pictures, boxes). They are not part of the page.
- `Total Cost` is a calculated column that repeats the measure `Cost`. It can be removed.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
