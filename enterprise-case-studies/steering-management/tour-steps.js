/* The guided tour of this report. The player is in ../_report-kit/tour.js. */
ReportTour({
  id: 'steering-management', color: '#0A6E78', title: 'Follow a topic through the steering meeting',
  text: 'The tour shows what is on the table, opens one topic with its last update, and checks who still has to act.',
  endTitle: 'That is the whole report', endText: 'The report took one topic from the meeting to the person who must act.',
  stages: [
    { name: 'Meeting topics', done: 'What is on the table, and what is urgent.' },
    { name: 'Decisions', done: 'The last update and the next step of a topic.' },
    { name: 'Follow up', done: 'Tasks that are late, with their owner.' }],
  steps: ({ v, k, f, b, row, bar, pick, page }) => [
      { stage: 0, at: k('cards'), title: 'The meeting in numbers', text: 'Topics, topics of this month, closed topics, updates and tasks, counted for you.' },
      { stage: 0, at: k('tiles'), title: 'Group the topics', text: 'Show the topics by category, by sector or by priority.', act: async (T) => { await T.click(b('Priority')); await T.wait(500); } },
      { stage: 0, at: v('Discussion Status'), title: 'What is still open', text: 'The ring shows how many topics were discussed and how many are waiting.' },
      { stage: 0, at: v('High/Critical'), title: 'Start with these', text: 'These topics are important and have tasks that are late or at risk.', why: 'The meeting time goes to the topics that need it most.' },
      { stage: 1, at: b('Main Report'), tap: true, title: 'Open the full list', text: 'The main report has one row for each topic.' },
      { stage: 1, at: row, tap: true, title: 'Choose a topic', text: 'Each row has the last update, the next focus and the tasks. Click one to select it.' },
      { stage: 1, at: b('Check Details of selected topic'), tap: true, title: 'See only this topic', text: 'The button opens the details of the topic you selected.' },
      { stage: 1, at: k('table'), title: 'Last update and next step', text: 'Everybody in the room reads the same update, and agrees the next step.', why: 'No separate slides and no old numbers.' },
      { stage: 2, at: b('Assignee Report'), tap: true, title: 'Who has to act?', text: 'The last page lists the tasks with the person and the role.' },
      { stage: 2, at: f('Status'), title: 'Show the late tasks', text: 'Choose Late in the status filter.', act: pick('Status', 'Late') },
      { stage: 2, at: k('table'), title: 'Late tasks and their owners', text: 'Each line has a name, a topic and the last update.', why: 'The follow-up goes to the right person.' }]
});
