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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>4 CSV files"]
    S1["<b>2 · Clean</b><br/>Headers and types<br/>Empty rows out<br/>Extra column out"]
    S2["<b>3 · Shape</b><br/>Split date<br/>and time"]
    S3["<b>4 · Load</b><br/>400,000 events<br/>ads, campaigns, users"]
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

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the files** | Events, ads, campaigns and users | One query for each table |
| 2 | **Headers and data types** | First row as headers, then dates, numbers and text | Counts and rates need the right types |
| 3 | **Remove empty rows** | Users with no value in any column are removed | They would show as a blank country |
| 4 | **Remove an extra column** | The part of the day (morning, evening) is removed | The hour gives the same answer |
| 5 | **Split date and time** | The timestamp is copied and split, and the time part is kept | The report can look at one hour of the day |
| 6 | **Load** | Four tables | Ready for the relationships |

## 3. DAX

**Count one kind of event:**

```dax
Impressions = COUNTROWS ( FILTER ( ad_events, ad_events[event_type] = "Impression" ) )
Clicks      = COUNTROWS ( FILTER ( ad_events, ad_events[event_type] = "Click" ) )
Engagements = [Clicks] + [Shares] + [Comments]
```

**Rates:** `CTR Rate` is clicks / impressions, `Engagement Rate` is engagements / impressions, `Purchase Rate` is purchases / impressions, and `Conversion Rate` is purchases / clicks.

**A faster way** to write the same count. The filter works on one column and not on the whole table:

```dax
Impressions = CALCULATE ( COUNTROWS ( ad_events ), ad_events[event_type] = "Impression" )
CTR Rate    = DIVIDE ( [Clicks], [Impressions] )
```

**Calculated columns:** `Hour of Day = HOUR ( ad_events[timestamp] )` for the hour chart, and `Country_Filtered` changes an empty country to "Unknown".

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

```dax
Parameter =
{
    ( "Comments",        NAMEOF ( 'ad_events'[Comments] ),        0 ),
    ( "Impressions",     NAMEOF ( 'ad_events'[Impressions] ),     1 ),
    ( "Purchase Rate",   NAMEOF ( 'ad_events'[Purchase Rate] ),   2 ),
    ( "Engagement Rate", NAMEOF ( 'ad_events'[Engagement Rate] ), 3 )
}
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
| `FILTER` on the whole table | It reads 400,000 rows for each measure | Use the faster form in part 3 |

## 7. Known limits

- The rates multiply by 100 and also have a % format, so a card can show 1,179% for 11.79%. Remove `* 100`.
- `campaigns[start_date]` and `end_date` are text. As dates, they could be compared with the events.

---

[← Report page](README.md) · [Power BI portfolio](../README.md) · **Nourhan Aly El-Deweek**
