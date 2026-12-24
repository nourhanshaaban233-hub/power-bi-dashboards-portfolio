/* The guided tour of this report. The player is in ../_report-kit/tour.js. */
ReportTour({
  id: 'teams-sharepoint-checklist', color: '#0A6E78', title: 'From a checklist to a better workspace',
  text: 'The tour starts with the checks, reads the scores, finds the gaps and shows the advice for each team.',
  endTitle: 'That is the whole report', endText: 'The report went from a simple checklist to clear advice for each department.',
  stages: [
    { name: 'Checklist', done: 'What a good workspace needs.' },
    { name: 'Score', done: 'How each department does.' },
    { name: 'Gaps', done: 'The checks that are not done yet.' },
    { name: 'Fix', done: 'Advice for the department.' }],
  steps: ({ v, k, f, b, row, bar, pick, page }) => [
      { stage: 0, at: v('Activities List'), title: 'The checks', text: 'Each department is checked against the same list, weekly or monthly.', why: 'The same rules for everyone make the scores fair.' },
      { stage: 0, at: k('tiles'), title: 'Three areas', text: 'The checks cover the document library, the strategy page and Teams.', act: async (T) => { await T.click(b('Teams')); await T.wait(500); } },
      { stage: 1, at: b('Overall'), tap: true, title: 'Open the scores', text: 'This page turns the checks into a score.' },
      { stage: 1, at: v('%Score per Department'), title: 'Score of each department', text: 'Click a department to see only its results.', act: async (T) => { await T.click(bar('%Score per Department', 'Finance')); await T.wait(600); } },
      { stage: 1, at: v('Monthly Score'), title: 'Is it getting better?', text: 'The chart follows the score of that department month by month.' },
      { stage: 2, at: b('monthly Reports'), tap: true, title: 'Find the gaps', text: 'The monthly report has the result of every single check.' },
      { stage: 2, at: k('table'), title: 'Not done, and why', text: 'Each check is done, partly done or not done, with a comment from the auditor.', why: 'The team knows exactly what is missing.' },
      { stage: 3, at: b('Feedback Reports'), tap: true, title: 'What to do next', text: 'The last page collects the advice for the departments.' },
      { stage: 3, at: k('table'), title: 'Clear advice, with a date', text: 'Each line has the month, the area, the advice and the people.' }]
});
