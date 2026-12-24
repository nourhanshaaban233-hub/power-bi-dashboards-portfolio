/* The guided tour of this report. The player is in ../_report-kit/tour.js. */
ReportTour({
  id: 'projects-portfolio', color: '#05484C', title: 'Follow the projects from overview to action',
  text: 'The tour reads the report like a manager: it checks the numbers, filters, finds late work and opens one project.',
  endTitle: 'That is the whole report', endText: 'The report took you from all projects to one, and to what happens next.',
  stages: [
    { name: 'Overview', done: 'All projects in one page of numbers.' },
    { name: 'Filter', done: 'Only the projects you care about.' },
    { name: 'Find late work', done: 'What blocks a project, and what it needs.' },
    { name: 'Open one project', done: 'Dates, people and tasks in one place.' },
    { name: 'Follow up', done: 'Every update, month by month.' }],
  steps: ({ v, k, f, b, row, bar, pick, page }) => [
      { stage: 0, at: v('%SPI'), title: 'Are we on time?', text: 'SPI compares the real progress with the planned progress. 100% means the projects are on plan.', why: 'One number tells a manager if there is a problem.' },
      { stage: 0, at: k('tiles'), title: 'Look from another side', text: 'These buttons change what the bars count: tier, department, region or strategy.', act: async (T) => { await T.click(b('Departments')); await T.wait(500); } },
      { stage: 1, at: f('Status'), title: 'Filter the whole page', text: 'Choose Delayed, and every number, bar and row on the page follows.', why: 'One filter answers the question on all visuals at once.', act: pick('Status', 'Delayed') },
      { stage: 1, at: v('Project List'), title: 'The delayed projects', text: 'The list shows each delayed project with its target, its real result and the person who owns it.' },
      { stage: 2, at: b('Escalations Report'), tap: true, title: 'See what blocks them', text: 'The buttons in this row open the other pages of the report.' },
      { stage: 2, at: v('List of Escalations'), title: 'Problem and action', text: 'Each line names the problem, the action it needs, the people and if it is solved.', why: 'The meeting can go straight to decisions.' },
      { stage: 3, before: page(0), at: row, tap: true, title: 'Choose one project', text: 'Back on the first page, click a row to select a project.' },
      { stage: 3, at: b('Check Details of the Selected Project'), tap: true, title: 'Open its details', text: 'This button opens a page for the selected project only.' },
      { stage: 3, at: k('facts'), title: 'One project, one page', text: 'Department, priority, status and strategy are here. Dates, progress and owners follow below.', why: 'Nobody has to collect this from different files.' },
      { stage: 3, at: b('Milestones & Tasks'), tap: true, title: 'Go down to the tasks', text: 'The next tab shows each milestone, its tasks and who does them.' },
      { stage: 3, at: v('Milestones and tasks'), title: 'Who does what', text: 'Each task has an owner and its own progress.' },
      { stage: 4, before: page(4), at: v('List of Updates'), title: 'Follow every update', text: 'All project updates are in one list, with the next step. Choose a month above to see only that month.', why: 'Managers read the news without asking for a status mail.' }]
});
