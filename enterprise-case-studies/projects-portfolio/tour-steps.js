/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "projects-portfolio", title: "Follow the projects from overview to action",
  text: "The tour reads the report like a manager: it checks the numbers, filters, finds late work and opens one project.",
  endTitle: "That is the whole report", endText: "The report took you from all projects to one, and to what happens next.",
  stages: [
    { name: "Overview", done: "All projects in one page of numbers." },
    { name: "Filter", done: "Only the projects you care about." },
    { name: "Find late work", done: "What blocks a project, and what it needs." },
    { name: "Open one project", done: "Dates, people and tasks in one place." },
    { name: "Follow up", done: "Every update, month by month." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Start with the numbers", text: "How many projects, how many are late, and the real value next to the target.", how: "New card visual. Each number is a measure or a count of project IDs." },
    { stage: 0, at: v('Average SPI'), title: "Are we on time?", text: "SPI compares the real progress with the plan. The line at 100% means on plan.", why: "One number tells a manager if there is a problem.", how: "Gauge visual. The value is the average SPI, and the target line is 100%." },
    { stage: 0, at: v('Average progress', 1), title: "Look from another side", text: "Choose what the bars show: departments, regions, strategies or tiers.", how: "Field parameter: a table with six columns to choose from. It sits on the axis of the chart, and a button slicer picks one.", act: choose('dim', 'Strategies') },
    { stage: 0, before: async (T) => { await T.wait(300); const e = $$('g.hit', v('Average progress', 1)())[0], r = e.getBoundingClientRect(); pop(e, r.left + r.width * .45, r.bottom, true); }, at: () => document.querySelector('#pop'), title: "Point at a bar: a pop-up opens", text: "This small page belongs to the bar you point at: its progress, its projects and its value. Charts with the word pop-up in the title have one.", why: "You see what is behind a bar without leaving the page.", how: "Report page tooltip: a small hidden page. The chart opens it under Format > Tooltips > Type: Report page. The report has 10 of them.", after: () => unpop() },
    { stage: 1, at: filters, title: "Filter the whole report", text: "This button opens the filters. We choose the delayed projects, and every number follows.", why: "One filter answers the question on all charts at once.", how: "The report has slicers on the page. For this panel: group the slicers, add an \"open\" and a \"close\" bookmark with Data off, and link the icon to the bookmark.", act: filter('Status', 'Delayed') },
    { stage: 1, at: v('Project list'), title: "The delayed projects", text: "Each row has the progress, the target, the real result and the owner.", how: "Table visual with data bars and status icons (conditional formatting). Pointing at a row opens another pop-up page." },
    { stage: 2, before: clear, at: tab('Escalations'), tap: true, title: "See what blocks them", text: "The icons on the left open the other pages.", how: "Page navigator: one visual that makes a button for each page. No bookmark needed." },
    { stage: 2, at: v('List of escalations'), title: "Problem and action", text: "Each line names the problem, the action it needs, the people, and if it is solved.", why: "The meeting can go straight to decisions.", how: "Table on the escalations list. The search and the filters are slicers." },
    { stage: 3, before: page(0), at: row, tap: true, title: "Choose one project", text: "Back on the first page, click a row to select a project.", how: "Selecting a row sends the project name as a filter to the other visuals." },
    { stage: 3, at: open, tap: true, title: "Open its details", text: "This button now has the name of the project. It opens a page for this project only.", how: "Button with the action Drill through. It stays grey until a project is selected." },
    { stage: 3, at: v('Project details'), title: "One project, one page", text: "Department, priority, strategy and people are here. Progress and dates follow below.", why: "Nobody has to collect this from different files.", how: "Hidden drill-through page with the project name in the Drill through field, and a Back button." },
    { stage: 3, at: b('Milestones and tasks'), tap: true, title: "Go down to the tasks", text: "The next tab shows each milestone, its tasks and who does them.", how: "Four bookmarks, one for each tab. Each one shows a group of visuals and hides the others. Keep Data off, so the project stays selected." },
    { stage: 4, before: page(4), at: v('List of updates'), title: "Follow every update", text: "All project updates are in one list, with the next step. Click a month above to see only that month.", why: "Managers read the news without asking for a status mail.", how: "Table from the updates list. A date table links it to the month chart." }
  ]
});
