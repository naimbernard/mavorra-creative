// ---------------------------------------------------------------------------
// BLOG: "The Fortnight"
// One numbered post every two weeks, shown on /blog. Add a post by adding an
// entry to `posts` below. No component changes needed.
//
// Scheduling: a post goes live by itself on `publishAt` (UK time, within about
// an hour). Until then it is hidden on the live site, but visible in local
// development and on Vercel preview deployments so it can be read first.
//
// Example:
//   {
//     slug: "short-search-friendly-title",
//     issue: 1,
//     title: "What the reader sees",
//     seoTitle: "What people type into Google",       // optional
//     description: "One or two sentences for Google and the blog page.",
//     topic: "Ramadan 2027",
//     publishAt: "2027-01-08",
//     youtubeId: "abc123def45",                       // optional video at the top
//     body: [
//       { type: "p", text: "Text with **bold** and [a link](/contact)." },
//       { type: "h2", text: "A section heading" },
//       { type: "list", items: ["One", "Two"] },
//       { type: "take", text: "Our own opinion, in one or two sentences." },
//     ],
//     sources: [{ label: "Where a fact came from", href: "https://…" }],
//   }
// ---------------------------------------------------------------------------

export type PostBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  /** The signature block: our own opinion, shown large under "Our take". */
  | { type: "take"; text: string }
  | { type: "image"; src: string; alt: string; width: number; height: number; caption?: string }
  | { type: "video"; youtubeId: string; title: string };

export interface Post {
  slug: string;
  issue: number;
  title: string;
  seoTitle?: string;
  description: string;
  /** Short label shown on the card. */
  topic: string;
  /** YYYY-MM-DD, goes live from midnight UK time. */
  publishAt: string;
  updatedAt?: string;
  youtubeId?: string;
  body: PostBlock[];
  sources?: { label: string; href: string }[];
}

/** Shown as the byline, and to Google as the author. */
export const blogAuthor = "Mavorra Creative";

