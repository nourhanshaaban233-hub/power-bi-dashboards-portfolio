/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "chocolate-sales-training", title: "From all countries to one",
  text: "The tour reads the summary, opens one country and ends with the detailed tables.",
  endTitle: "That is the whole report", endText: "The report went from one number to one country, and to every product.",
  stages: [
    { name: "Summary", done: "Sold and cancelled." },
    { name: "One country", done: "A page about one country." },
    { name: "Details", done: "Every country and product." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Sold and cancelled", text: "The first row is about delivered orders. The red numbers are cancelled orders.", how: "Card visuals. The red numbers use CALCULATE with Order Status = Cancelled." },
    { stage: 0, at: v('Amount by sales person'), title: "People or products", text: "One button changes the bars from sales people to products.", how: "Field parameter with product and sales person, and a button slicer.", act: press('Product') },
    { stage: 0, at: v('Amount over time'), title: "Month by month", text: "Switch to days to see every single day.", how: "A date hierarchy with drill arrows, or a field parameter with month and day.", act: press('Day') },
    { stage: 1, at: v('Amount by country'), title: "Click a country", text: "Click India, and the whole page shows only India.", how: "Treemap. In the file, pointing at a country also opens a small tooltip page.", act: hit('Amount by country', 'India') },
    { stage: 1, at: open, tap: true, title: "Open its profile", text: "This button opens a page about the country you clicked.", why: "The reader gets details without searching for them.", how: "Button with the action Drill through. It works after you select a country." },
    { stage: 1, at: v('Top 10 sales people'), title: "One country, one page", text: "The best sales people, the orders and the cancelled orders of India.", how: "Hidden drill-through page. The Top N filter keeps the 10 best people." },
    { stage: 1, at: open, tap: true, title: "Go back", text: "The button brings you back to the summary.", how: "Button with the action Back." },
    { stage: 2, at: tab('Country Comparison'), tap: true, title: "Compare the countries", text: "The second page has the exact numbers.", how: "Page navigator: one button for each page." },
    { stage: 2, at: v('Results by country'), title: "All countries", text: "Revenue, orders and box sizes, side by side. Click a title to sort.", how: "Calculated table: SUMMARIZE makes one row for each country, ADDCOLUMNS adds the results." },
    { stage: 2, at: v('Details by country'), title: "Down to one product", text: "Each line is one product in one country and one box size.", how: "Matrix with three levels: country, box size, product." }
  ]
});
