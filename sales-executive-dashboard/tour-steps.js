/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "sales-executive-dashboard", color: "#5347CE", title: "One page for a busy manager",
  text: "The tour goes from the big numbers to one team, one day and one product.",
  endTitle: "That is the whole dashboard", endText: "One page showed the year, the teams, the days and the products.",
  stages: [
    { name: "The year", done: "Totals next to last year." },
    { name: "Teams", done: "Who grows and who drops." },
    { name: "Days and categories", done: "When and what we sell." },
    { name: "Products", done: "Every month, down to one product." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: k('html', 1), title: "Year, quarter, month", text: "Sales so far, next to the period before. The arrow shows up or down." },
    { stage: 0, at: k('html', 4), title: "Profit and last year", text: "PYTD means the same time last year. Here profit grew by half.", why: "A number alone says little. The change tells the story." },
    { stage: 0, at: k('tiles'), title: "Change the year", text: "The whole page moves to the year you choose.", act: async (T) => { await T.click(b("2022")); await T.wait(500); } },
    { stage: 1, at: v('Sales per Team'), title: "Teams that change place", text: "The best team is always on top. The ribbon shows who goes up or down." },
    { stage: 1, at: k('tiles', 1), title: "Quarters or months", text: "Switch to months for more detail.", act: async (T) => { await T.click(b("M")); await T.wait(500); } },
    { stage: 2, at: v('Sales by Week'), title: "The best day", text: "The strongest day of the week has its own colour.", why: "Useful to plan people and offers." },
    { stage: 2, at: v('Sales by Category'), title: "Click a category", text: "Click Laptops to filter the page.", act: async (T) => { await T.click(bar("Sales by Category", "Laptops")); await T.wait(600); } },
    { stage: 3, at: v('Sales per Category'), title: "Open the row", text: "Press the plus to see each product. Darker cells mean higher sales.", act: async (T) => { clear(); await T.wait(300); await T.click(() => v('Sales per Category')().querySelector('tr.pick')); await T.wait(700); } }
  ]
});
