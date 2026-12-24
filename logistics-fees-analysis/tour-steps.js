/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "logistics-fees-analysis", color: "#AD5129", title: "Do the two systems agree?",
  text: "Every fee is in two systems: Cloud and ERP. The tour finds the fees that do not match.",
  endTitle: "That is the whole report", endText: "The report found missing and different fees before the month was closed.",
  stages: [
    { name: "One job", done: "All fees of one job in one table." },
    { name: "Find the gaps", done: "Missing or different amounts." },
    { name: "See the money", done: "How much each gap costs." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: f('Job code'), title: "Start with one job", text: "Each job has a code. All codes and amounts in this demo are made up.", act: pick('Job code', 'DEMO-IN-1059') },
    { stage: 0, at: k('table'), title: "Every fee, twice", text: "Each truck and fee has one line for Cloud and one for ERP." },
    { stage: 1, at: f('Matching Amount'), title: "Show only differences", text: "Choose Mismatch to see fees with two different amounts.", why: "Nobody has to compare the two systems by hand.", act: async (T) => { await pick('Matching Amount', 'Mismatch')(T); Report.state.f['Job code'] = []; Report.draw(); await T.wait(500); } },
    { stage: 1, at: k('table'), title: "What to correct", text: "Now the table has all jobs with a difference. This is the list for the accountant." },
    { stage: 1, at: f('Matching Trucks'), title: "Fees that are missing", text: "Another filter finds fees that are only in one system.", act: async (T) => { Report.state.f['Matching Amount'] = []; Report.draw(); await pick('Matching Trucks', 'Missing in ERP')(T); } },
    { stage: 2, at: v('Sum of Actual Amount by Category'), title: "Where is the money?", text: "If the blue and green bars are different, money is missing in one system." },
    { stage: 2, at: v('Sum of Actual Amount by Fees Type'), title: "Revenue or expense", text: "Missing revenue is not invoiced. Missing expenses make the profit look too high.", why: "Finance knows which gap to close first." }
  ]
});
