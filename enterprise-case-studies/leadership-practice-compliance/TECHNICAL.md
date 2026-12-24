# 🛠️ Technical guide: Leadership Practice Compliance Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

8 pages · Dataverse and SharePoint in one model · field parameter · bookmarks.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data.

## 1. Model

| Table | From | Role |
|---|---|---|
| Committee agenda | Dataverse | One row for each active committee |
| Meeting schedule, Attendees, Committee reports | Dataverse | Linked to the committee |
| Meeting tasks, Actions | Dataverse | What must be done after a meeting or a report |
| Report calendar | SharePoint | Which report, which department, how often, when |
| Report submissions, Reviews, Reviewers | SharePoint | What was sent, who must review it, who did |
| Submission plan | DAX | One row for each report and period that is **expected** |
| Review plan | DAX | One row for each reviewer and sent report |
| Meeting plan, Committee summary | DAX | Expected meetings, and one row for each committee and month with its health score |

| Relationship | Filter direction |
|---|---|
| Meetings, reports, attendees → committee | Single |
| Tasks → meetings, tasks → report calendar | Single |
| Submissions → report calendar | Single |
| Reviews → submissions, chairman → reference table | Both |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: Dataverse</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Committees, meetings&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;tasks, actions&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Input: SharePoint</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Calendar, submissions&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;reviewers, documents&nbsp;&nbsp;&nbsp;"]
    A1["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Clean</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Only active rows&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;empty invitation:&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Not Sent&nbsp;&nbsp;&nbsp;"]
    B1["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Open lookups</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Report and people&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;names, safe if empty&nbsp;&nbsp;&nbsp;"]
    A2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Labels</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Committee name from&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;its stage and frequency&nbsp;&nbsp;&nbsp;"]
    B2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Reshape</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Reviewer columns&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;to rows&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Tables for the&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DAX plans&nbsp;&nbsp;&nbsp;"]
    A --> A1 --> A2 --> O
    B --> B1 --> B2 --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A1,B1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A2,B2 k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Get the data** | `CommonDataService.Database` `SharePoint.Tables` | Dataverse, SharePoint lists | Meetings, tasks, reports, submissions | The work is in two systems |
| 2 | **Only active rows** | `Table.SelectRows` | Committee status | Active committees | Old committees must not count as late |
| 3 | **Fill the empty cells** | `Table.ReplaceValue` | Empty invitation | "Not Sent" | It can be counted in a chart |
| 4 | **Open the lookups** | `Table.AddColumn` `Table.ExpandRecordColumn` | Report and person columns | Report ID, person name | With `try … otherwise null`, one bad row does not stop the refresh |
| 5 | **Committee labels** | `Table.AddColumn` `Text.From` `Text.Lower` | Stage, region, department, frequency | One clear name | The same name on all pages |
| 6 | **Codes to words** | `Table.ReplaceValue` | File type code | Report, Plan, Conclusion, Checklist | People do not know the codes |
| 7 | **Unpivot the reviewers** | `Table.ExpandTableColumn` `Table.Unpivot` | Generalist and specialist columns | 1 row for each reviewer | Each reviewer can be compared |
| 8 | **Data types** | `Table.TransformColumnTypes` | IDs and days | Whole numbers | The keys must match |

The plan itself is made in the next step, with DAX.

## 3. DAX

**The submission plan: count what is missing**

