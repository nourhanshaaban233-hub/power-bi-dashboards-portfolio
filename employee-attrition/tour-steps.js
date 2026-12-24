/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "employee-attrition", title: "Who leaves, and why?",
  text: "The tour looks at the people, then compares groups and how satisfied they are.",
  endTitle: "That is the whole dashboard", endText: "One page linked the people who leave with satisfaction and scores.",
  stages: [
    { name: "The people", done: "How many, how old and who left." },
    { name: "Compare groups", done: "By department or marital status." },
    { name: "Find the reason", done: "Satisfaction and scores." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "How many left", text: "1,470 people in total, 237 of them left. That is 16 percent.", how: "Each person has 9 rows here, so DISTINCTCOUNT counts each one only once." },
    { stage: 0, at: v('Turnover ratio by age'), title: "Young people leave more", text: "Each column is one age group. Click \"Under 25\" to filter the page.", how: "Column chart on an age group column. The measure is people who left / all people.", act: hit('Turnover ratio by age', 'Under 25') },
    { stage: 0, at: cards, title: "The numbers follow", text: "All cards now belong to this group only.", how: "Measures are counted again for each filter, so nothing extra is needed." },
    { stage: 1, before: clear, at: v('Turnover ratio by department'), title: "Compare departments", text: "The bars show how many people leave in each department.", how: "Chart with the field parameter in the category, so department can change to something else." },
    { stage: 1, at: b('Marital status'), tap: true, title: "Change the group", text: "One button changes the charts to marital status.", why: "One page answers two questions, so there is less to read.", how: "Field parameter with two columns, and a button slicer. One click changes both charts." },
    { stage: 2, at: v('Satisfaction by type'), title: "Are they satisfied?", text: "The average from 1 to 4 for the job, the relations and the place.", how: "Unpivot in Power Query: three score columns become rows, so one chart shows all of them." },
    { stage: 2, at: v('Employee score'), title: "Scores by gender", text: "Performance, work life balance and involvement for women and men.", why: "If two bars are far apart, HR should ask why.", how: "A second unpivot gives the names of the scores in one column." }
  ]
});
