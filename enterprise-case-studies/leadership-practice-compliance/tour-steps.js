/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "leadership-practice-compliance", title: "Check if leaders meet and report on time",
  text: "The tour checks the committees, then the reports that are due, finds the missing ones and shows who must act.",
  endTitle: "That is the whole report", endText: "The report went from all committees to the reports that somebody still has to send.",
  stages: [
    { name: "Committees", done: "All committees and their meetings." },
    { name: "Reports due", done: "How many reports were planned and sent." },
    { name: "Late or missing", done: "The reports that are not there yet." },
    { name: "Who must act", done: "The department and the meeting behind each delay." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "The committees in numbers", text: "Committees, planned meetings, meetings that took place, tasks and people.", how: "New card visual with counts from the Dataverse tables." },
    { stage: 0, at: v('Calendar invitation'), title: "Is the meeting in the calendar?", text: "Click the part \"Not Sent\" to find the committees without an invitation.", why: "A meeting without an invitation is easy to miss.", how: "Pie chart. Power Query changes an empty invitation to \"Not Sent\", so it can be counted.", act: hit('Calendar invitation', 'Not Sent') },
    { stage: 0, at: v('Committees list'), title: "The ones to fix", text: "The list now shows only the committees that still need an invitation.", how: "Table visual. The click on the pie sends its filter to the table (Edit interactions: Filter)." },
    { stage: 1, before: clear, at: tab('Executive Reports'), tap: true, title: "Now the reports", text: "This icon opens the page about executive reports.", how: "Buttons with the action Page navigation. No bookmark needed." },
    { stage: 1, at: cards, title: "Planned, due and sent", text: "The cards count the planned reports, the ones that are due, and the ones that are late or missing.", how: "Measures on a plan table. The plan has one row for each report and period, so a missing report can be counted." },
    { stage: 2, at: v('Submission status'), title: "On time, late or missing", text: "Click \"Not Submitted\" to see only the missing reports.", how: "Pie chart on the status column of the plan table.", act: hit('Submission status', 'Not Submitted') },
    { stage: 2, at: v('Report submissions'), title: "The missing reports", text: "Each line has the report, its department, its month and its deadline.", why: "The list is ready for a reminder.", how: "Table on the plan. DAX makes one row for each expected report, so a report that nobody sent is also there." },
    { stage: 3, before: clear, at: v('Submission by department'), title: "Which department?", text: "This table counts submitted, delayed and upcoming reports for each department.", how: "Matrix: department in the rows and one measure for each status in the values." },
    { stage: 3, at: tab('Meeting Compliance'), tap: true, title: "And the meetings?", text: "The last page looks at the meetings themselves.", how: "The same kind of button: Page navigation." },
    { stage: 3, at: v('Planned and actual meetings'), title: "Did the meeting happen on time?", text: "The table compares the planned date with the real date, and counts the days between them.", why: "Leaders see facts, not opinions.", how: "Table with the planned date, the real date and a column with the days between them." }
  ]
});
