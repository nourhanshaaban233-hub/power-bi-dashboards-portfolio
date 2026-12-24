/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "chocolate-sales-training", color: "#73361C", title: "From all countries to one",
  text: "The tour reads the summary, opens one country and ends with the detailed report.",
  endTitle: "That is the whole report", endText: "The report went from one number to one country, and to every product.",
  stages: [
    { name: "Summary", done: "Sold and cancelled." },
    { name: "One country", done: "A page about one country." },
    { name: "Details", done: "Every country and product." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: k('refcard'), title: "Sold and cancelled", text: "Green cards are delivered orders. Pink cards are cancelled orders." },
    { stage: 0, at: b('Product'), title: "People or products", text: "One button changes the bars from sales people to products.", act: async (T) => { await T.click(b("Product")); await T.wait(500); } },
    { stage: 0, at: v('Sum of Amount by Date'), title: "Day by day", text: "The labels mark the best days." },
    { stage: 0, at: k('between'), title: "Choose dates", text: "Move the slider or type two dates.", act: async (T) => { Report.state.rg.date = ['2024-01-01', '2024-06-30']; Report.draw(); await T.wait(900); } },
    { stage: 1, at: v('Sum of Amount by Country'), title: "Point, then click", text: "Point at a country to see its orders by status. Click it to choose it.", act: async (T) => { Report.state.rg = {}; Report.draw(); await T.click(bar('Sum of Amount by Country', 'India')); await T.wait(600); } },
    { stage: 1, at: () => k('btn')().querySelector('button'), tap: true, title: "Open its profile", text: "This button opens a page about the country you clicked.", why: "The reader gets details without searching for them." },
    { stage: 1, at: v('Top 10 Sales People'), title: "One country, one page", text: "The best sales people, the orders and the cancelled orders of India." },
    { stage: 1, at: () => k('btn')().querySelector('button'), tap: true, title: "Go back", text: "The arrow brings you back to the summary." },
    { stage: 2, at: b('Report'), tap: true, title: "The detailed report", text: "The second page has the exact numbers." },
    { stage: 2, at: k('table'), title: "All countries", text: "Revenue, average order and box sizes, side by side. Click a title to sort." },
    { stage: 2, at: k('pivot'), title: "Down to one product", text: "Country, box size and product. Close a row with the minus.", act: async (T) => { await T.click(() => k('pivot')().querySelector('.pv')); await T.wait(600); } }
  ]
});
