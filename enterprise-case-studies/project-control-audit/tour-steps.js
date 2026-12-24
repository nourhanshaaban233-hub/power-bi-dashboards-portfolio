/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "project-control-audit", title: "Are the projects well tracked?",
  text: "The tour checks the daily log of all projects, finds the late ones and ends with the updates of each department.",
  endTitle: "That is the whole report", endText: "The report showed which projects are late, and which ones have milestones with no tasks.",
  stages: [
    { name: "Overall health", done: "Score, SPI, progress and empty milestones." },
    { name: "Late projects", done: "The projects below the SPI limit, in one click." },
    { name: "Over time", done: "One chart for ten measures." },
    { name: "Departments", done: "Real updates next to the expected ones." }],
  steps: ({ v, b, cards, tab, hit, clear }) => [
    { stage: 0, at: cards, title: "What do we follow?", text: "Projects, updates, KPIs, milestones and tasks.", why: "The report expects 3 updates for each project.", how: "The numbers come from a daily log in SharePoint. Power Query reads it in groups of 5,000 rows, so a long history also arrives." },
    { stage: 0, at: v('Project score'), title: "One score", text: "How well each project is planned, from 0 to 100.", why: "A good plan has at least five milestones, and tasks under them.", how: "10 points for each milestone, up to 5. Then 50 points when less than half of the milestones are empty, or 25." },
    { stage: 0, at: v('SPI'), title: "Fast enough?", text: "SPI compares the real progress with the plan. The line is the limit: 85%.", why: "100% is exactly on plan.", how: "Gauge with a target line. SPI = real progress ÷ planned progress." },
    { stage: 0, at: v('Empty milestones'), title: "Is there work behind the plan?", text: "An empty milestone has no tasks, so nobody works on it yet.", how: "Empty milestones ÷ all milestones." },
    { stage: 1, at: v('Projects by SPI range'), title: "Click the red bar", text: "The page now shows only the late projects.", how: "A Power Query column puts each row in a range: above, at or below 85%.", act: hit('Projects by SPI range', 'Below 85%') },
    { stage: 1, at: v('Projects, lowest score first'), title: "Who needs help?", text: "The project with the lowest score is at the top, with the person to call.", how: "Table visual with data bars and icons. It uses only the newest log of each project." },
    { stage: 2, before: clear, at: v('Project score by month'), title: "Ten measures, one chart", text: "The list at the top right changes the measure of this chart.", why: "The page stays simple.", how: "A small table with no relationship holds the names. A SWITCH measure reads the choice." },
    { stage: 3, at: tab('Monthly Snapshot'), tap: true, title: "Month by month", text: "The next page keeps one row for each month.", how: "Page navigator: one button for each page." },
    { stage: 3, at: b('Department'), tap: true, title: "Open the departments", text: "The table now has one row for each month and department.", how: "In Power BI this is a matrix: Month, Department and Region are its row levels." },
    { stage: 3, at: v('New updates each month by department'), title: "Who sends updates?", text: "A dark cell has many updates. A light cell has few.", why: "A project with no updates is not under control.", how: "Matrix with background colour rules on the cells." }
  ]
});
