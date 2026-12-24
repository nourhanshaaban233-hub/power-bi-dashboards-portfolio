/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "ad-campaign-performance", color: "#118DFF", title: "Do our ads work?",
  text: "The tour starts with views and money, then finds the people, days and hours that work best.",
  endTitle: "That is the whole dashboard", endText: "The page showed what the ads cost, who reacts to them, and when to run them.",
  stages: [
    { name: "Results and money", done: "Views, rates and budget." },
    { name: "People", done: "Age, gender and day." },
    { name: "Best time and ad", done: "Rates by ad, platform and hour." }],
  steps: ({ v, k, f, b, bar, pick, page, clear }) => [
    { stage: 0, at: k('refcard'), title: "How many people saw it", text: "340 thousand views, and what people did after them." },
    { stage: 0, at: k('refcard', 1), title: "The rates", text: "Engagement is clicks, shares and comments, divided by views.", why: "A rate compares small and big ads fairly." },
    { stage: 0, at: f('Platform'), title: "Choose a platform", text: "Pick Instagram. All numbers change.", act: pick('Platform', 'Instagram') },
    { stage: 1, at: k('tiles', 1), title: "Change the question", text: "The round buttons change what the two charts below show.", act: async (T) => { await T.click(b("Engagement Rate")); await T.wait(500); } },
    { stage: 1, at: k('bars'), title: "Which age reacts?", text: "The longest bar is the age group that reacts most.", why: "The next budget can go to this group." },
    { stage: 1, at: v('Impressions by country'), title: "Click a country", text: "Click one box to see only this country.", act: async (T) => { await T.click(bar("Impressions by country", "Canada")); await T.wait(600); } },
    { stage: 2, at: k('table'), title: "Which kind of ad?", text: "The table compares ad types on both platforms." },
    { stage: 2, at: k('line'), title: "The best hour", text: "The line shows the rate for each hour of the day.", why: "You know when to publish." },
    { stage: 2, at: k('table', 2), title: "The campaigns", text: "Each campaign with its platform and budget. Click a title to sort." }
  ]
});
