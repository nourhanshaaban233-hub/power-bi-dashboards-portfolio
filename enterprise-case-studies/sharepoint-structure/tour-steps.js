/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "sharepoint-structure", title: "Clean a SharePoint structure",
  text: "The tour looks at all sites, finds the largest one, checks its libraries and ends with the folders to clean.",
  endTitle: "That is the whole report", endText: "The report showed where the files are, and which folders to clean first.",
  stages: [
    { name: "Scan", done: "All sites, libraries and folders in one view." },
    { name: "Compare", done: "The largest site, and what is in it." },
    { name: "Libraries", done: "Size, depth and last change of each library." },
    { name: "Clean", done: "A list of folders to remove or archive." }],
  steps: ({ v, cards, filters, tab, hit, filter, clear }) => [
    { stage: 0, at: cards, title: "What do we have?", text: "Sites, libraries, folders and files of the whole company.", how: "One Power Query function asks SharePoint for the libraries of each site, then for the folders inside, down to level 6. It tries again when a call fails." },
    { stage: 0, at: v('Folder status'), title: "Is it still used?", text: "Orange folders did not change for a year. Grey folders are empty.", why: "These two groups are the first ones to clean.", how: "Donut on a status column. It compares the last change with the date of the scan." },
    { stage: 0, at: v('Folders by level'), title: "How deep is it?", text: "Each column is one level of folders inside folders.", why: "People do not find a file that is six folders deep.", how: "The function calls itself for each folder and adds 1 to the level." },
    { stage: 1, at: v('Folders by site'), title: "Click the largest site", text: "The other charts now show only this site.", how: "Bar chart. Its filter goes to the other visuals.", act: async (T) => { await T.click(() => v('Folders by site')().querySelector('g.hit')); await T.wait(600); } },
    { stage: 1, at: v('Folder status by library'), title: "Its libraries", text: "You see which library has the most old folders.", how: "Stacked bar chart: library on the axis, status in the legend." },
    { stage: 2, at: tab('Libraries Register'), tap: true, title: "All libraries", text: "The next page has one row for each library.", how: "Page navigator: one button for each page." },
    { stage: 2, before: clear, at: v('Every document library'), title: "Size, depth, last change", text: "One row for each library, with a link to open it. Red means the scan could not read it.", why: "A missing library is shown, so nobody thinks it is empty.", how: "A DAX summary table: one row for each library, with the number of folders and the scan result." },
    { stage: 3, at: tab('Folders'), tap: true, title: "Go to the folders", text: "The last page lists every folder.", how: "The page uses the same model, with one row for each folder." },
    { stage: 3, at: filters, title: "Only the empty ones", text: "Choose the status Empty in the filter panel.", how: "Slicers in a panel behind the funnel icon.", act: filter('State', 'Empty') },
    { stage: 3, at: v('Every folder'), title: "The list to clean", text: "Now the site owner has a clear list, with the path of each folder.", how: "Table visual. The path shows where the folder is." }
  ]
});
