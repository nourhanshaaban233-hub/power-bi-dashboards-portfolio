/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "steering-management", title: "Follow a topic through the steering meeting",
  text: "The tour shows what is on the table, opens one topic with its last update, and checks who still has to act.",
  endTitle: "That is the whole report", endText: "The report took one topic from the meeting to the person who must act.",
  stages: [
    { name: "Meeting topics", done: "What is on the table, and what is urgent." },
    { name: "Decisions", done: "The last update and the next step of a topic." },
    { name: "Follow up", done: "Tasks that are late, with their owner." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "The meeting in numbers", text: "Topics, topics of this month, closed topics, updates and tasks, counted for you.", how: "New card visual with measures such as TopicsThisMonth and ClosedTopics." },
    { stage: 0, at: v('Number of topics'), title: "Group the topics", text: "Show the topics by category, by sector or by priority.", how: "Field parameter on the axis of the chart, with a button slicer. One chart does the work of many.", act: press('Priority') },
    { stage: 0, at: v('High and critical'), title: "Start with these", text: "These topics are important and have tasks that are late or at risk.", why: "The meeting time goes to the topics that need it most.", how: "Table with filters on priority and task status, so only urgent topics stay." },
    { stage: 1, at: tab('Topics Register'), tap: true, title: "Open the full list", text: "The next page has one row for each topic.", how: "Page navigator: one button for each page." },
    { stage: 1, at: row, tap: true, title: "Choose a topic", text: "Each row has the last update, the next focus and the tasks. Click one to select it.", how: "Matrix on a table that keeps only the newest update of each topic." },
    { stage: 1, at: open, tap: true, title: "See only this topic", text: "The button opens the details of the topic you selected.", how: "Drill-through: the topic name goes to a hidden page as a filter. The page has a Back button." },
    { stage: 1, at: v('Latest update'), title: "Last update and next step", text: "Everybody in the room reads the same update, and agrees the next step.", why: "No separate slides and no old numbers.", how: "A DAX table sorts the updates by date (TOPN) and keeps the first one of each topic." },
    { stage: 2, at: tab('Task Ownership'), tap: true, title: "Who has to act?", text: "The last page lists the tasks with the person and the role.", how: "Page navigator again. The filters for people are only on this page." },
    { stage: 2, at: v('Tasks by person'), title: "Tasks of each person", text: "Red is late and amber is at risk. Click a name to see only this person.", how: "Bar chart on a role table: one row for each person, role and topic.", act: hit('Tasks by person', 'Hana Badr') },
    { stage: 2, at: v('Assigned topics'), title: "The tasks and their dates", text: "Each line has the task, its status, its deadline and its topic.", why: "The follow-up goes to the right person.", how: "Table on the same role table, so the click on a name filters it." }
  ]
});
