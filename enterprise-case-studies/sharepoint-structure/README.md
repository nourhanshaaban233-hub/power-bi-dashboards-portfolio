# 🗂️ SharePoint Structure Dashboard

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="What is inside every SharePoint site? Sites, libraries and folders, and what to clean first. Dashboard with totals, folder status, folders by level and folders by site. Made-up data. 6 levels of folders. 1 query scans all sites.">
</picture>
</p>

Shows every SharePoint site, library and folder in one report, and which folders to clean first.

- **Problem:** Nobody had one list of all document libraries, how deep they are and when they last changed.
- **What I did:** Wrote one Power Query scanner that reads the sites, the libraries and up to 6 levels of folders, and built the inventory report on it.
- **Result:** One register of all libraries, with size, depth, last change and a link to open each one.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)** · [See every page](#pages)

*Power BI, Power Query, SharePoint REST, DAX*

> **Work project.** The report file and its data are private. The live demo rebuilds it with made-up data.

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    A["<b>Site list</b><br/>One table of<br/>site addresses"]
    B["<b>Scanner</b><br/>Libraries, then<br/>folders inside<br/>Power Query"]
    C["<b>SharePoint</b><br/>Answers each<br/>call (REST)"]
    D["<b>Summary tables</b><br/>One row for<br/>each site, library<br/>DAX"]
    O["<b>Report</b><br/>Inventory and<br/>clean-up list"]
    A --> B
    C --> B
    B --> D --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class A,C k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class B k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class D k2
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class O k4
```

## Pages

| Page in the demo | What it answers | Main visuals |
|---|---|---|
| **Structure Overview** | How much is there, and is it still used? | Totals · folder status donut · folders by level · folders by site · folder status by library |
| **Libraries Register** | What is in each library? | One row for each library: size, number of folders, deepest level, last change, scan result, link |
| **Folders** | Which folders should be cleaned? | Folder list with path, level, files, last change and status · most used folder names |

The work report has 2 pages: the folder inventory with a chart and slicers, and a list of all libraries with their links. The demo puts the same data on 3 pages and adds the folder status and the levels.

## Design techniques

- **One scanner for all sites:** a new site needs only one new row in the site list.
- **Folders inside folders:** the function calls itself for each folder, down to level 6.
- **A failed call is not hidden:** the scanner tries again, and the result has a load status.

## 🎯 What makes this report fit and distinct

**Business need**
- **Governance needs a list first:** you cannot clean or restructure what you cannot see.
- **Old and empty folders are visible,** so each site owner gets a short list of work.
- **Depth is measured:** files that are many folders deep are hard to find.

**User experience**
- **From many to one:** start with all sites, click one site, and end with its folders.
- **A link in each row** opens the library in SharePoint.
- **The path of each folder** shows where it is without opening the site.

> **In one sentence:** I built one automatic scan of every SharePoint site, so the governance team knows what exists, what is old and what to clean first.

## 🖥️ Live demo

**[▶ Open the live demo](https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html)**: the inventory in a newer design, with **made-up data**. Pages: Structure Overview, Libraries Register and Folders. Open the filters with the funnel button, click a bar or a slice to filter the page, and change pages at the bottom.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html#Structure%20Overview"><img src="page-structure-overview.png" width="49%" alt="Structure Overview: totals, folder status, levels and sites"></a>
  <a href="https://nourhanshaaban233-hub.github.io/power-bi-dashboards-portfolio/enterprise-case-studies/sharepoint-structure/prototype.html#Libraries%20Register"><img src="page-libraries-register.png" width="49%" alt="Libraries Register: size, depth and last change of each library"></a>
</p>

## 🛠️ How it is built

| Part | How |
|---|---|
| **Data** | SharePoint REST, read by one Power Query function |
| **Summary tables** | DAX tables with one row for each site and each library |
| **Slicers** | Main site and folder name |
| **Bookmarks** | None |
| **Navigation** | Page tabs |

📖 **[Technical guide of this report](TECHNICAL.md)**: model, Power Query, DAX, and how each component is made. Also there: **[data cleaning steps](TECHNICAL.md#2-data-cleaning-and-transformation)** as a diagram and **[common DAX functions](TECHNICAL.md#common-dax-functions)**. **[Component guide](../../COMPONENTS.md)**: filter icon, tabs, pop-ups and field parameters, step by step.

---

[← All enterprise case studies](../README.md) · [Power BI portfolio](../../README.md)
