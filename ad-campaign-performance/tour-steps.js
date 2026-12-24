/* The guided tour of this report. The player is in _report-kit/tour.js. */
ReportTour({
  id: "ad-campaign-performance", title: "Do our ads work?",
  text: "The tour starts with views and money, then finds the people, days and hours that work best.",
  endTitle: "That is the whole dashboard", endText: "The report showed what the ads cost, who reacts to them, and when to run them.",
  stages: [
    { name: "Results and money", done: "Views, rates and budget." },
    { name: "People", done: "Age, gender and country." },
    { name: "Best time and ad", done: "Rates by hour, ad type and platform." }],
  steps: ({ v, cards, filters, open, b, tab, row, hit, press, filter, choose, clear, page }) => [
    { stage: 0, at: cards, title: "Results and money", text: "From 340 thousand views to 2 thousand purchases. The second row has the rates and the budget.", why: "A rate compares small and big ads fairly.", how: "New card visual with reference labels. The rates divide two measures, such as clicks / views." },
    { stage: 0, at: filters, title: "Choose a platform", text: "Open the filters and pick Instagram. All numbers change.", how: "The file has dropdown slicers on the page. For a panel: group them and use two bookmarks with Data off.", act: filter('Platform', 'Instagram') },
    { stage: 1, before: clear, at: () => document.querySelector('#sheet header [data-opt]'), title: "Change the question", text: "This list changes what the charts show: views, clicks, comments or rates.", how: "Field parameter with four measures. Three visuals use it, and a button slicer picks one.", act: choose('m', 'Comments') },
    { stage: 1, at: v('Comments by age'), title: "Which age reacts?", text: "The longest bar is the age group that writes the most comments.", why: "The next budget can go to this group.", how: "Bar chart with the field parameter as its value. The title is linked to the choice." },
    { stage: 1, at: tab('Audience and Reach'), tap: true, title: "Where are they?", text: "The second page shows the countries.", how: "In the file it is one long page. For two pages, use a page navigator." },
    { stage: 1, at: v('Comments by country'), title: "Click a country", text: "Click one box to see only this country.", how: "Treemap on the country of the user table.", act: hit('Comments by country', 'Canada') },
    { stage: 2, before: clear, at: v('CTR rate by ad type'), title: "Which kind of ad?", text: "The table compares the ad types on both platforms.", how: "Matrix: ad type in the rows, platform in the columns, and a second field parameter for the rate." },
    { stage: 2, before: page(0), at: v('CTR rate by hour'), title: "The best hour", text: "The line shows the rate for each hour of the day.", why: "You know when to publish.", how: "The calculated column HOUR(timestamp) is on the axis." },
    { stage: 2, at: v('Campaign budgets'), title: "The campaigns", text: "Each campaign with its platform and budget. Click a title to sort.", how: "Table visual. The budget comes from the campaign table through the ads." }
  ]
});
