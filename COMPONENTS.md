# 🧩 How each component is made in Power BI

A step-by-step guide to the parts used in these reports: filter icon, tabs, pop-ups, field parameters and more. Each report also has its own technical guide, with its model, queries and formulas.

| I want… | Power BI feature | Bookmark needed? |
|---|---|---|
| [A filter icon that opens a panel](#1-filter-icon-and-filter-panel) | Button + group + 2 bookmarks | **Yes** |
| [Tabs inside one page](#2-tabs-inside-one-page) | Buttons + 1 bookmark for each tab | **Yes** |
| [An info button that explains the page](#3-info-button) | Button + 2 bookmarks | **Yes** |
| [A menu between pages](#4-menu-between-pages) | Page navigator, or buttons with *Page navigation* | No |
| [A "Clear all filters" button](#5-clear-all-filters) | Button with *Clear all slicers* | No |
| [A pop-up when I point at a chart](#6-pop-up-on-a-chart-report-page-tooltip) | Report page tooltip | No |
| [A details page for one item](#7-details-page-drill-through) | Drill-through page + button | No |
| [One chart, many splits or measures](#8-field-parameters) | Field parameter + button slicer | No |
| [One value, many measures](#9-metric-switch-with-a-disconnected-table) | Disconnected table + `SWITCH` | No |
| [Colours that follow the numbers](#10-conditional-colours) | Conditional formatting, or a colour measure | No |
| [A title that changes](#11-titles-that-change) | Text measure in the title | No |
| [A click that filters some charts only](#12-choose-what-a-click-filters) | Edit interactions | No |
| [Axis labels that are never cut](#13-axis-labels-that-are-never-cut) | Label area, line breaks and size of the chart | No |

More in this guide: [data cleaning steps](#data-cleaning-and-transformation) · [common DAX functions](#common-dax-functions) · [make it fast](#make-it-fast-the-checks-i-use)

---

## 1. Filter icon and filter panel

A panel that opens over the page, so the slicers do not take space all the time.

1. Draw a rectangle on the right side. Put the slicers and a close button (✕) on it.
2. Open **View > Selection**. Select all these parts and group them. Name the group `Filter panel`.
3. Show the group. In **View > Bookmarks**, add a bookmark `Filters open`.
4. Hide the group with the eye icon. Add a second bookmark `Filters closed`.
5. For **both** bookmarks, open the `…` menu and set:
   - **Data: off.** This is the most important one. If it is on, opening the panel also resets the slicers.
   - **Display: on.** This keeps what is shown and hidden.
   - **Current page: off**, so the bookmark never moves the reader to another page.
   - **Selected visuals**, not *All visuals*, with only the group selected.
6. Insert a button with the filter icon. Set **Action > Type: Bookmark > `Filters open`**. Set the ✕ button to `Filters closed`.
7. For several pages, copy the slicers with **View > Sync slicers**, so one choice works on every page.

> **In these reports:** the original files keep the slicers on the page, or use the standard filter pane. The live demos show the panel version. In a demo the panel is web code, and the steps above build the same thing in Power BI.

## 2. Tabs inside one page

Several layers in the same place, and one button for each layer.

1. Put the visuals of each tab in their own group: `Overview`, `Milestones`, `Updates`, `Revenue`.
2. Show one group, hide the others, and add a bookmark. Repeat for each tab.
3. Set **Data: off** for each bookmark, so the selected project does not change.
4. Add one button for each tab, with **Action > Bookmark**. Change the style of the active button inside its own group.

> **Used in:** [Projects Portfolio](enterprise-case-studies/projects-portfolio/TECHNICAL.md), on the page of one project.

## 3. Info button

1. Put the help pictures or texts in one group, on top of the page.
2. Add two bookmarks: one shows the group, the other hides it. **Data: off**, **Selected visuals**.
3. The (i) button opens the first one, and the ✕ button opens the second one.

> **Used in:** [Sales Executive Dashboard](sales-executive-dashboard/TECHNICAL.md).

**Remember:** a bookmark keeps the ID of each visual. If you delete a visual and add it again, or copy the page, select the bookmark and choose **Update**.

## 4. Menu between pages

- **Page navigator:** Insert > Buttons > Navigator > Page navigator. It makes one button for each page and updates itself. Hidden pages can be left out.
- **Buttons:** a button with **Action > Page navigation > (page)**. This is better when the menu has its own names, icons or order.

## 5. Clear all filters

Insert > Button. Set **Action > Type: Clear all slicers**. Write a tooltip such as `Reset all filters`. This action also works for the button slicer. Before this action existed, people used a bookmark with *Data: on* for the same job.

## 6. Pop-up on a chart (report page tooltip)

The pop-up is a small, hidden page. It gets the filters of the bar you point at.

1. Add a page. In **Format > Page information**, turn on **Allow use as tooltip**.
2. In **Canvas settings**, choose *Tooltip* (320 × 240) or a custom size. Hide the page.
3. Put a few visuals on it: a gauge, a small table, a small bar chart.
4. Go back to the main chart. In **Format > General > Tooltips**, set **Type: Report page** and choose the page.
5. Point at a bar to test it. The numbers in the pop-up belong to this bar only.

**Tips:** keep it to two or three visuals, because its queries run each time you point at something new. Do not put buttons on it: a pop-up can't be clicked.

> **Used in:** [Projects Portfolio](enterprise-case-studies/projects-portfolio/TECHNICAL.md) (10 pop-up pages) and [Chocolate Sales](chocolate-sales-training/TECHNICAL.md).

## 7. Details page (drill-through)

1. Add a page for one item, for example one project. Put its name column in **Drill through** in the *Build a visual* pane.
2. Power BI adds a **Back** button. Hide the page.
3. The reader can right-click a row and choose *Drill through*. A button is easier to find: **Action > Type: Drill through > (page)**.
4. The button is grey until a row is selected. Write its **disabled tooltip**, for example `Select a project name from the table`.

> **Used in:** [Projects Portfolio](enterprise-case-studies/projects-portfolio/TECHNICAL.md), [Steering](enterprise-case-studies/steering-management/TECHNICAL.md), [Checklist](enterprise-case-studies/teams-sharepoint-checklist/TECHNICAL.md) and [Chocolate Sales](chocolate-sales-training/TECHNICAL.md).

## 8. Field parameters

A field parameter lets the reader choose the **column** (split by) or the **measure** (what to show) of a chart.

1. **Modeling > New parameter > Fields.** Add the columns or measures. Keep *Add slicer to this page* on.
2. Power BI makes a small calculated table, with one row for each choice:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: button slicer</b><br/>Department<br/>Marital status"]
    B["<b>Parameter table</b><br/>Name, field, order<br/>NAMEOF"]
    C0["<b>Output: chart 1</b><br/>New split"]
    C1["<b>Output: chart 2</b><br/>New split"]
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

| Column | Use |
|---|---|
| Name | The text on the button |
| Fields | The real column or measure (`NAMEOF` keeps it right after a rename) |
| Order | The order of the buttons |

3. Put the parameter in the chart in place of the column (axis or legend) or the measure (values).
4. Use a **button slicer** for the choice. Turn on **Single select**, so one choice is always active.
5. For a title that follows the choice, see [part 11](#11-titles-that-change).

**Columns and measures:** one parameter for the split and a second one for the measure give every combination in one chart.

**Limits:** a parameter needs the *Fields* column in the model, so do not delete the hidden columns. Do not use `SELECTEDVALUE` on the name column, because the names are grouped by the hidden columns. Use `MAX`, or add your own column.

| Report | Parameter | Choices | Charts that use it |
|---|---|---|---|
| [Ad Campaign](ad-campaign-performance/TECHNICAL.md) | 3 measure parameters | Comments, impressions, rates… | 8 visuals |
| [Sales Executive](sales-executive-dashboard/TECHNICAL.md) | `Month-Quarter` | Month, quarter | Ribbon chart by team |
| [Employee Attrition](employee-attrition/TECHNICAL.md) | `Parameter` | Department, marital status | Turnover donut, satisfaction bars |
| [Chocolate Sales](chocolate-sales-training/TECHNICAL.md) | `Parameter` | Product, sales person | Bar chart |
| [Projects Portfolio](enterprise-case-studies/projects-portfolio/TECHNICAL.md) | `Entity-Dep`, `ProjectCategory`, `KPI-Obj` | Departments, regions, strategies, subcategories, BUs, tiers… | Number of projects, % completion… |
| [Steering](enterprise-case-studies/steering-management/TECHNICAL.md) | 2 parameters | Splits of the topics | Topics and updates |
| [Leadership](enterprise-case-studies/leadership-practice-compliance/TECHNICAL.md) | 1 parameter | Splits of the committees | Committees bar chart |

## 9. Metric switch with a disconnected table

The older way to change a measure. It is still useful for a **card**, or when each choice needs its own logic.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: button slicer</b><br/>Table with no link"]
    B["<b>Layer 1 · Read</b><br/>SELECTEDVALUE"]
    D["<b>Input: data</b><br/>Amount, orders"]
    E["<b>Layer 1 · Base</b><br/>SUM, COUNTROWS"]
    W["<b>Layer 2 · Choose</b><br/>SWITCH"]
    O["<b>Output</b><br/>One card or chart"]
    A --> B --> W
    D --> E --> W
    W --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,D k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class E k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

The table has no relationship with the other tables. It only carries the choice.

| | Field parameter | Disconnected table |
|---|---|---|
| Changes the column (axis) | Yes | No |
| Changes the measure | Yes | Yes |
| Format of each measure | Kept | One format, unless you add a dynamic format |
| Own logic for each choice | No | Yes |

> **Used in:** [Teams Activity](enterprise-case-studies/teams-activity/TECHNICAL.md), [Projects dashboard](enterprise-case-studies/projects-portfolio/TECHNICAL.md#8-project-control-audit) and [Chocolate Sales](chocolate-sales-training/TECHNICAL.md).

## 10. Conditional colours

- **By rules or gradient:** Format > Cell elements > Background colour, font colour, data bars or icons.
- **By a measure:** the measure returns a colour code. Choose **fx > Format style: Field value**. This one colours only the best column:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>Input</b><br/>Sales of each<br/>category"]
    S1["<b>Layer 1 · Highest</b><br/>MAXX, ALL"]
    S2["<b>Layer 2 · Compare</b><br/>Is it the highest?<br/>IF"]
    S3["<b>Output: a colour</b><br/>Strong or grey"]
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

## 11. Titles that change

Write a text measure, then choose **Title > fx > Field value**.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>Input</b><br/>The chosen name"]
    S1["<b>Layer 1 · Read</b><br/>MAX"]
    S2["<b>Layer 2 · Join</b><br/>Text + name"]
    S3["<b>Output: title</b><br/>Sales per Team<br/>by Month"]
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

## 12. Choose what a click filters

Select a chart, then **Format > Edit interactions**. For each other chart choose *Filter*, *Highlight* or *None*. A card can't be highlighted, so for cards choose *Filter* or *None*.

## 13. Axis labels that are never cut

A name such as "Digital Ser…" makes the reader guess. All demos here use the same order of steps:

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input</b><br/>Names of the axis<br/>size of the chart"]
    B["<b>Fits in one line?</b><br/>Use up to a third<br/>of the width"]
    C["<b>Fits in 2 or 3 lines?</b><br/>Break between<br/>words"]
    D["<b>Turn the names</b><br/>Only under<br/>a column chart"]
    O["<b>Output</b><br/>Every name<br/>can be read"]
    A --> B
    B -->|yes| O
    B -->|no| C
    C -->|yes| O
    C -->|no| D --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class D k1
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class B,C k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Problem | What to do in Power BI |
|---|---|
| Long names at the left of a bar chart | **Format > Y-axis > Values > Maximum width**: give the names more of the chart |
| Long names under a column chart | **Format > X-axis > Values > Maximum height**, or use a bar chart, which has more room for names |
| The last bars are hidden behind a scroll bar | Make the chart taller, or lower the minimum category height, so that all rows fit |
| Many bars, such as all products | Show the top 10 with a **Top N** filter, or keep the scroll bar and say how many rows there are |
| Numbers of two columns touch | Smaller data labels, or fewer series |
| Small boxes in a treemap have no name | Group the small ones, or use a bar chart |

---

## Data cleaning and transformation

The same five stages are in every report. Each technical guide shows its own steps.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>1 · Get</b><br/>Excel, CSV<br/>SharePoint, Dataverse"]
    S1["<b>2 · Clean</b><br/>Headers and types<br/>Empty cells<br/>Unused columns"]
    S2["<b>3 · Shape</b><br/>Unpivot, split<br/>append, join"]
    S3["<b>4 · Check</b><br/>Errors, doubles<br/>row counts"]
    S4["<b>5 · Load</b><br/>Only the tables<br/>the report needs"]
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

| Task | When it is needed | Where in Power Query | Example |
|---|---|---|---|
| **Use first row as headers** | The column names are in the first row | Home | HR Analytics, Sales Performance |
| **Change type** | Always, once for each column | Click the icon next to the column name | All reports |
| **Remove columns** | A column is not used in the report | Home > Choose columns | Logistics, Attrition |
| **Replace values** | Empty cells or a wrong value | Transform > Replace values | Logistics: empty amount becomes 0 |
| **Remove blank rows** | Empty rows at the end of a file | Home > Remove rows | Ad Campaign |
| **Split column** | Two facts in one column | Home > Split column | Ad Campaign: date and time |
| **Conditional column** | Groups that never change | Add column > Conditional column | HR Analytics: age groups |
| **Unpivot** | One column for each month, fee or score | Transform > Unpivot columns | Attrition, Logistics |
| **Append** | Same kind of rows in two sources | Home > Append queries | Logistics, Projects Portfolio |
| **Merge** | Add columns from another table | Home > Merge queries | Projects Portfolio: project, milestone, task |
| **Expand** | A SharePoint lookup or person column | Click the arrows next to the column name | Leadership |

**Check the result:** turn on *Column quality* and *Column distribution* in the **View** tab. They show empty cells, errors and doubles.

---

## Common DAX functions

| Group | Functions | Use |
|---|---|---|
| **Add and count** | `SUM` `COUNTROWS` `DISTINCTCOUNT` `AVERAGE` | Totals, number of rows, each person or project once |
| **Change the filter** | `CALCULATE` `FILTER` `ALL` `ALLSELECTED` `ALLEXCEPT` | Only cancelled orders, share of the total |
| **Row by row** | `SUMX` `MAXX` `RANKX` | Units × price, best category, ranking |
| **Dates** | `DATESYTD` `DATESQTD` `DATESMTD` `DATEADD` | Year to date, compare with the period before |
| **Read from another table** | `RELATED` `USERELATIONSHIP` | Price of a product, a second date |
| **Logic** | `IF` `SWITCH` `ISBLANK` `COALESCE` | Status, groups, empty values |
| **Safe division** | `DIVIDE` | Every % in a report |
| **Read a choice** | `SELECTEDVALUE` `NAMEOF` | Metric switch, field parameters |
| **Make a table** | `CALENDAR` `ADDCOLUMNS` `SUMMARIZE` `DATATABLE` | Date table, small helper tables |
| **Text** | `FORMAT` | Titles and sentences with numbers |

**Start with three:** `SUM`, `CALCULATE` and `DIVIDE`. Most business questions need only these.

---

## Make it fast: the checks I use

| Where | Check |
|---|---|
| **Power Query** | Remove columns and rows early. Set the types once. Turn off *Enable load* for helper queries. Keep the file path in a parameter. |
| **Model** | Star schema, single-direction relationships, one date table. Turn off *Auto date/time*. Split date and time, because a column with many different values is the biggest one in memory. |
| **DAX** | Measures, not calculated columns, for totals. Use `VAR` so a value is counted once. Use a column filter in `CALCULATE`, not `FILTER` on a whole table. Use `DIVIDE`. |
| **Page** | Fewer visuals. Field parameters in place of copies. Hidden visuals still cost time when a bookmark shows them. |
| **Measure it** | **View > Performance analyzer** shows the time of each visual. DAX Studio shows the size of each column (*View Metrics*). |

---

[← Back to the Power BI portfolio](README.md) · **Nourhan Aly El-Deweek**
