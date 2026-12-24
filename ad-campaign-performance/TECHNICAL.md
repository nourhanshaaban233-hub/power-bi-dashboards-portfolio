# 🛠️ Technical guide: Ad Campaign Performance

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/ad-campaign-performance/prototype.html?tour) · [Component guide](../COMPONENTS.md)

Import mode · 400,000 events · 13 measures · 3 field parameters · 1 page. Everything here is from the file you can download.

## 1. Model

A snowflake: the events point to the ads, and the ads point to the campaigns. Diagram: [data model](README.md#data-model).

| Table | Rows | Role |
|---|---|---|
| `ad_events` | 400,000 | Fact: one row for each view, click, comment, share or purchase |
| `ads` | 200 | Platform, type, target group |
| `campaigns` | 50 | Name, dates, budget |
| `users` | 9,841 | Age, gender, country |
| `Parameter`, `Parameter 2`, `Parameter 3` | 4, 3, 3 | Field parameters |

`ad_events → ads → campaigns` and `ad_events → users`: three many-to-one relationships with a single filter direction.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["&nbsp;&nbsp;&nbsp;<b>1 · Get</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;4 CSV files&nbsp;&nbsp;&nbsp;"]
    S1["&nbsp;&nbsp;&nbsp;<b>2 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Headers and types&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Empty rows out&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Extra column out&nbsp;&nbsp;&nbsp;"]
    S2["&nbsp;&nbsp;&nbsp;<b>3 · Shape</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Split date&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and time&nbsp;&nbsp;&nbsp;"]
    S3["&nbsp;&nbsp;&nbsp;<b>4 · Load</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;400,000 events&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ads, campaigns, users&nbsp;&nbsp;&nbsp;"]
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
| 1 | **Get the files** | `File.Contents` `Csv.Document` | 4 CSV files | 4 raw tables | One query for each table |
| 2 | **Headers and types** | `Table.PromoteHeaders` `Table.TransformColumnTypes` | Raw columns | Names, dates, numbers | Counts need the right types |
| 3 | **Empty rows out** | `Table.SelectRows` | `users` | Only rows with a value | They would show as a blank country |
| 4 | **Extra column out** | `Table.RemoveColumns` | `time_of_day` | Smaller table | The hour gives the same answer |
| 5 | **Split date and time** | `Table.DuplicateColumn` `Table.SplitColumn` | `timestamp` | `Time Hour` | The report can look at one hour |

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input: events</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 row for each view&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;click, share…&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input: campaigns</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Budget&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Impressions, Clicks&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Comments, Shares&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Purchases&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;COUNTROWS, FILTER&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Add</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Engagements&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;clicks + shares&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;+ comments&nbsp;&nbsp;&nbsp;"]
    R["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Rate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CTR, engagement&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;conversion, purchase&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Budget</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SUM&nbsp;&nbsp;&nbsp;"]
    V["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Average</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Budget per campaign&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DIVIDE&nbsp;&nbsp;&nbsp;"]
    P["&nbsp;&nbsp;&nbsp;<b>Field parameters</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;The reader chooses&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Cards and&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;8 visuals&nbsp;&nbsp;&nbsp;"]
    I --> A --> B --> R --> P --> O
    A --> R
    I2 --> M --> V --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,M k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B,P k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R,V k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | `Impressions`, `Clicks`, `Comments`, `Shares`, `Purchases` | `COUNTROWS` `FILTER` | `event_type` | Number of events: 340K views, 40K clicks |
| **1 · Budget** | `Total Budget` | `SUM` | `campaigns` | $2.54M |
| **2 · Add** | `Engagements` | – | `Clicks` + `Shares` + `Comments` | 46K |
| **2 · Average** | `Avg. Budget per Campaign` | `DIVIDE` `COUNTROWS` | `Total Budget`, campaigns | $50.7K |
| **3 · Rate** | `CTR Rate` | – | `Clicks` / `Impressions` | 11.8% |
| **3 · Rate** | `Engagement Rate` | – | `Engagements` / `Impressions` | 13.6% |
| **3 · Rate** | `Conversion Rate` | – | `Purchases` / `Clicks` | 5.07% |
| **3 · Rate** | `Purchase Rate` | – | `Purchases` / `Impressions` | 0.60% |
| **Column** | `Hour of Day` | `HOUR` | `timestamp` | 0 to 23 |
| **Column** | `Country_Filtered` | `IF` `ISBLANK` | `country` | The country, or "Unknown" |

**Faster:** `CALCULATE` with a filter on one column gives the same count as `FILTER` on the whole table, and reads less data.

The full code is in the **[model folder](model)**, as TMDL files.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `COUNTROWS` | Counts rows | Views, clicks, comments, shares, purchases |
| `FILTER` | Keeps some rows of a table | One kind of event |
| `SUM` | Adds a column | Total budget |
| `DIVIDE` | Divides, with no error for zero | Average budget of a campaign |
| `HOUR` | Takes the hour from a time | The chart by hour |
| `IF` `ISBLANK` | Tests an empty value | "Unknown" for an empty country |
| `NAMEOF` | Points to a column or measure | The three field parameters |

## 4. Field parameters

This is the main idea of the page: three small switches change eight visuals.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Comments, Impressions&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Purchase or Engagement Rate&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, field, order&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    C0["&nbsp;&nbsp;&nbsp;<b>Output: 3 visuals</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Card, gender, age&nbsp;&nbsp;&nbsp;"]
    C1["&nbsp;&nbsp;&nbsp;<b>Output: 2 visuals</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Weekday, country&nbsp;&nbsp;&nbsp;"]
    C2["&nbsp;&nbsp;&nbsp;<b>Output: 3 visuals</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;2 matrices, hour&nbsp;&nbsp;&nbsp;"]
    X["&nbsp;&nbsp;&nbsp;<b>Title of the chart</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Shows the choice&nbsp;&nbsp;&nbsp;"]
    A --> B
    B --> C0
    B --> C1
    B --> C2
    B --> X
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class X k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0,C1,C2 k4
```

| Parameter | Measures to choose | Visuals that change |
|---|---|---|
| `Parameter` | Comments, impressions, purchase rate, engagement rate | Card, donut by gender, bars by age |
| `Parameter 2` | Impressions, purchases, engagements | Columns by weekday and ad type, treemap by country |
| `Parameter 3` | CTR, engagement and conversion rate | Two matrices, area chart by hour |

**How it is built:** Modeling > New parameter > Fields, add the measures, then put the parameter in *Values* of each chart. A button slicer shows the choices. The title of the chart uses the parameter name (Title > fx > *First* of `Parameter`), so it says *Comments* or *Impressions*.

## 5. How each component is made

| Component | How it is made |
|---|---|
| **Cards with a second number** | New card visual with *reference labels*. |
| **Platform, campaign and interest filters** | Dropdown slicers. |
| **Dates** | Slicer with the style *Between*. |
| **CTR by ad type and platform** | Matrix: `ad_type` in the rows, `ad_platform` in the columns. |
| **Rate by hour** | Area chart on the column `Hour of Day`. |
| **Countries** | Treemap on `users[country]`. |

**Not used in this file:** bookmarks, drill-through.

**In the live demo:** the three switches are one list in the title bar, the slicers are in a panel ([how to build it](../COMPONENTS.md#1-filter-icon-and-filter-panel)), and the page is split in two.

## 6. Speed and quality

| Finding | Why it matters | Next step |
|---|---|---|
| `timestamp` is the biggest column, about 12 MB | Date and time together have very many different values | Keep a date column and an hour column |
| `Time Hour` adds about 2.8 MB | `Hour of Day` already gives the hour | Remove it |
| `event_id` is not used in a visual | A column with only unique values can't be made small | Remove it |
| `FILTER` on the whole table | It reads 400,000 rows for each measure | Use `CALCULATE` with a filter on one column |

## 7. Known limits

- The rates multiply by 100 and also have a % format, so a card can show 1,179% for 11.79%. Remove `* 100`.
- `campaigns[start_date]` and `end_date` are text. As dates, they could be compared with the events.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
