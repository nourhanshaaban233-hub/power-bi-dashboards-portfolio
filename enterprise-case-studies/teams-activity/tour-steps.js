/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "teams-activity", title: "See how people really use Teams",
  text: "The tour checks the overall use, compares departments, finds quiet teams and opens the details.",
  endTitle: "That is the whole report", endText: "The report showed who uses Teams, who does not, and where to help.",
  stages: [
    { name: "Overall use", done: "Posts, replies and users in one view." },
    { name: "Compare", done: "One click filters the page by department." },
    { name: "Find quiet teams", done: "Teams that nobody uses, and what to do." },
    { name: "Details", done: "The exact numbers for each person and team." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Who is active?", text: "All users, active users, and how much one person writes on average.", how: "Card visuals with counts and averages from the monthly usage reports." },
    { stage: 0, at: v('Posts and replies by month'), title: "Choose a month", text: "Click a column, and the whole page changes to that month.", why: "You can see if a training or a campaign made a difference.", how: "Column chart on the month. A click on a column filters the other visuals.", act: hit('Posts and replies by month', 'April') },
    { stage: 0, at: b('Posts'), tap: true, title: "Posts or replies", text: "Switch the bars between posts and replies.", why: "Posts show who shares news. Replies show who talks together.", how: "A small table with no relationship holds the names Posts and Replies. A SWITCH measure reads the choice from a button slicer." },
    { stage: 1, at: v('Posts by department'), title: "Click a department", text: "Every bar is also a filter. Click one, and the other charts show only that department.", how: "Bar chart. Its filter goes to the other charts through Edit interactions.", act: async (T) => { await T.click(() => v('Posts by department')().querySelector('g.hit')); await T.wait(600); } },
    { stage: 1, at: v('Top 10 users'), title: "Its most active people", text: "Now the list shows the top people of the department you clicked.", why: "They can help their team as Teams champions.", how: "Bar chart with a Top N filter: the 10 highest values of the chosen metric." },
    { stage: 2, before: clear, at: tab('Team Engagement'), tap: true, title: "From people to teams", text: "The next page looks at whole teams and their channels.", how: "Page navigator: one button for each page." },
    { stage: 2, at: v('Top 10 most active teams'), title: "The busy teams", text: "The longest bar is the team with the most posts, replies and reactions.", how: "Bar chart by total engagement: posts + replies + reactions." },
    { stage: 2, at: v('Inactive teams'), title: "The quiet teams", text: "Each quiet team has a cause and an action.", why: "The owner can close the team, or get some help to use it.", how: "Table with the columns Root cause and Corrective action next to the numbers." },
    { stage: 3, at: tab('Activity Details'), tap: true, title: "Open the details", text: "The last page has the full tables behind the charts.", how: "Page navigator again. The detail tables are on their own page, so the first page stays fast." },
    { stage: 3, at: v('Users'), title: "Every person, every number", text: "Click a column title to sort. The filter button finds a department, a level or a name.", how: "Table visual with department and level for each person. The filters are slicers." }
  ]
});