export const posts: Post[] = [
  {
    slug: "ramadan-2027-marketing-plan",
    issue: 4,
    title: "Ramadan 2027 starts in February. The planning starts now.",
    seoTitle: "Ramadan 2027 Marketing: Dates, Ideas and a Weekly Plan",
    description:
      "When Ramadan 2027 is expected, when people start preparing, and a week by week marketing plan for businesses in the UK and the GCC.",
    topic: "Ramadan 2027",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "**The short answer:** Ramadan 2027 is expected to begin on Monday 8 February, with Eid Al Fitr expected on Wednesday 10 March. Both depend on the sighting of the moon. If you want to be part of it, your plan should be agreed by the second week of January.",
      },
      {
        type: "p",
        text: "Most brands treat Ramadan like a sale with a crescent moon on it. The artwork goes up on day one, the discount goes out, and by week two everyone has stopped looking. The people you wanted to reach made their plans weeks earlier.",
      },
      { type: "h2", text: "When people actually start preparing" },
      {
        type: "p",
        text: "Google’s research across the UAE, Saudi Arabia and Egypt found that shoppers start planning up to eight weeks before the celebrations. For 2027, eight weeks before was the middle of December. In a later Google study of the region, one in five people said they start preparing three to four weeks before, which this time means 11 to 18 January.",
      },
      {
        type: "p",
        text: "The scale is hard to ignore. Google counted 193 million searches directly about Ramadan across those three countries in 2023. Those figures are from the Middle East, not the UK, so use them as a guide to behaviour rather than a forecast for your high street.",
      },
      { type: "h2", text: "It is four moments, not one month" },
      {
        type: "p",
        text: "Google splits the season into four phases, and people look for different things in each one:",
      },
      {
        type: "list",
        items: [
          "**Preparation, before it begins.** Hosting, kitchens and the home. In Google’s 2021 data, searches for Ramadan decoration rose 160%.",
          "**Excitement, as it begins.** Self care, greeting cards and offers.",
          "**Eid preparation.** Outfits, make up and gifts. Searches for Eid offers rose 355%.",
          "**Eid itself.** Food delivery, grooming and last minute gifts.",
        ],
      },
      {
        type: "p",
        text: "One campaign cannot do all four jobs. A furniture shop belongs in the first phase. A barber belongs in the last one. Pick the moment that is honestly yours.",
      },
      {
        type: "take",
        text: "If your brand has nothing useful to offer during Ramadan, a respectful greeting is enough. A forced campaign does more damage than silence.",
      },
      { type: "h2", text: "The plan, week by week" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Now to 10 January.** Choose one phase and one offer. Write down who it helps and how.",
          "**11 to 17 January.** Shoot your photos and video, and get your page live so Google has time to find it.",
          "**18 January to 7 February.** Publish the helpful content: guides, menus, opening hours, booking links.",
          "**8 February to the end of the month.** Post less and make it calmer. Think about the hours people are awake, before dawn and after sunset, instead of your usual schedule.",
          "**From around 22 February.** Move to Eid: gifts, outfits, delivery deadlines and bookings.",
        ],
      },
      { type: "h2", text: "What to get right" },
      {
        type: "list",
        items: [
          "Say **expected** next to every date until the moon is sighted, and have a second version of your artwork ready.",
          "Show people, food and family with care. Do not show someone eating in daylight during the fast.",
          "If you publish in Arabic, have a native speaker write it, not just translate it.",
          "Change your opening hours on Google and on your website before the first day.",
          "If you say you are giving to charity, say who receives it and how much.",
        ],
      },
      {
        type: "p",
        text: "We work with businesses in the UK and the GCC, and we are currently building [FurHub](/work/furhub), a pet wellness app for Qatar. If you want a Ramadan campaign that is ready on time, [tell us what you are planning](/contact).",
      },
    ],
    sources: [
      {
        label: "Gulf News: expected dates for Ramadan and Eid Al Fitr 2027",
        href: "https://gulfnews.com/uae/ramadan/when-is-ramadan-2027-the-expected-date-moon-sighting-and-eid-explained-1.500630523",
      },
      {
        label: "Think with Google: the four phases of Ramadan (UAE, Saudi Arabia and Egypt, 2021 data)",
        href: "https://business.google.com/en-all/think/consumer-insights/ramadan-celebration-2022-seasonal-calendar/",
      },
      {
        label: "Think with Google: Ramadan search and shopping behaviour (Middle East and North Africa, 2023 data)",
        href: "https://business.google.com/en-all/think/consumer-insights/ramadan-2024-retail-marketing-tips/",
      },
    ],
  },
  {
    slug: "service-charge-changes-2027",
    issue: 3,
    title: "Service charge rules change in April. Your spreadsheet is not ready.",
    seoTitle: "Service Charge Changes 2027: A Guide for Managing Agents",
    description:
      "What changes for landlords and managing agents in England on 1 April and 1 November 2027, in plain English, with a checklist to start now.",
    topic: "Property",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "**The short answer:** new service charge rules for homes in England arrive in two steps. On 1 April 2027 there are new rules on late costs, information requests and legal costs. On 1 November 2027 private landlords must use a set form for every service charge demand, and send leaseholders a yearly report. Social landlords have until 1 November 2028 for the forms, reports and accounts.",
      },
      {
        type: "p",
        text: "Most of the coverage is written by lawyers for lawyers. This is the version for the person who has to send the demands.",
      },
      { type: "h2", text: "What changes on 1 April 2027" },
      {
        type: "list",
        items: [
          "**Costs you will bill late.** If you will not demand a cost within 18 months of it being incurred, you need to give leaseholders a future demand notice in the official form. It includes the date you expect to send the demand. Once you are past the 18 months, missing that date can mean you cannot recover the money, unless you sent a revised notice in time.",
          "**Requests for information.** Leaseholders can ask for a set list of documents, going back up to six years. You have 30 days if the accounting period ended in the last 12 months, 60 days if it ended up to three years ago, and 90 days if it is older.",
          "**Legal costs.** For cases issued from this date, a landlord cannot put their litigation costs through the service charge unless a court or tribunal allows it.",
        ],
      },
      { type: "h2", text: "What changes on 1 November 2027" },
      {
        type: "list",
        items: [
          "**One official demand form.** If a demand does not follow it, the parts of the lease about late payment or non payment do not apply to that charge.",
          "**A yearly report.** It is due within one month of the end of the accounting period.",
          "**Yearly accounts.** Where at least four homes share the costs, a written statement of account and an accountant’s report are due within six months of the period ending.",
          "**A published list of administration charges**, also in an official form.",
        ],
      },
      {
        type: "p",
        text: "The report and accounts rules cover any accounting period that ends on or after 1 November 2027. So if your year ends on 31 December, your first yearly report is due by 31 January 2028. That is not much time if the figures live in four different places.",
      },
      {
        type: "p",
        text: "A tribunal can order a landlord to put things right within 14 days, and to pay a leaseholder up to £5,000 in damages. Those damages cannot be added back on to the service charge.",
      },
      {
        type: "take",
        text: "The forms are the easy part. The hard part is having every invoice, date and contractor in one place, so the form can be filled in on time.",
      },
      { type: "h2", text: "What we would do in January" },
      {
        type: "list",
        ordered: true,
        items: [
          "List every building you manage with its accounting year end. That tells you which report is due first.",
          "Find every cost that is more than 12 months old and has not been demanded yet. Those are the ones at risk.",
          "Time yourself answering one real information request. If it takes more than a day, fix the filing before April.",
          "Speak to your accountant now about the new report. Everyone else will be calling them in the autumn.",
          "Ask your software provider for a date, in writing, when the new forms will be ready.",
        ],
      },
      {
        type: "p",
        text: "We build software for property teams, so we have a view on how this should be organised. If you are running buildings from spreadsheets and inboxes, [have a look at our property management system](/systems) and send us an enquiry.",
      },
      {
        type: "p",
        text: "This is general information for homes in England, correct on the date above. It is not legal advice, and there are exceptions we have not listed, so check your own position with a solicitor.",
      },
    ],
    sources: [
      {
        label: "The Service and Administration Charges (England) Regulations 2026, including the official forms",
        href: "https://www.legislation.gov.uk/uksi/2026/1190/made",
      },
      {
        label: "Commencement No. 4 Regulations 2026: the start dates",
        href: "https://www.legislation.gov.uk/uksi/2026/1128/made",
      },
      {
        label: "Leasehold and Freehold Reform Act 2024, section 55: service charge demands",
        href: "https://www.legislation.gov.uk/ukpga/2024/22/section/55",
      },
      {
        label: "Leasehold and Freehold Reform Act 2024, section 56: accounts and annual reports",
        href: "https://www.legislation.gov.uk/ukpga/2024/22/section/56",
      },
      {
        label: "Leasehold and Freehold Reform Act 2024, section 58: enforcement and damages",
        href: "https://www.legislation.gov.uk/ukpga/2024/22/section/58",
      },
    ],
  },
  {
    slug: "get-recommended-by-chatgpt-and-google-ai",
    issue: 2,
    title: "How to get your business recommended by ChatGPT and Google’s AI",
    seoTitle: "How to Get Recommended by ChatGPT and Google AI",
    description:
      "What Google and OpenAI actually say about showing up in AI answers, what you can ignore, and five jobs worth doing this month.",
    topic: "AI search",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "**The short answer:** there is no secret file and no magic code. Make sure the AI tools are allowed to read your website, keep your Google Business Profile complete, and publish things only your business could have written.",
      },
      {
        type: "p",
        text: "You have probably had the email by now. Someone is offering to get you into ChatGPT with a new service called AEO or GEO. Before you pay for it, read what the companies running these tools say themselves.",
      },
      { type: "h2", text: "What Google says you can ignore" },
      {
        type: "p",
        text: "Google has published a guide to its AI results. It says that optimising for AI search is still SEO, and it lists things you do not need for Google Search:",
      },
      {
        type: "list",
        items: [
          "Special AI files such as llms.txt. Google Search ignores them.",
          "Chopping your pages into tiny pieces.",
          "Rewriting your content in a special way for AI.",
          "Chasing fake mentions of your business around the web.",
          "Special schema code just for AI. Normal structured data is still worth having for ordinary search results.",
        ],
      },
      { type: "h2", text: "What does make a difference" },
      {
        type: "p",
        text: "Google says that unique, useful content is likely to influence your presence in AI search more than anything else in its guide. Its own example is telling. A list of seven tips for first time buyers is something anyone could write. A story about why you waived the inspection and saved money is not.",
      },
      {
        type: "p",
        text: "ChatGPT works separately. OpenAI uses a crawler called OAI-SearchBot to find websites for its search answers. If your site blocks it, you will not be shown in those answers, although a plain link to you can still appear. It is a different crawler from GPTBot, which collects content for training. You can allow one and block the other.",
      },
      {
        type: "take",
        text: "If a page on your website could belong to any of your competitors, an AI has no reason to pick you. Swap the logo. If it still makes sense, rewrite it.",
      },
      { type: "h2", text: "Five jobs for this month" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Check your robots.txt.** Type your web address followed by /robots.txt. If you see OAI-SearchBot or Googlebot next to the word Disallow, ask your developer why. Ask them to check that your hosting is not blocking them too.",
          "**Check the AI setting in Google Search Console.** Since August 2026 every website can choose whether to appear in Google’s AI features. Make sure nobody has switched yours off.",
          "**Finish your Google Business Profile.** Google says it can help you show up in AI answers as well as normal results. Services, hours, photos, all of it.",
          "**Write down the five questions customers ask you before they buy.** Answer each one properly, with real numbers, real examples and your own opinion.",
          "**Ask the question yourself.** Ask ChatGPT and Google for a business like yours in your area. See who comes up and read the pages they link to.",
        ],
      },
      {
        type: "p",
        text: "Nobody can promise you a place in an AI answer. Google says that meeting every requirement still does not guarantee it. Be careful with anyone who tells you otherwise, and that includes agencies like us.",
      },
      {
        type: "p",
        text: "If you want a straight answer on how your website looks to these tools today, [ask us to take a look](/contact).",
      },
    ],
    sources: [
      {
        label: "Google: optimizing your website for generative AI features on Google Search",
        href: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
      },
      {
        label: "Google: the new Search Console control for AI features",
        href: "https://blog.google/products-and-platforms/products/search/new-opportunities-control-and-insights-for-website-owners/",
      },
      {
        label: "OpenAI: its crawlers and what each one does",
        href: "https://developers.openai.com/api/docs/bots",
      },
    ],
  },
  {
    slug: "how-much-does-a-website-cost-uk",
    issue: 1,
    title: "How much should a website cost? Less than some quote, more than you hoped.",
    seoTitle: "How Much Does a Website Cost in the UK? 2027 Guide",
    description:
      "Real published UK website prices, why two quotes for the same site can be thousands apart, and six questions to ask before you pay anyone.",
    topic: "Websites",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "**The short answer:** UK web designers who publish their prices typically start at about £500 for a small business website and £1,470 for an online shop. Those are starting prices. A finished site with the pages and features most businesses need usually costs more.",
      },
      {
        type: "p",
        text: "Ask five people for a quote and you will get five numbers that seem to have nothing to do with each other. That is not always someone trying it on. They are often pricing five different things.",
      },
      { type: "h2", text: "What people are charging" },
      {
        type: "p",
        text: "In October 2026 a web designer in Cardiff checked the websites of 322 UK designers and agencies, and 262 of them showed prices. These were the typical starting points:",
      },
      {
        type: "list",
        items: [
          "**Single page website:** £360",
          "**Small business website:** £500, with the middle half between £400 and £940",
          "**Online shop:** £1,470, with the middle half between £840 and £2,500",
          "**Bespoke or larger website:** £2,000, with the middle half between £1,300 and £3,500",
          "**Pay monthly website:** £50 a month",
        ],
      },
      {
        type: "p",
        text: "Two things surprised us. Freelancers and agencies listed the same typical starting price for a small business site, £550. And London was not the most expensive place, the South East was.",
      },
      {
        type: "p",
        text: "Remember that this only counts people willing to show a price. The same guide puts a finished business website of 8 to 15 pages at £1,500 to £5,000, as a general market range. Budget a few hundred pounds a year on top for hosting, your domain and upkeep.",
      },
      { type: "h2", text: "Why the quotes are so far apart" },
      {
        type: "list",
        items: [
          "**Who writes the words.** Cheap quotes usually assume you will. Then the project stops for three months while you try.",
          "**Template or design.** One is filling in a layout. The other is working out what your customer needs to see first.",
          "**Photos and video.** Someone has to make them.",
          "**What it has to do.** Bookings, payments, logins and links to your other software all take time to build and test.",
          "**What happens after launch.** Fixes, updates and backups are either in the price or they are a surprise.",
        ],
      },
      {
        type: "take",
        text: "The most expensive website is the cheap one you pay for twice. The second most expensive is the beautiful one that never brings in an enquiry.",
      },
      { type: "h2", text: "Six questions to ask before you pay" },
      {
        type: "list",
        ordered: true,
        items: [
          "Who owns the website, the domain and the content when we finish?",
          "Who writes the words and provides the photos?",
          "What will it cost me every year after launch?",
          "Can I change the text myself, without calling you?",
          "How will we know if it is working? Ask for enquiries, not visits.",
          "Can I see a site you built that is still live, and speak to the owner?",
        ],
      },
      { type: "h2", text: "So what should you spend?" },
      {
        type: "p",
        text: "Work backwards from one customer. If a new customer is worth £300 to you, a £500 site needs two of them to pay for itself. If a customer is worth £5,000, a weak website is costing you far more than a good one would.",
      },
      {
        type: "p",
        text: "If you are just starting out and testing an idea, use a simple website builder and spend the money on finding customers. Come back when the website is what is holding you back. When it is, [tell us what you need it to do](/contact) and we will give you a clear price, or have a look at [our work](/work) first.",
      },
    ],
    sources: [
      {
        label: "Web Cardiff: UK website price index, October 2026 (262 designers)",
        href: "https://webcardiff.co.uk/website-pricing-guide/",
      },
    ],
  },
];
