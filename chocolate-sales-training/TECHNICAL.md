# 🛠️ Technical guide: Chocolate Sales, teaching report

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/chocolate-sales-training/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/chocolate-sales-training/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · tooltip page · drill-through · field parameter · metric switch. Everything here is from the file you can download. It is a teaching report, so it shows one example of many features.

## 1. Model

| Table | Rows | Role |
|---|---|---|
| `Sales` | 4,998 | One row for each order |
| `Country Insights` | 6 | Calculated table: results for each country |
| `Parameter` | 2 | Field parameter: product or sales person |
| `Metrics table` | 2 | Disconnected table: revenue or orders |

There are no relationships: one flat table is enough for a first lesson.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 Excel sheet&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Headers&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Data types&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;4,998 orders&nbsp;&nbsp;&nbsp;"]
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
| 1 | **Get the sheet** | `Excel.Workbook` | 1 file, 1 sheet | 1 raw table | A simple start for students |
| 2 | **Headers** | `Table.PromoteHeaders` | First row | Column names | Clear names |
| 3 | **Data types** | `Table.TransformColumnTypes` | Raw columns | Date, amount, boxes, text | Sums and dates need the right type |

This is the right first exercise: three short steps, and the result is easy to see.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: Sales</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Amount, boxes&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;country, status&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Calculated column</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Box Size Category&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;IF&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Calculated table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Country Insights&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUMMARIZE&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ADDCOLUMNS, CALCULATE&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Measure</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Amount, orders, average&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUM, COUNTROWS, DIVIDE&nbsp;&nbsp;&nbsp;"]
    O1["&nbsp;&nbsp;&nbsp;<b>Output: 1 value</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;for each row&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output: 1 row</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;for each country&nbsp;&nbsp;&nbsp;"]
    O3["&nbsp;&nbsp;&nbsp;<b>Output: 1 number</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;for each filter&nbsp;&nbsp;&nbsp;"]
    I --> A --> O1
    I --> B --> O2
    I --> M --> O3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O1,O2,O3 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **Column** | `Box Size Category` | `IF` | `Boxes` | Small (up to 100), Medium (up to 500), Large |
| **Table** | `Country Insights` | `SUMMARIZE` `ADDCOLUMNS` `CALCULATE` | `Country`, `Amount` | 6 rows: revenue and orders |
| **Measure** | Total amount | `SUM` | `Amount` | 27.99M |
| **Measure** | Cancelled amount | `CALCULATE` `SUM` `ALL` | `Amount` + status Cancelled | 1.36M |
| **Measure** | `Avg Revenue/Order` | `DIVIDE` `COUNTROWS` | Amount, orders | Average order |

**The most important lesson:** a column and a table are calculated at refresh. A measure is calculated again for each filter, so only the measure follows the slicers.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SUM` | Adds a column | Total amount |
| `COUNTROWS` | Counts rows | Number of orders |
| `CALCULATE` | Changes the filter of a calculation | Amount of the cancelled orders |
| `ALL` | Removes the filters | Shows students what happens without filters |
| `DIVIDE` | Divides, with no error for zero | Average revenue for each order |
| `IF` | Chooses between two results | Small, medium and large boxes |
| `SELECTEDVALUE` `SWITCH` | Reads the choice and picks a result | Revenue or orders in one card |
| `SUMMARIZE` `ADDCOLUMNS` | Makes a small table and adds results | One row for each country |
| `NAMEOF` | Points to a column or measure | The field parameter |

## 4. Two ways to give the reader a choice

**Field parameter** – changes the *column* of the bar chart:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Product&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Sales person&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, field, order&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    C0["&nbsp;&nbsp;&nbsp;<b>Output: bar chart</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;New axis&nbsp;&nbsp;&nbsp;"]
    A --> B
    B --> C0
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0 k4
```

**Disconnected table + SWITCH** – changes the *measure* of the card:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Total Revenue&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Total Orders&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Read</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SELECTEDVALUE&nbsp;&nbsp;&nbsp;"]
    W["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Choose</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUM or COUNTROWS&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SWITCH&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;One card&nbsp;&nbsp;&nbsp;"]
    A --> B --> W --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

Both have a button slicer. [Which one to use?](../COMPONENTS.md#9-metric-switch-with-a-disconnected-table)

## 5. How each component is made

| Component | How it is made |
|---|---|
| **Pop-up on the country map** | Hidden page of 320 × 240 with *Allow use as tooltip*. The treemap has **Tooltips > Type: Report page**. |
| **Country page** | Hidden page with `Country` in the *Drill through* field. |
| **Button to the country page** | Button with **Action > Drill through**. It works after you select a country. |
| **Back button** | Button with **Action > Back**. |
| **Top 10 sales people** | *Top N* filter on the bar chart, in the filter pane. |
| **Page menu** | Page navigator. |
| **Filters** | Dropdown slicers with **Search**, and a *Between* slicer for the date. |
| **Matrix with levels** | Rows: country, box size, product. The **+** opens the next level. |
| **What a click filters** | *Edit interactions* on the summary page. |

**Not used in this file:** bookmarks.

## 6. Speed and quality

- **Next steps for students:** change the flat table into a star schema (product, country, sales person, date), turn `Country Insights` into measures, and give the measures clear names. `Measure` is the amount of the cancelled orders.

## 7. Known limits

- `Avg Revenue/Order` divides by **all** orders because of `ALL()`, so it is not right for one country. Without `ALL()` it is right.
- The cancelled amount also uses `ALL ( Sales )`, so it does not follow the slicers. It is a good exercise: what does `ALL` do?

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
