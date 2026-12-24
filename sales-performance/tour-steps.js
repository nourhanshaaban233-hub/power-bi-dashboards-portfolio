/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "sales-performance", color: "#118DFF", title: "Where does the money come from?",
  text: "The tour reads the summary, then opens products, customers and the sales team.",
  endTitle: "That is the whole report", endText: "The report showed the total, the best products and customers, and who sold them.",
  stages: [
    { name: "Summary", done: "Revenue, cost and profit in one view." },
    { name: "Products", done: "What sells most." },
    { name: "Customers", done: "Who buys." },
    { name: "Sales team", done: "Who sells." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: k('cards'), title: "Start with the totals", text: "Revenue, cost, profit and units sold for the first eight months of the year." },
    { stage: 0, at: v('Revenue, Cost and Gross'), title: "Month by month", text: "Light blue is revenue, dark blue is cost. The pink line is profit, with its own axis on the right.", why: "A month with high sales can still have low profit." },
    { stage: 0, at: v('Revenue by Region'), title: "Click a region", text: "Click Europe, and every chart shows only Europe.", act: async (T) => { await T.click(bar("Revenue by Region", "Europe")); await T.wait(600); } },
    { stage: 0, at: v('Revenue by Name'), title: "Best sellers there", text: "The bars now show who sells most in Europe." },
    { stage: 1, at: b('Product Analysis'), tap: true, title: "Which products?", text: "The next page compares categories and products." },
    { stage: 1, at: v('Revenue by Category'), title: "Pick a category", text: "Click Output Devices to see only its products.", act: async (T) => { await T.click(bar("Revenue by Category", "Output Devices")); await T.wait(600); } },
    { stage: 1, at: v('Revenue by Product Name'), title: "Only its products", text: "The list shows monitors, printers, headphones and speakers.", why: "You see fast which product carries the category." },
    { stage: 2, at: b('Customer Analysis'), tap: true, title: "Which customers?", text: "This page shows industries and companies." },
    { stage: 2, at: v('Revenue by Company Name'), title: "The biggest customers", text: "The longest bar is the customer to look after first." },
    { stage: 3, at: b('Sales Team Performance'), tap: true, title: "Who sells?", text: "The last page compares the people in the sales team." },
    { stage: 3, at: v('Revenue by Name'), title: "Each share", text: "The ring shows how much of the revenue each person brings." }
  ]
});
