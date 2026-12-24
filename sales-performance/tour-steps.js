/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "sales-performance", title: "Where does the money come from?",
  text: "The tour reads the summary, then opens products, customers and the sales team.",
  endTitle: "That is the whole report", endText: "The report showed the total, the best products and customers, and who sold them.",
  stages: [
    { name: "Summary", done: "Revenue, cost and profit in one view." },
    { name: "Products", done: "What sells most." },
    { name: "Customers", done: "Who buys." },
    { name: "Sales team", done: "Who sells." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Start with the totals", text: "Revenue, cost, profit and units sold for the first eight months of the year.", how: "Card visuals. Revenue is a calculated column: RELATED(price) * units sold." },
    { stage: 0, at: v('Revenue, cost and gross profit'), title: "Month by month", text: "Dark green is revenue, light green is cost. The line is the profit.", why: "A month with high sales can still have low profit.", how: "Combo chart: columns for revenue and cost, a line for profit, and months on the axis." },
    { stage: 0, at: v('Revenue by region'), title: "Click a region", text: "Click Europe, and every chart shows only Europe.", how: "Donut chart. A click filters the page through the relationship from Sales to Customers.", act: hit('Revenue by region', 'Europe') },
    { stage: 0, at: v('Revenue by sales person'), title: "Best sellers there", text: "The bars now show who sells most in Europe.", how: "Bar chart sorted by revenue. The names come from their own table." },
    { stage: 1, before: clear, at: tab('Product Analysis'), tap: true, title: "Which products?", text: "The next page compares categories and products.", how: "Page navigator: one button for each page." },
    { stage: 1, at: v('Revenue by category'), title: "Pick a category", text: "Click Output Devices to see only its products.", how: "Donut chart on the category of the product table.", act: hit('Revenue by category', 'Output Devices') },
    { stage: 1, at: v('Revenue by product'), title: "Only its products", text: "The list shows monitors, printers, headphones and speakers.", why: "You see fast which product carries the category.", how: "Bar chart. Products and sales are linked by the product ID, so the filter arrives by itself." },
    { stage: 2, before: clear, at: tab('Customer Analysis'), tap: true, title: "Which customers?", text: "This page shows companies and industries.", how: "Page navigator again." },
    { stage: 2, at: v('Revenue by company'), title: "The biggest customers", text: "The longest bar is the customer to look after first.", how: "Bar chart sorted from high to low." },
    { stage: 2, at: v('Revenue by industry and month'), title: "Good and quiet months", text: "Darker cells mean more revenue in that month.", how: "Matrix with a background gradient (Cell elements > Background colour)." },
    { stage: 3, at: tab('Sales Team'), tap: true, title: "Who sells?", text: "The last page compares the people in the sales team.", how: "Page navigator again." },
    { stage: 3, at: v('Sales team results'), title: "The full result", text: "Revenue, share, profit and margin of each person. Click a column title to sort.", how: "Table visual. The share can use Show value as > Percent of grand total." }
  ]
});
