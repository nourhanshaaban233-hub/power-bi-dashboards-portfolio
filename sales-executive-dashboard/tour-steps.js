/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "sales-executive-dashboard", title: "One page for a busy manager",
  text: "The tour goes from the big numbers to one team, one day and one product.",
  endTitle: "That is the whole dashboard", endText: "One page showed the year, the teams, the days and the products.",
  stages: [
    { name: "The year", done: "Totals next to the period before." },
    { name: "Teams", done: "Who sells, quarter by quarter." },
    { name: "Days and categories", done: "When and what we sell." },
    { name: "Products", done: "Every month, down to one product." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Year, quarter, month", text: "Sales so far, next to the period before. The arrow shows up or down.", why: "A number alone says little. The change tells the story.", how: "DATESYTD, DATESQTD and DATESMTD for the totals, DATEADD for the period before. The card shows it as a reference label." },
    { stage: 0, at: v('Sales margin'), title: "What stays as profit", text: "The gauge shows how much of the sales is profit.", how: "DIVIDE(Profit, Sales). In the file it is a card on top of a donut chart." },
    { stage: 0, at: b('2022'), tap: true, title: "Change the year", text: "The whole page moves to the year you choose.", how: "Button slicer on the year of the date table, with Single select." },
    { stage: 1, before: async (T) => { b('2023')().click(); await T.wait(300); }, at: v('Sales by team'), title: "Four teams", text: "Each colour is one team. Switch to months for more detail.", how: "Field parameter Month-Quarter on the axis. A text measure writes the new title.", act: press('Month') },
    { stage: 2, at: v('Sales by weekday'), title: "The best day", text: "Compare the days of the week. Sunday is very quiet.", why: "Useful to plan people and offers.", how: "Column chart. A colour measure gives the best day a strong colour (fx > Field value)." },
    { stage: 2, at: v('Sales by category'), title: "Click a category", text: "Click Laptops to filter the page.", how: "Edit interactions sets which charts follow this click.", act: hit('Sales by category', 'Laptops') },
    { stage: 3, at: v('Sales by category and month'), title: "Go down to products", text: "Switch the table to products. Darker cells mean higher sales.", how: "Matrix with category and product in the rows, and a background gradient by sales.", act: press('Product') },
    { stage: 3, at: v('Sales by product'), title: "Every laptop, every month", text: "The table now lists the laptops, with the sales of each month.", how: "The same matrix, one level down. In the file you open a category with the + sign." }
  ]
});
