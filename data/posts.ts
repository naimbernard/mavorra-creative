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
    title: "Ramadan 2027 will reward the brands that prepare for it",
    seoTitle: "Ramadan 2027 Marketing: Dates, Ideas and a Weekly Plan",
    description:
      "When Ramadan 2027 is expected, when your customers begin preparing, and a week by week plan for brands in the UK and the GCC that intend to do it well.",
    topic: "Ramadan 2027",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "Every year, on the first evening of Ramadan, a great many brands discover that it is Ramadan. A crescent appears on the logo, a discount appears in the caption, and within ten days the whole effort has been forgotten, chiefly by the people it was meant for.",
      },
      {
        type: "p",
        text: "The businesses that do well treat the season as seriously as their customers do. They decide early what they have to offer, they say it with some grace, and they are ready before anyone has to go looking for them.",
      },
      {
        type: "p",
        text: "**The dates:** Ramadan 2027 is expected to begin on Monday 8 February, with Eid Al Fitr expected on Wednesday 10 March, both subject to the sighting of the moon. To take part properly, have your plan agreed by the second week of January.",
      },
      { type: "h2", text: "Your customers begin long before the month does" },
      {
        type: "p",
        text: "Google’s research across the UAE, Saudi Arabia and Egypt found shoppers planning up to eight weeks ahead of the celebrations, which for 2027 meant the middle of December. A later Google study of the region found that one in five people start preparing three to four weeks before the month begins. This time, that falls between 11 and 18 January.",
      },
      {
        type: "p",
        text: "In 2023, those three countries made 193 million searches directly related to Ramadan. The figures describe the Middle East rather than Manchester, so a British business should read them as a guide to behaviour and not as a forecast. The lesson travels well all the same. By the time the month arrives, many of the decisions you hoped to influence have already been made.",
      },
      { type: "h2", text: "Four seasons inside a single month" },
      {
        type: "p",
        text: "Google divides the period into four phases, and your customer wants something different from you in each of them.",
      },
      {
        type: "list",
        items: [
          "**Preparation, before it begins.** Hosting, kitchens and the home. In Google’s 2021 data, searches for Ramadan decoration rose by 160%.",
          "**Excitement, as it begins.** Self care, greeting cards and offers.",
          "**Eid preparation.** Outfits, make up and gifts. Searches for Eid offers rose by 355%.",
          "**Eid itself.** Food delivery, grooming and the last of the gifts.",
        ],
      },
      {
        type: "p",
        text: "The skill lies in choosing. A furniture showroom has every reason to speak in the first phase and very little to add in the last, while a good barber should be saving the best of the budget for Eid. Claim the moment that belongs to you, and leave the others to the brands they suit.",
      },
      {
        type: "take",
        text: "Respect the month and people will remember you after it. If you have nothing worthwhile to offer this year, send a sincere greeting and keep your budget.",
      },
      { type: "h2", text: "A timetable worth keeping" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Now to 10 January.** Choose your phase and settle on one offer. Write down exactly whom it helps, and how.",
          "**11 to 17 January.** Produce the photography and film, and publish your page early enough for Google to find it.",
          "**18 January to 7 February.** Be useful. Guides, menus, opening hours and booking links belong here.",
          "**From 8 February.** Say less, and say it more calmly. Plan around the hours people are awake, before dawn and after sunset, instead of your usual schedule.",
          "**From around 22 February.** Turn to Eid: gifts, outfits, delivery deadlines and appointments.",
        ],
      },
      { type: "h2", text: "Where good taste shows" },
      {
        type: "list",
        items: [
          "Write **expected** beside every date until the moon has been sighted, and keep a second version of the artwork ready.",
          "Photograph people, food and family with care. An image of someone eating in daylight tells your audience that nobody checked.",
          "If you publish in Arabic, commission a native writer. A translation will read like one.",
          "Correct your opening hours, on Google and on your own website, before the first day.",
          "If you are giving to charity, name the charity and state the amount.",
        ],
      },
      { type: "h2", text: "The Mavorra standard" },
      {
        type: "p",
        text: "Seasonal work is unforgiving, because the date will not move for anyone. When Chef It Up 2 Go needed 1,000 printed pieces designed, produced and shipped to New Jersey against a fixed deadline, we delivered them [three days early](/work/chef-it-up-2-go). We work with businesses across the UK and the GCC, and we are currently building [FurHub](/work/furhub), a premium pet wellness app for Qatar.",
      },
      {
        type: "p",
        text: "If you want a Ramadan campaign that is thoughtful, beautifully made and finished on time, [speak to us now](/contact), while there is still time to do it properly.",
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
    title: "From April, good records become a managing agent’s best defence",
    seoTitle: "Service Charge Changes 2027: A Guide for Managing Agents",
    description:
      "What changes for landlords and managing agents in England on 1 April and 1 November 2027, explained in plain English, with five things to put in order now.",
    topic: "Property",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "It has long been possible to run a respectable block of flats on a spreadsheet, a shared inbox and one colleague who remembers everything. In 2027 the law stops making allowances for that arrangement.",
      },
      {
        type: "p",
        text: "**The short answer:** new service charge rules for homes in England arrive in two steps. From 1 April 2027 there are new rules on late costs, requests for information and legal costs. From 1 November 2027 private landlords must use a set form for every service charge demand and send leaseholders a yearly report. Social landlords have until 1 November 2028 for the forms, reports and accounts.",
      },
      {
        type: "p",
        text: "Much of the commentary has been written by lawyers for other lawyers. This is for the person who has to send the demands, answer the leaseholders and explain it all to the client.",
      },
      { type: "h2", text: "What changes on 1 April 2027" },
      {
        type: "list",
        items: [
          "**Costs billed late.** If a cost will not be demanded within 18 months of being incurred, you must give leaseholders a future demand notice in the official form, including the date by which you expect to demand it. Once the 18 months have passed, missing that date can mean the money is lost, unless you sent a revised notice in time.",
          "**Requests for information.** Leaseholders may ask for a set list of documents going back as far as six years. You have 30 days where the accounting period ended within the last 12 months, 60 days where it ended up to three years ago, and 90 days beyond that.",
          "**Legal costs.** In cases issued from this date, a landlord cannot recover litigation costs through the service charge unless a court or tribunal allows it.",
        ],
      },
      { type: "h2", text: "What changes on 1 November 2027" },
      {
        type: "list",
        items: [
          "**One official demand form.** Where a demand does not follow it, the parts of the lease dealing with late payment and non payment do not apply to that charge.",
          "**A yearly report**, due within one month of the end of the accounting period.",
          "**Yearly accounts.** Where at least four homes share the costs, a written statement of account and an accountant’s report are due within six months of the period ending.",
          "**A published list of administration charges**, again in an official form.",
        ],
      },
      {
        type: "p",
        text: "The detail that deserves your attention is the first deadline. The report and accounts rules cover any accounting period ending on or after 1 November 2027, so a building with a 31 December year end owes its first yearly report by 31 January 2028. One month is ample if the figures are already in order, and very little if they have to be found.",
      },
      {
        type: "p",
        text: "The penalties are real. A tribunal can order a landlord to put matters right within 14 days and to pay a leaseholder up to £5,000 in damages, and those damages cannot be passed back through the service charge.",
      },
      {
        type: "take",
        text: "Anyone can download a form. The agents who come out of this well will be able to complete it on the day it is due, with every figure already in its place.",
      },
      { type: "h2", text: "Five things to put in order this January" },
      {
        type: "list",
        ordered: true,
        items: [
          "List every building you manage beside its accounting year end. You will see at once which report falls due first.",
          "Find every cost more than 12 months old that has not yet been demanded. Those are the ones at risk.",
          "Answer one real information request and time it. If it takes longer than a day, repair the filing before April.",
          "Speak to your accountant about the new report now, before the rest of the profession has the same idea.",
          "Ask your software provider to confirm, in writing, the date on which the new forms will be ready.",
        ],
      },
      { type: "h2", text: "The Mavorra standard" },
      {
        type: "p",
        text: "We build software for people who manage property. [OneBlock by Mavorra](/systems), our property management platform, brings the work of four separate systems into one. Each building has a single place for its works, accounts, compliance and people, and every change is recorded with the time it was made. We think that is how a well run firm should operate, whatever the law requires.",
      },
      {
        type: "p",
        text: "If you would like to meet April with your house in order, [send us an enquiry with the size of your team](/systems) and we will come back to you with a price.",
      },
      {
        type: "p",
        text: "This article is general information about homes in England, correct on the date above. It is not legal advice and there are exceptions we have not listed, so please confirm your own position with a solicitor.",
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
    title: "How to become the business that ChatGPT and Google’s AI recommend",
    seoTitle: "How to Get Recommended by ChatGPT and Google AI",
    description:
      "What Google and OpenAI say about appearing in AI answers, which expensive advice you can safely ignore, and five improvements worth making this month.",
    topic: "AI search",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "Somewhere in your inbox there is probably an email from a stranger offering to get your company into ChatGPT. The service will have an impressive set of initials, usually AEO or GEO, and a monthly fee to match. Before you reply, read what the companies behind these tools have published themselves. It costs nothing, and it is a good deal more useful.",
      },
      {
        type: "p",
        text: "**The short answer:** there is no secret file and no special code. Let the AI tools read your website, keep your Google Business Profile complete, and publish work that only your business could have written.",
      },
      { type: "h2", text: "What Google tells you to ignore" },
      {
        type: "p",
        text: "Google has published a full guide to its AI results. Its position is that optimising for AI search is still SEO, and it names several things you do not need for Google Search:",
      },
      {
        type: "list",
        items: [
          "Special AI files such as llms.txt, which Google Search ignores.",
          "Breaking your pages into tiny pieces.",
          "Rewriting your content in a particular style for machines.",
          "Chasing artificial mentions of your business around the web.",
          "Special schema code for AI. Ordinary structured data is still worth having for normal search results.",
        ],
      },
      { type: "h2", text: "What earns the recommendation" },
      {
        type: "p",
        text: "Google is unusually direct here. It says that unique and useful content is likely to shape your presence in AI search more than any other suggestion in the guide, and it offers an example. Seven tips for first time buyers could have come from anyone. An honest account of why you waived the inspection, and what it saved you, could only have come from you.",
      },
      {
        type: "p",
        text: "ChatGPT has its own rules. OpenAI uses a crawler called OAI-SearchBot to find websites for its search answers, and a site that blocks it will not be shown in them, although a plain link may still appear. A separate crawler, GPTBot, gathers material for training. You are free to welcome one and refuse the other.",
      },
      {
        type: "take",
        text: "Cover the logo on your website and read the page aloud. If it could belong to any of your competitors, a machine has no reason to choose you, and neither does a customer.",
      },
      { type: "h2", text: "Five improvements worth making this month" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Read your robots.txt.** Type your web address followed by /robots.txt. If OAI-SearchBot or Googlebot appears beside the word Disallow, ask your developer why, and ask whether your hosting is blocking them as well.",
          "**Check the AI setting in Google Search Console.** Since August 2026 every website has been able to choose whether it appears in Google’s AI features. Make sure nobody has switched yours off.",
          "**Complete your Google Business Profile.** Google says it can help you appear in AI answers as well as ordinary results, so give it your services, your hours and photographs you are proud of.",
          "**Answer the five questions customers ask before they buy.** Answer them fully, with real figures, real examples and an opinion you are prepared to defend.",
          "**Ask the question your customer would.** Ask ChatGPT and Google for a business like yours in your area, then study the pages they link to.",
        ],
      },
      { type: "h2", text: "The Mavorra standard" },
      {
        type: "p",
        text: "No honest agency will guarantee you a place in an AI answer, and Google says plainly that meeting every requirement guarantees nothing. What a good agency can do is give these tools, and the people using them, something worth recommending: a clear position, pages written with real knowledge, and a website that is properly built underneath.",
      },
      {
        type: "p",
        text: "That was our work for [Synergy Human Factors](/work/synergy-human-factors), a specialist consultancy whose website was not reflecting the expertise behind the business. If yours is selling you short in the same way, [let us take a look](/contact).",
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
    title: "What a website should cost, and what a good one is worth",
    seoTitle: "How Much Does a Website Cost in the UK? 2027 Guide",
    description:
      "Published UK website prices, the reason two quotes for the same site can be thousands of pounds apart, and six questions that will tell you who deserves the work.",
    topic: "Websites",
    publishAt: "2026-12-25",
    body: [
      {
        type: "p",
        text: "Ask five companies to quote for the same website and you will receive five figures with almost nothing in common. It is tempting to conclude that somebody is being greedy. More often, each of them has priced a different thing, and nobody has thought to tell you which.",
      },
      {
        type: "p",
        text: "**The short answer:** UK web designers who publish their prices typically start at about £500 for a small business website and £1,470 for an online shop. Those are opening prices. A finished site, with the pages and features most businesses need, usually costs more.",
      },
      { type: "h2", text: "What the market charges" },
      {
        type: "p",
        text: "In October 2026 a web designer in Cardiff read the websites of 322 UK designers and agencies, and found that 262 of them published prices. These were the typical starting points:",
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
        text: "Two of the findings may surprise you. Freelancers and agencies listed the same typical starting price for a small business site, £550, and London was cheaper than the South East around it.",
      },
      {
        type: "p",
        text: "Bear in mind that the survey only counts people willing to show a price. The same guide puts a finished business website of 8 to 15 pages at £1,500 to £5,000, as a general market range, with a few hundred pounds a year on top for hosting, a domain and upkeep.",
      },
      { type: "h2", text: "Where the money goes" },
      {
        type: "list",
        items: [
          "**The words.** A low quote often assumes that you will write them. Many projects then wait for months while you try.",
          "**The design.** Filling in a template is quick. Working out what your customer needs to see first, and why, is the part you are paying for.",
          "**The photography and film.** Somebody has to make them, and visitors can tell when nobody did.",
          "**The function.** Bookings, payments, logins and links to your other software all take time to build and test.",
          "**The years afterwards.** Repairs, updates and backups are either in the price or waiting to surprise you.",
        ],
      },
      {
        type: "take",
        text: "A cheap website that has to be replaced was never cheap. A beautiful one that brings in nobody was never finished.",
      },
      { type: "h2", text: "Six questions that reveal who deserves the work" },
      {
        type: "list",
        ordered: true,
        items: [
          "Who owns the website, the domain and the content when we finish?",
          "Who writes the words and provides the photography?",
          "What will it cost me each year after launch?",
          "Can I change the text myself, without calling you?",
          "How will we know that it is working? The answer should mention enquiries, not only visits.",
          "May I see a site you built that is still live, and speak to its owner?",
        ],
      },
      { type: "h2", text: "What you should spend" },
      {
        type: "p",
        text: "Work backwards from a single customer. If a new customer is worth £300 to you, a £500 website has paid for itself after two of them. If a customer is worth £5,000, a weak website is costing you far more than an excellent one ever would.",
      },
      {
        type: "p",
        text: "There is an honest exception. If you are still testing an idea, use a simple website builder and put your money into finding customers. Come back when the website has become the thing holding you back.",
      },
      { type: "h2", text: "The Mavorra standard" },
      {
        type: "p",
        text: "At Mavorra, every visual decision has to trace back to a business reason, and if we cannot explain the reason, it does not ship. It is a demanding way to work, and it is the difference between a website that decorates a business and one that sells for it.",
      },
      {
        type: "p",
        text: "So put those six questions to us. We would be disappointed if you didn’t. Look through [our work](/work), then [tell us what your website needs to achieve](/contact), and we will tell you plainly what it takes.",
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