SharePoint stores only what was sent. The plan has a row for each report that is expected, so a missing report can be counted.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: calendar</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Report, frequency&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;due day&nbsp;&nbsp;&nbsp;"]
    P["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Periods</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Months, half months&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;quarters&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ADDCOLUMNS, DATE&nbsp;&nbsp;&nbsp;"]
    X["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Combine</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Each report × period&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CROSSJOIN, UNION&nbsp;&nbsp;&nbsp;"]
    D["&nbsp;&nbsp;&nbsp;<b>Layer 3 · Due date</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Week, weekday&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;last day of month&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;EOMONTH, WEEKDAY&nbsp;&nbsp;&nbsp;"]
    I["&nbsp;&nbsp;&nbsp;<b>Input: submissions</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Report, month&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;date sent&nbsp;&nbsp;&nbsp;"]
    M["&nbsp;&nbsp;&nbsp;<b>Layer 4 · Match</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Same report&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;and same month&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;FILTER, MAXX&nbsp;&nbsp;&nbsp;"]
    T["&nbsp;&nbsp;&nbsp;<b>Layer 5 · Status</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;SWITCH, TODAY&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;1 row for each&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;expected report&nbsp;&nbsp;&nbsp;"]
    A --> P --> X --> D --> M --> T --> O
    I --> M
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class P k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class X,D k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class M,T k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Measures**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Submission plan&nbsp;&nbsp;&nbsp;"]
    I2["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Review plan&nbsp;&nbsp;&nbsp;"]
    I3["&nbsp;&nbsp;&nbsp;<b>Input</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Committee summary&nbsp;&nbsp;&nbsp;"]
    A["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Planned, submitted&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;not submitted, upcoming&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;COUNTROWS, FILTER&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Count</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Assigned, reviewed&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;CALCULATE&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DISTINCTCOUNT&nbsp;&nbsp;&nbsp;"]
    H["&nbsp;&nbsp;&nbsp;<b>Layer 1 · Rates</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Meetings held&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;tasks finished&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DIVIDE&nbsp;&nbsp;&nbsp;"]
    A2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Rate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;% submitted, % delayed&nbsp;&nbsp;&nbsp;"]
    B2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Rate</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Review completion&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;DIVIDE&nbsp;&nbsp;&nbsp;"]
    H2["&nbsp;&nbsp;&nbsp;<b>Layer 2 · Score</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;60% meetings&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;40% tasks&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;ROUND, SWITCH&nbsp;&nbsp;&nbsp;"]
    O["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Report pages&nbsp;&nbsp;&nbsp;"]
    O2["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Review page&nbsp;&nbsp;&nbsp;"]
    O3["&nbsp;&nbsp;&nbsp;<b>Output</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Green, amber&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;or red&nbsp;&nbsp;&nbsp;"]
    I --> A --> A2 --> O
    I2 --> B --> B2 --> O2
    I3 --> H --> H2 --> O3
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2,I3 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B,H k1
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class A2,B2,H2 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O,O2,O3 k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **Table** | Submission plan | `CROSSJOIN` `UNION` `ADDCOLUMNS` `FILTER` `MAXX` `SWITCH` | Report calendar, submissions | 1 row for each expected report, with due date and status |
| **Table** | Review plan | `CROSSJOIN` `FILTER` `SELECTCOLUMNS` `COUNTROWS` | Reviewers, sent reports, reviews | Reviewed, or Pending Review |
| **Table** | Meeting plan | `GENERATESERIES` `CROSSJOIN` `SELECTCOLUMNS` `UNION` | Committee, frequency | Expected meetings: daily, weekly, two times a month, monthly, quarterly |
| **Table** | Committee summary | `SUMMARIZE` `ADDCOLUMNS` `CALCULATE` `DIVIDE` | Meeting plan, tasks | Held, missed and late meetings, tasks and score |
| **1 · Count** | `AllPlannedReports` | `COUNTROWS` `FILTER` `ISBLANK` | Plan rows with a due date | All expected reports |
| **1 · Count** | `ActualPlannedReports` | `COUNTROWS` `FILTER` | Status is not Upcoming | Reports that are due now |
| **1 · Count** | `Total Submitted Reports`, `NotSubmittedDelayed`, `UpcomingReports` | `COUNTROWS` `FILTER` | Status of the plan | Three cards |
| **2 · Rate** | `%Submission`, `%Delayed` | – | Layer 1 / `ActualPlannedReports` | Upcoming reports do not make the rate lower |
| **1 · Count** | `Total_Submissions_Assigned`, `Total_Reviews_Completed` | `CALCULATE` `DISTINCTCOUNT` | Review plan | Reports to review, and reviewed |
| **2 · Rate** | `Overall_Review_Completion_Rate` | `DIVIDE` | Reviewed / assigned | % |
| **1 · Count** | `AllMeetings`, `DoneMeetings` | `CALCULATE` `DISTINCTCOUNT` `ISBLANK` | Meetings, meetings with a task | A meeting with no task is "invalid" |
| **1 · Count** | `FinishedTask`, `InProgressTask`, `ApprovedAction`… | `CALCULATE` `COUNTROWS` | Status | Tasks and actions |
| **Score** | `HealthScore` | `DIVIDE` `IF` `ROUND` | Meetings held 60%, tasks finished 40% | 0 to 100. With no tasks, meetings count 100% |
| **Score** | `HealthBand` | `SWITCH` `TRUE` | `HealthScore` | Green from 80, amber from 50, red |
| **Column** | `CommitteeLabel` | `SWITCH` `RELATED` | Stage, region, BU, frequency | The same name on all pages |
| **Column** | `Duplicate` | `CALCULATE` `COUNTROWS` `ALLEXCEPT` | `CommitteeLabel` | Finds two committees with the same name |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `CROSSJOIN` | Every row of one table with every row of the other | Each report × each period |
| `COUNTROWS` `FILTER` | Counts the rows that match | Planned, submitted, upcoming |
| `CALCULATE` `DISTINCTCOUNT` | Counts each value once, with a filter | Reviewed reports, meetings |
| `SWITCH(TRUE())` | Picks the first rule that is true | Status and health band |
| `DIVIDE` | Divides, with no error for zero | Rates and score |
| `EOMONTH` `WEEKDAY` | Last day of a month, day of the week | The due date |
| `UNION` | Puts tables under each other | One plan for all frequencies |
| `NAMEOF` | Points to a column or measure | The field parameters |


