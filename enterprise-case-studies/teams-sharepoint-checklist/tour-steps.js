/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "teams-sharepoint-checklist", title: "From a checklist to a better workspace",
  text: "The tour starts with the checks, reads the scores, finds the gaps and shows the advice for each team.",
  endTitle: "That is the whole report", endText: "The report went from a simple checklist to clear advice for each department.",
  stages: [
    { name: "Checklist", done: "What a good workspace needs." },
    { name: "Score", done: "How each department does." },
    { name: "Gaps", done: "The checks that are not done yet." },
    { name: "Fix", done: "Advice for the department." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: v('Activities list'), title: "The checks", text: "Each department is checked against the same list, weekly or monthly.", why: "The same rules for everyone make the scores fair.", how: "Matrix with process and activity. It comes from a plan list in SharePoint." },
    { stage: 0, at: v('Activities by area'), title: "Three areas", text: "The checks cover the document library, the strategy page and Teams. Click one part to see its checks.", how: "The report uses a button slicer on the area column. A click on a chart does the same here.", act: hit('Activities by area', 'Teams') },
    { stage: 1, before: clear, at: tab('Performance Overview'), tap: true, title: "Open the scores", text: "This page turns the checks into a score.", how: "Page navigator: one button for each page." },
    { stage: 1, at: v('Score by department'), title: "Score of each department", text: "Click a department to see only its results.", how: "Bar chart with the measure AvgScore. The same measure works for a department, an auditor or a month.", act: hit('Score by department', 'Finance') },
    { stage: 1, at: v('Monthly score'), title: "Is it getting better?", text: "The lines follow the score of that department month by month.", how: "AvgScore by month. The months are sorted by a number column, not by name." },
    { stage: 2, before: clear, at: tab('Monthly Compliance'), tap: true, title: "Find the gaps", text: "This page has the result of every single check.", how: "Page navigator again. A button with Drill through can also open one department." },
    { stage: 2, at: v('Checks, not done first'), title: "Not done, and why", text: "Each check is done, partly done or not done, with a comment from the auditor.", why: "The team knows exactly what is missing.", how: "Matrix on the audit list. Icons for the status are conditional formatting." },
    { stage: 3, at: tab('Feedback and Actions'), tap: true, title: "What to do next", text: "This page collects the advice for the departments.", how: "Page navigator again." },
    { stage: 3, at: v('Monthly feedback'), title: "Clear advice, with a date", text: "Each line has the month, the area, the advice, the people and the due date.", how: "Table from the feedback list in SharePoint. The people columns are expanded in Power Query." }
  ]
});
