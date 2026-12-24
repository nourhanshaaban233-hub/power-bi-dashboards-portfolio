/* The guided tour of this report. The player is in ../_report-kit/tour.js. */
ReportTour({
  id: 'leadership-practice-compliance', color: '#7A3E22', title: 'Check if leaders meet and report on time',
  text: 'The tour checks the committees, then the reports that are due, finds the missing ones and shows who must act.',
  endTitle: 'That is the whole report', endText: 'The report went from all committees to the reports that somebody still has to send.',
  stages: [
    { name: 'Committees', done: 'All committees and their meetings.' },
    { name: 'Reports due', done: 'How many reports were planned and sent.' },
    { name: 'Late or missing', done: 'The reports that are not there yet.' },
    { name: 'Who must act', done: 'The department and the meeting behind each delay.' }],
  steps: ({ v, k, f, b, row, bar, pick, page, clear }) => [
      { stage: 0, at: v('Committees List'), title: 'Every committee in one list', text: 'Each committee has its department, how often it meets, its stage and its day.' },
      { stage: 0, at: v('Outlook Calendar'), title: 'Is the meeting in the calendar?', text: 'Click the part "Not Sent" to find the committees without a calendar invitation.', why: 'A meeting without an invitation is easy to miss.', act: async (T) => { await T.click(bar('Outlook Calendar', 'Not Sent')); await T.wait(600); } },
      { stage: 0, at: v('Committees List'), title: 'The ones to fix', text: 'The list now shows only the committees that still need an invitation.' },
      { stage: 1, at: b('Submission Summary'), tap: true, title: 'Now the reports', text: 'This button opens the page about executive reports.' },
      { stage: 1, at: k('cards'), title: 'Planned, due and sent', text: 'The cards count the planned reports, the ones that are due now, and the ones that arrived.' },
      { stage: 2, at: v('Reports by SubmissionStatus'), title: 'On time, late or missing', text: 'Click "Not Submitted" to see only the missing reports.', act: async (T) => { await T.click(bar('Reports by SubmissionStatus', 'Not Submitted')); await T.wait(600); } },
      { stage: 2, at: k('table', 0), title: 'The missing reports', text: 'Each line has the report, its department, its month and its deadline.', why: 'The list is ready for a reminder.' },
      { stage: 3, before: clear, at: k('table', 1), title: 'Which department?', text: 'This table counts submitted, delayed and upcoming reports for each department.' },
      { stage: 3, before: page(3), at: k('table'), title: 'Did the meeting happen on time?', text: 'The last page compares the planned date with the real date of each meeting, and counts the days of delay.', why: 'Leaders see facts, not opinions.' }]
});
