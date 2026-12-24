# 🛠️ Technical guide: Leadership Practice Compliance Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/leadership-practice-compliance/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

8 pages · Dataverse and SharePoint in one model · field parameter · bookmarks.

> **What is real here.** Pages, visuals, buttons, relationships and measures are listed from my report. The report is private, so its code is not published. The diagrams show the layers, the functions, the input and the output.

## 1. Model

| Table | From | Role |
|---|---|---|
| Committee agenda | Dataverse | One row for each committee |
| Meeting schedule, Attendees, Committee reports | Dataverse | Linked to the committee |
| Meeting tasks | Dataverse | Linked to the meeting |
| Report calendar | SharePoint | Which report, which department, how often, when |
| Report submissions | SharePoint | What was really sent |
| Submission plan, Review plan, Meeting plan | Built in the model | One row for each report or meeting that is **expected** |

| Relationship | Filter direction |
|---|---|
| Meetings, reports, attendees → committee | Single |
| Tasks → meetings | Both, so a task filter also changes the meetings |
| Chairman → reference table | Both |
| Submissions → report calendar | Single |

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Dataverse</b><br/>Committees, meetings<br/>and tasks"]
    B["<b>SharePoint lists</b><br/>Report calendar<br/>and submissions"]
    C["<b>Clean</b><br/>Empty invitation:<br/>Not Sent"]
    D["<b>Expand</b><br/>Report and people<br/>names from lookups"]
    E["<b>Build the plan</b><br/>1 row for each report<br/>and period"]
    F["<b>Compare</b><br/>Plan with what<br/>was sent"]
    H["<b>Load</b><br/>Model"]
    A --> C --> H
    B --> D --> E --> F --> H
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,B k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class C,D k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class E k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class H k4
```

| # | Step | What happens | Why |
|---|---|---|---|
| 1 | **Get the data** | Dataverse tables and SharePoint lists | Meetings and reports are in different systems |
| 2 | **Rename and expand** | The report name and the people come out of the lookup columns | A lookup alone shows only an ID |
| 3 | **Fill the empty cells** | An empty invitation becomes "Not Sent" | It can be counted in a chart |
| 4 | **Build the plan** | One row for each report and each period | A list of submissions cannot show a report that nobody sent |
| 5 | **Compare** | Each planned row gets its submission, if there is one | No submission and a date in the past means late or missing |

The queries of this report are private, so this part shows the main steps and not the full list.

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: report calendar</b><br/>What is planned"]
    I2["<b>Input: submissions</b><br/>What was sent"]
    A["<b>Layer 1 · Count</b><br/>Planned reports<br/>DISTINCTCOUNT"]
    B["<b>Layer 1 · Count</b><br/>Submitted reports<br/>DISTINCTCOUNT"]
    S1["<b>Layer 2 · Subtract</b><br/>Pending"]
    R["<b>Layer 3 · Rate</b><br/>Compliance %<br/>DIVIDE"]
    O["<b>Output</b><br/>Cards, gauges<br/>department table"]
    I --> A --> S1 --> O
    I2 --> B --> S1
    A --> R
    B --> R --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I,I2 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S1 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **1 · Count** | Planned reports | `DISTINCTCOUNT` | Report calendar | Reports that are expected |
| **1 · Count** | Submitted reports | `DISTINCTCOUNT` | Submissions | Each report once, also if it was sent two times |
| **2 · Subtract** | Pending | – | Planned - submitted | Reports to follow up |
| **3 · Rate** | Compliance | `DIVIDE` | Submitted / planned | % |
| **Column** | `CommitteeLabel` | `SWITCH` `RELATED` | Stage, region, BU, frequency | The same name on all pages |
| **Column** | `Duplicate` | `CALCULATE` `COUNTROWS` `ALLEXCEPT` | `CommitteeLabel` | Finds two committees with the same name |

This is the first version of the report. Newer measures count on the plan table: `AllPlannedReports`, `Total Submitted Reports`, `%Delayed`, `NotSubmittedDelayed`, `UpcomingReports`.

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `DISTINCTCOUNT` | Counts each value once | Planned and submitted reports |
| `DIVIDE` | Divides, with no error for zero | Compliance % |
| `SWITCH` | Picks a result from a list | Name of the committee by its stage |
| `RELATED` | Reads a value from the linked table | Speciality name and report ID |
| `CALCULATE` `ALLEXCEPT` | Keeps only one filter | Finds two committees with the same name |
| `COALESCE` | Takes the first value that is not empty | Safe names |

## 4. Field parameter

The committee page has one parameter with a button slicer. It changes the split of the committees bar chart, for example department or BU. [How to build it](../../COMPONENTS.md#8-field-parameters)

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
- Two relationships filter in both directions. They are useful here, but they are slower and can surprise. **Next step:** use `CROSSFILTER` only in the measures that need it.
- **Next steps:** choose only the needed Dataverse columns (each table brings many system columns) and turn off *Auto date/time*.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
