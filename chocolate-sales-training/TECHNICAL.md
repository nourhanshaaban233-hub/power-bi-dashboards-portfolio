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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>1 Excel sheet"]
    S1["<b>2 · Clean</b><br/>Headers<br/>Data types"]
    S2["<b>3 · Load</b><br/>4,998 orders"]
    S0 --> S1 --> S2
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S2 k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the sheet** | One Excel sheet with all the orders | A simple start for students |
| 2 | **Use the first row as headers** | The first row becomes the column names | The names are clear in the model |
| 3 | **Set the data types** | Date, amount, boxes and text | Sums and dates need the right type |
| 4 | **Load** | One flat table | Enough for a first lesson |

This is the right first exercise: three short steps, and the result is easy to see.

## 3. DAX

**Calculated column** – one value for each row, kept in the model:

```dax
Box Size Category =
IF ( [Boxes] <= 100, "Small", IF ( [Boxes] <= 500, "Medium", "Large" ) )
```

**Calculated table** – one row for each country:

```dax
Country Insights =
ADDCOLUMNS (
    SUMMARIZE ( Sales, Sales[Country] ),
    "Total Revenue", CALCULATE ( SUM ( Sales[Amount] ) ),
    "Total Orders", CALCULATE ( COUNTROWS ( Sales ) )
    -- and the share of small, medium and large orders
)
```

`CALCULATE` is needed here. It changes the row (one country) into a filter.

**Measure** – counted again for each filter. The same result as a measure follows the slicers, and the calculated table does not. This is the most important lesson of the report.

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

```dax
Parameter =
{
    ( "Product",      NAMEOF ( 'Sales'[Product] ),      0 ),
    ( "Sales Person", NAMEOF ( 'Sales'[Sales Person] ), 1 )
}
```

**Disconnected table + SWITCH** – changes the *measure* of the card:

```dax
Selected Metric Value =
VAR SelectedMetric = SELECTEDVALUE ( 'Metrics table'[Metric] )
RETURN
    SWITCH (
        TRUE (),
        SelectedMetric = "Total Revenue", SUM ( Sales[Amount] ),
        SelectedMetric = "Total Orders",  COUNTROWS ( Sales ),
        BLANK ()
    )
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
