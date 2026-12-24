/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "hr-analytics", color: "#095192", title: "Why do people leave?",
  text: "The tour starts with the whole company, meets the people, follows one employee and ends with the reasons for leaving.",
  endTitle: "That is the whole report", endText: "The report showed who works here, how one person is doing, and which groups leave most.",
  stages: [
    { name: "The company", done: "Size, hiring and departments." },
    { name: "The people", done: "Age, gender, marital status and pay." },
    { name: "One employee", done: "Reviews and ratings, year by year." },
    { name: "Who leaves", done: "The groups with the highest attrition." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: v('% Attrition Rate'), title: "Start with four numbers", text: "All employees, who is still here, who left, and the rate." },
    { stage: 0, at: v('Employee Hiring Trend'), title: "Hiring by year", text: "Blue people are still here, grey people left. Open the chart to see quarters and months.", act: async (T) => { await T.click(() => v("Employee Hiring Trend")().querySelector('.drill')); await T.wait(700); } },
    { stage: 0, at: v('Active Employees by Department'), title: "Click a department", text: "One click filters the whole page.", why: "You compare departments without a new report.", act: async (T) => { await T.click(bar("Active Employees by Department", "Sales")); await T.wait(600); } },
    { stage: 0, at: v('Active Employees by Department and Job Roles'), title: "From departments to job roles", text: "The next level shows the job roles inside the department.", act: async (T) => { await T.click(() => v("Active Employees by Department and Job Roles")().querySelector('.drill')); await T.wait(700); } },
    { stage: 1, at: b('Demographics'), tap: true, title: "Meet the people", text: "The next page is about age, gender, marital status and pay." },
    { stage: 1, at: v('Employees Ethnicity'), title: "Pay next to people", text: "Columns show how many people, the line shows their average salary.", why: "HR can check if pay is fair between groups." },
    { stage: 2, at: b('Performance Tracker'), tap: true, title: "Follow one employee", text: "This page shows one person at a time." },
    { stage: 2, at: f('Employee'), title: "Choose a name", text: "Type in the search box, or scroll the list of 1,470 people.", act: pick('Employee', 'Adriano Purselowe') },
    { stage: 2, at: v('Job Satisfaction'), title: "Satisfaction and rating", text: "Six small charts show each review, from 1 to 5. The tables below explain the numbers.", why: "A line that goes down is a reason to talk to the person." },
    { stage: 3, at: b('Attrition'), tap: true, title: "Who leaves?", text: "The last page looks only at people who left." },
    { stage: 3, at: v('Attrition by Travel'), title: "Travel matters", text: "The line is highest for people who travel often." },
    { stage: 3, at: v('Attrition by Years'), title: "The first two years", text: "Most people who leave do it early.", why: "Help in the first year saves the most people." }
  ]
});
