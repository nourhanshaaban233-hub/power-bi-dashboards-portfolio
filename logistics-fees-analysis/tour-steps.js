/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "logistics-fees-analysis", title: "Do the two systems agree?",
  text: "Every fee is in two systems: Cloud and ERP. The tour finds the fees that do not match.",
  endTitle: "That is the whole report", endText: "The report found missing and different fees before the month was closed.",
  stages: [
    { name: "One job", done: "All fees of one job in one table." },
    { name: "Find the gaps", done: "Missing or different amounts." },
    { name: "See the money", done: "How much each gap costs." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "One job in numbers", text: "Both systems, the difference and the lines to check. All codes and amounts here are made up.", how: "Counts and sums on one table. Power Query puts the two systems under each other (append)." },
    { stage: 0, at: v('Fee lines'), title: "Every fee, twice", text: "Each truck and fee should have one line for Cloud and one for ERP.", how: "Matrix with a Type column that says ERP or Cloud." },
    { stage: 0, at: v('Match rate'), title: "How much agrees?", text: "The gauge shows the share of lines that match in both systems.", how: "A measure: lines with the flag \"Match\" / all lines." },
    { stage: 1, at: v('Lines by amount'), title: "Click the gaps", text: "Click \"Missing in ERP\" to see only these fees.", why: "Nobody has to compare the two systems by hand.", how: "A calculated column looks for the same job, fee and truck in both systems and writes the flag with SWITCH.", act: hit('Lines by amount', 'Missing in ERP') },
    { stage: 1, at: v('Fee lines'), title: "What to correct", text: "This is the list for the accountant: the fees that are in Cloud but not in ERP.", how: "The flag is a column, so a slicer or a click can filter it." },
    { stage: 2, before: clear, at: v('Actual amount by category'), title: "Where is the money?", text: "If the two bars are different, money is missing in one system.", how: "Clustered bars with the system in the legend." },
    { stage: 2, at: v('Actual amount by fees type'), title: "Revenue or expense", text: "The gap can be in the revenue or in the expenses. Here both are lower in ERP.", why: "Finance knows which gap to close first.", how: "In Cloud, each fee was a column. Unpivot in Power Query makes one row for each fee, as in ERP." }
  ]
});
