/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "news-engagement", title: "From a news plan to its readers",
  text: "The tour follows the news: what was read, what was planned, what is missing and what waits for approval.",
  endTitle: "That is the whole report", endText: "The report followed the news from the plan to the reader.",
  stages: [
    { name: "Published", done: "What people read, and what they liked." },
    { name: "Planned", done: "The plan, and who needs a reminder." },
    { name: "Compare", done: "The gap between plan and result." },
    { name: "Approve", done: "The pages that wait for a decision." }],
  steps: ({ v, b, cards, tab, clear }) => [
    { stage: 0, at: cards, title: "The news in numbers", text: "Published news, views, likes and comments.", how: "Old news comes from a workbook and new news from an app. Power Query puts both in one table with Table.Combine." },
    { stage: 0, at: b('Average views'), tap: true, title: "Total or average?", text: "The chart now shows the average views of one news item.", why: "A month with more news always has more views, so the average is fairer.", how: "Two measures: SUM of views, and AVERAGE of views." },
    { stage: 0, at: v('Engagement rate by topic'), title: "What do people like?", text: "Engagement is the part of the views that became a like or a comment. Click the first topic.", why: "A news item with few views can still be very successful.", how: "(likes + comments) ÷ views × 100. No views gives 0, not an error.", act: async (T) => { await T.click(() => v('Engagement rate by topic')().querySelector('g.hit')); await T.wait(600); } },
    { stage: 1, before: clear, at: tab('Planning Status'), tap: true, title: "Now the plan", text: "The next page shows the news that people planned.", how: "Page navigator: one button for each page." },
    { stage: 1, at: cards, title: "This week and this month", text: "The team sees what comes next, and what is delayed.", how: "Measures with TODAY and WEEKDAY find the Monday and the Sunday of this week." },
    { stage: 1, at: v('People with delayed news'), title: "Who needs help?", text: "The longest bar is the person with the most delayed news.", why: "One friendly reminder is often enough.", how: "Bar chart with a filter on the status Delayed." },
    { stage: 2, at: tab('Plan vs Published'), tap: true, title: "Plan and result", text: "This page puts both next to each other.", how: "Both tables use the same department list, so one filter works on both." },
    { stage: 2, at: v('News gap by department'), title: "The gap", text: "Planned news that is not published yet.", how: "The measure News Gap = planned - published. Each one is a COUNTROWS." },
    { stage: 3, at: tab('Approvals'), tap: true, title: "What waits?", text: "Some news is written, but nobody approved it.", how: "The data comes from the SharePoint page library, with the approval status of each page." },
    { stage: 3, at: v('Pending news'), title: "Oldest first", text: "The approver starts at the top of the list.", how: "Table with a filter on Pending, sorted by the created date." }
  ]
});
