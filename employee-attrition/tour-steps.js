/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "employee-attrition", color: "#414FB1", title: "Who leaves, and why?",
  text: "The tour looks at the people, then compares groups and how satisfied they are.",
  endTitle: "That is the whole dashboard", endText: "One page linked the people who leave with satisfaction and scores.",
  stages: [
    { name: "The people", done: "Age, salary and how many left." },
    { name: "Compare groups", done: "By department or marital status." },
    { name: "Find the reason", done: "Satisfaction and scores." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: k('refcard', 1), title: "How many left", text: "1,470 people in total, 237 of them left. That is 16 percent." },
    { stage: 0, at: v('Number of Employees'), title: "Age and gender", text: "Each column is one age group. Click 25 - 34 to filter the page.", act: async (T) => { await T.click(bar("Number of Employees", "25 - 34")); await T.wait(600); } },
    { stage: 0, at: k('refcard'), title: "The numbers follow", text: "Average age and salary now belong to this group only." },
    { stage: 1, at: v('Turnover Ratio'), title: "Compare departments", text: "The ring shows how many people leave in each department." },
    { stage: 1, at: k('tiles'), title: "Change the group", text: "One button changes both charts to marital status.", why: "One page answers two questions, so there is less to build and to read.", act: async (T) => { await T.click(b("Marital Status")); await T.wait(500); } },
    { stage: 2, at: v('Satisfaction by Type'), title: "Are they satisfied?", text: "The average from 1 to 4 for the job, the relations and the place." },
    { stage: 2, at: v('Average Employee Score'), title: "Scores by gender", text: "Work life balance, rating and involvement for women and men.", why: "If two bars are far apart, HR should ask why." }
  ]
});
