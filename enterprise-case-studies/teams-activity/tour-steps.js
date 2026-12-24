/* The guided tour of this report. The player is in ../_report-kit/tour.js. */
ReportTour({
  id: 'teams-activity', color: '#0B4A82', title: 'See how people really use Teams',
  text: 'The tour checks the overall use, compares departments, finds quiet teams and opens the details.',
  endTitle: 'That is the whole report', endText: 'The report showed who uses Teams, who does not, and where to help.',
  stages: [
    { name: 'Overall use', done: 'Posts, replies and users in one view.' },
    { name: 'Compare', done: 'One click filters the page by department.' },
    { name: 'Find quiet teams', done: 'Teams and channels that nobody uses.' },
    { name: 'Details', done: 'The exact numbers for each person and team.' }],
  steps: ({ v, k, f, b, row, bar, pick, page }) => [
      { stage: 0, at: k('cards'), title: 'Average use', text: 'These cards show how many posts and replies one person writes on average.' },
      { stage: 0, at: f('Month'), title: 'Choose a month', text: 'The whole page changes to the month you choose.', why: 'You can see if a training or a campaign made a difference.', act: pick('Month', 'April') },
      { stage: 0, at: k('tiles'), title: 'Posts or replies', text: 'Switch the bars between posts and replies.', why: 'Posts show who shares news. Replies show who talks together.', act: async (T) => { await T.click(b('Number of Posts')); await T.wait(500); } },
      { stage: 1, at: v('Per department'), title: 'Click a department', text: 'Every bar is also a filter. Click one, and the other visuals show only that department.', act: async (T) => { await T.click(() => v('Per department')().querySelector('g.hit')); await T.wait(600); } },
      { stage: 1, at: v('Top 10 Users'), title: 'Its most active people', text: 'Now the list shows the top people of the department you clicked.', why: 'They can help their team as Teams champions.' },
      { stage: 2, at: b('Teams activity'), tap: true, title: 'From people to teams', text: 'The next page looks at whole teams and their channels.' },
      { stage: 2, at: v('Channels Status'), title: 'Find what is not used', text: 'The ring splits active and inactive. Click the inactive part.', act: async (T) => { await T.click(bar('Channels Status', 'Inactive')); await T.wait(600); } },
      { stage: 2, at: v('Top 10 Most Active Teams'), title: 'The quiet teams', text: 'Only the inactive teams are left in the list.', why: 'The owner can close the team, or get some help to use it.' },
      { stage: 3, at: b('Report'), tap: true, title: 'Open the details', text: 'The last page has the full tables behind the charts.' },
      { stage: 3, at: k('table'), title: 'Every person, every number', text: 'Filter by department, level, name or month. Click a column title to sort.' }]
});
