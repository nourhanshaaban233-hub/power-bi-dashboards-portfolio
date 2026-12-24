/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "report-submission-compliance", title: "Did every report arrive on time?",
  text: "The tour starts with one score, explains its points, finds the weak function and ends with the open problems.",
  endTitle: "That is the whole report", endText: "The report showed which files are late or missing, and which problems are still open.",
  stages: [
    { name: "Score", done: "One number for all functions." },
    { name: "Reasons", done: "On time, delayed, no month tag or not submitted." },
    { name: "Files", done: "The points of each file." },
    { name: "Problems", done: "What is still not solved." }],
  steps: ({ v, cards, tab, hit, clear }) => [
    { stage: 0, at: v('Report compliance score'), title: "One score", text: "100% means: every planned file arrived on time, with a correct name.", how: "DIVIDE: the points of all files ÷ (planned files × 80). A missing file has 0 points." },
    { stage: 0, at: v('How the score works'), title: "Where do the points come from?", text: "Each file can get 80 points: 60 for the plan and the date, 20 for the name.", why: "The rules are on the page, so nobody is surprised.", how: "Calculated columns in DAX: DATEDIFF counts the late days, and each late day takes 5 points." },
    { stage: 1, at: cards, title: "Late or missing?", text: "Orange needs a check. Red was not sent at all.", how: "UNION puts the files of all functions in one table. Then each file is compared with its row in the content plan." },
    { stage: 1, at: v('Files by function and status'), title: "Click a function", text: "The page now shows only this function.", how: "Stacked bar chart, sorted by the score.", act: async (T) => { await T.click(() => v('Files by function and status')().querySelector('g.hit')); await T.wait(600); } },
    { stage: 1, before: clear, at: tab('Function Summary'), tap: true, title: "Compare all functions", text: "The next page puts the functions next to each other.", how: "Page navigator: one button for each page." },
    { stage: 1, at: v('Report submission score by function'), title: "First and last", text: "Orange means the score is below 70%.", how: "ALLEXCEPT keeps the total of each function, also when another column is on the page." },
    { stage: 2, at: tab('Files and Content Plan'), tap: true, title: "Look at the files", text: "This page has the sent files and the plan.", how: "In the work report these lists open as pop-ups, made with bookmarks. Here they are on a normal page." },
    { stage: 2, at: v('Submitted reports'), title: "Points of one file", text: "Due date, sent date, late days and points are in one row.", why: "The owner sees why a file lost points.", how: "The due date comes from the month and the deadline day in the plan, with DATE and SWITCH." },
    { stage: 3, at: tab('Violation Log'), tap: true, title: "Problems with the sites", text: "The last page lists problems in the document libraries.", how: "A log table from SharePoint, with a date slicer." },
    { stage: 3, at: v('Violations by reason'), title: "Solve the biggest reason first", text: "The longest bar is the most common problem.", how: "Bar chart. Click a bar to filter the list below." }
  ]
});
