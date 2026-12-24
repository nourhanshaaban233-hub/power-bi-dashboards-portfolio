# 🛠️ Technical guide: SharePoint Structure Dashboard

[← Report page](README.md) · [Live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html) · [Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html?tour) · [Component guide](../../COMPONENTS.md)

2 pages · one scanner query · 3 DAX tables · no bookmarks.

> **What is real here.** Tables, steps, functions and measures are read from the report file. The report and its data are private, so the diagrams show how it works and not the data. The folder status and the level chart are ideas of the live demo. They use columns that the scanner already gives.

## 1. Model

| Table | Made in | Role |
|---|---|---|
| Site list | Power Query | The addresses to scan, each one only once |
| Scan result | Power Query | One row for each folder, or one row for a library with no folders |
| Sites | DAX, from the scan | One row for each site with its number of libraries |
| Libraries | DAX, from the scan | One row for each library with its last change and its link |
| Filter table | DAX, from the scan | The scan with a site key and a library key, for the slicers |

There are no relationships. Every summary comes from the same scan, so all numbers have the same date.

## 2. Data cleaning and transformation

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Input: site list</b><br/>Trim, remove<br/>repeated ones<br/>List.Distinct"]
    B["<b>Safe call</b><br/>Up to 3 tries<br/>reads the status<br/>Web.Contents"]
    C["<b>Libraries</b><br/>Only documents<br/>not hidden ones<br/>List.Transform"]
    D["<b>Folders</b><br/>Calls itself<br/>level 1 to 6<br/>@GetFolders"]
    E["<b>One table</b><br/>Fixed columns<br/>and types<br/>FromRecords"]
    F["<b>Load status</b><br/>OK or Failed<br/>AddColumn"]
    O["<b>Load</b><br/>Scan result"]
    A --> B --> C --> D --> E --> F --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class C,D k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class E,F k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

| # | Step | Function | Input | Output | Why |
|---|---|---|---|---|---|
| 1 | **Clean the site list** | `Text.Trim` `Text.TrimEnd` `List.Distinct` | Addresses typed by people | Each site once, with no slash at the end | A site in the list twice would be counted twice |
| 2 | **Safe call** | `Web.Contents` `Value.Metadata` `try…otherwise` | One address | The answer, or empty after 3 tries | One error must not stop the whole refresh |
| 3 | **Site title and parts** | `Json.Document` `Text.Split` `List.PositionOf` | Site address | Title, main site, sub-site | The reader knows names, not addresses |
| 4 | **Document libraries** | `List.Transform` | Lists of the site | Name, number of items, last change, link | Only document libraries that are not hidden are asked for |
| 5 | **Folders inside** | `List.Select` `List.Combine` | One library | Name, path, files, last change, level | The function calls itself, and stops at level 6 or at an empty folder. The system folder Forms is skipped |
| 6 | **One table** | `Table.FromRecords` `MissingField.UseNull` | All rows of all sites | Table with fixed columns and types | A missing value becomes empty, not an error |
| 7 | **Load status** | `Table.AddColumn` `Table.SelectRows` `Table.Sort` | Result of each site | OK or Failed, sorted by site | The reader knows if a site was read |

**Why does it also refresh in the Power BI Service?** The first part of the address is fixed text, and only the end changes (`RelativePath`). The Service can then check the source before the refresh. An address that is fully made by a formula is refused.

**How the folder function works**

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: a folder</b><br/>Address, level<br/>path so far"]
    Q["<b>Level over 6?</b><br/>Yes: stop<br/>if … then"]
    R["<b>Ask SharePoint</b><br/>Folders inside<br/>this folder"]
    W["<b>Write a row</b><br/>Name, path, files<br/>last change, level"]
    N["<b>Has files?</b><br/>Yes: call the<br/>function again<br/>level + 1"]
    O["<b>Output</b><br/>One list of<br/>all folders<br/>List.Combine"]
    I --> Q --> R --> W --> N
    N -- again --> Q
    N -- no more --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class Q k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class R,N k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class W k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

## 3. DAX

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    I["<b>Input: the scan</b><br/>1 row for<br/>each folder"]
    A["<b>Group by site</b><br/>Count libraries<br/>SUMMARIZE<br/>DISTINCTCOUNT"]
    B["<b>Group by library</b><br/>Latest change<br/>SUMMARIZE, MAX"]
    C["<b>Add keys</b><br/>Site and library<br/>has folders?<br/>ADDCOLUMNS"]
    O["<b>Output</b><br/>Library list<br/>and links"]
    I --> A --> O
    I --> B --> O
    I --> C --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class I k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class A,B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class C k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

**Example** with made-up numbers. The scan has 5 rows for one site: 3 folders in *Policies*, 1 folder in *Forms and templates*, and 1 row for *Archive*, which has no folders. The site table shows 1 row with **3 libraries**, because `DISTINCTCOUNT` counts each library name once.

| Layer | Measure or column | Function | Input | Output |
|---|---|---|---|---|
| **Table** | Sites | `SUMMARIZE` `CALCULATE` `DISTINCTCOUNT` | Scan result | One row for each site, with the number of libraries |
| **Table** | Libraries | `SUMMARIZE` `CALCULATE` `MAX` | Scan result | One row for each library, with the latest change |
| **Table** | Filter table | `ADDCOLUMNS` | Scan result | The same rows with keys |
| **Column** | Site key, library key | `&` | Main site, site, library | One text. Two sites can have a library with the same name |
| **Column** | Has folders | `IF` `ISBLANK` | Folder name | 1 or 0 |

### Common DAX functions

| Function | What it does | Used here for |
|---|---|---|
| `SUMMARIZE` | Groups rows | One row for each site or library |
| `DISTINCTCOUNT` | Counts each value once | Number of libraries, because a library has many rows |
| `CALCULATE` | Calculates again for each group | The number and the date of each row |
| `MAX` | Highest value | Latest change |
| `ADDCOLUMNS` | Adds columns to a table | Keys for the slicers |
| `ISBLANK` | Tests an empty value | A library with no folders |

## 4. How each component is made

| Component | How it is made |
|---|---|
| **Folders by main site** | Bar chart that counts the folder paths of each main site. |
| **Library register** | Table with site, library and folder. |
| **Slicers** | 2 slicers: main site and folder name. |
| **Library summary** | One table with a link for each library. The link is a column of the scan. |
| **Status and levels (demo)** | Donut on a status column (last change against the scan date), and a column chart on the level. |

**Not used in this report:** bookmarks, field parameters, drill-through. **In the live demo** the slicers are in a panel behind the funnel icon. [How to build it](../../COMPONENTS.md#1-filter-icon-and-filter-panel)

## 5. Speed and quality

- Each call asks only for the columns that the report needs.
- An empty library or folder is not opened, so there are fewer calls.
- A call can wait 200 seconds and is tried 3 times, because large libraries answer slowly.
- **Next step:** save the scan of each week, so the report can show how the structure changes.

---

[← Report page](README.md) · [All work dashboards](../README.md) · **Nourhan Aly El-Deweek**