## 4. Field parameters

| Parameter | Choices | Where |
|---|---|---|
| Committee split | Department, stage, category, frequency, team, BU | Committees and meeting tasks pages, with a button slicer |
| Review split | Reviewer, report name | In the model, for the review pages |

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true,'wrappingWidth':420},'themeVariables':{'fontFamily':'Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["&nbsp;&nbsp;&nbsp;<b>Input: button slicer</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Department, stage&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;category, frequency&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;team, BU&nbsp;&nbsp;&nbsp;"]
    B["&nbsp;&nbsp;&nbsp;<b>Parameter table</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Name, field, order&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;NAMEOF&nbsp;&nbsp;&nbsp;"]
    C0["&nbsp;&nbsp;&nbsp;<b>Output: bars</b>&nbsp;&nbsp;&nbsp;<br/>&nbsp;&nbsp;&nbsp;Number of committees&nbsp;&nbsp;&nbsp;"]
    A --> B
    B --> C0
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class B k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C0 k4
```

[How to build it](../../COMPONENTS.md#8-field-parameters)

## 5. How each component is made

| Component | How it is made |
|---|---|
| **Menu at the top** | Buttons with the action **Page navigation**: Committees, Reports, Tasks, Submission. No bookmarks. |
| **Summary and Details views** | Bookmarks `Summary`, `Details` and a second pair. They show one group of visuals and hide the other. |
| **Invitation status** | Pie chart. "Not Sent" comes from the Power Query step above. |
| **Submission status** | Pie chart on the status column of the plan. |
| **Department table** | Matrix with the plan measures. |
| **Executive and Core pages** | The same page two times, with a different filter on the report type. |
| **Link to the minutes** | URL column with the category *Web URL*, shown as a link in the table. |
| **Filters** | 7 slicers on each report page. |

**In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 6. Speed and quality

- The plan is built at refresh, so the page only counts rows.
- Some relationships filter in both directions. They are useful here, but they are slower and can surprise. **Next step:** use `CROSSFILTER` only in the measures that need it.
- **Next steps:** choose only the needed Dataverse columns (each table brings many system columns) and turn off *Auto date/time*.
- The plan has more than one version in the model. **Next step:** keep the last one and delete the older tables, so the file is smaller and the refresh is faster.
- The dates of the plan are written in the formula. **Next step:** take them from `TODAY()`, so a new year needs no change.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
