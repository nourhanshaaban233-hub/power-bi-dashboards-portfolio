/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "hr-analytics", title: "Why do people leave?",
  text: "The tour starts with the whole company, meets the people, follows one employee and ends with the reasons for leaving.",
  endTitle: "That is the whole report", endText: "The report showed who works here, how one person is doing, and which groups leave most.",
  stages: [
    { name: "The company", done: "Size, hiring and departments." },
    { name: "The people", done: "Age, gender, marital status and pay." },
    { name: "One employee", done: "Reviews and ratings, year by year." },
    { name: "Who leaves", done: "The groups with the highest attrition." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Start with the numbers", text: "All employees, who is still here, who left, their average age and pay.", how: "Card visuals with measures: COUNT of people, then CALCULATE with Attrition = yes or no." },
    { stage: 0, at: v('Employee hiring trend'), title: "Hiring by year", text: "Blue people are still here, orange people left. Switch to quarters or months for more detail.", how: "USERELATIONSHIP turns on the hire date relationship for this measure. The file uses the drill arrows of a date hierarchy.", act: press('Quarter') },
    { stage: 0, at: v('Active employees by department'), title: "Click a department", text: "One click filters the whole page.", why: "You compare departments without a new report.", how: "Bar chart. Edit interactions sets what a click filters: here also the four cards.", act: hit('Active employees by department', 'Sales') },
    { stage: 0, at: v('Active employees by department', 1), title: "From departments to job roles", text: "The switch shows the job roles inside the department.", how: "The file shows both in a treemap with two levels. The switch can be built with a field parameter.", act: press('Job role') },
    { stage: 1, before: clear, at: tab('Demographics'), tap: true, title: "Meet the people", text: "The next page is about age, gender, marital status and pay.", how: "Page navigator: one visual with a button for each page." },
    { stage: 1, at: v('Average salary by ethnicity'), title: "Compare the pay", text: "The bars show the average salary of each group. The chart next to it shows how many people are in the group.", why: "HR can check if pay is fair between groups.", how: "The measure AverageSalary. The file shows pay and people in one combo chart; here they are two charts." },
    { stage: 2, at: tab('Performance Reviews'), tap: true, title: "Follow one employee", text: "This page shows one person at a time.", how: "Page navigator again." },
    { stage: 2, at: () => document.querySelector('#sheet header [data-opt]'), title: "Choose a name", text: "Open the list and search a name. There are 1,470 people.", how: "Dropdown slicer on the full name, with Search and Single select on. FullName is a calculated column.", act: choose('who', 'Adriano Purselowe') },
    { stage: 2, at: v('Job satisfaction'), title: "Satisfaction and rating", text: "Six small charts show each review, from 1 to 5. The tables explain the numbers.", why: "A line that goes down is a reason to talk to the person.", how: "Six line charts, one measure each. USERELATIONSHIP picks the right score, because six scores share two level tables." },
    { stage: 3, at: tab('Attrition Analysis'), tap: true, title: "Who leaves?", text: "The last page is about the people who left.", how: "Page navigator again." },
    { stage: 3, at: v('Attrition by overtime'), title: "Overtime matters", text: "People who work overtime leave almost three times as often.", how: "Column chart with % Attrition Rate = people who left / all people." },
    { stage: 3, at: v('Attrition rate by years'), title: "The first two years", text: "The rate is highest in the first two years, then it goes down.", why: "New people need help early.", how: "The same measure on another axis: YearsAtCompany." }
  ]
});
