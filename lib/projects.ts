export interface ProjectImage {
  url: string
  // `alt` is written here, from looking at the images. There is nothing
  // upstream to derive it from and nothing to check it against by machine —
  // see "Alt text describes the frame" in lib/sources/README.md for the rule
  // it is written to, and `npm run check:alt` for the part of that rule a
  // program can hold.
  //
  // It is for screen readers and is deliberately excluded from the generated
  // section of lib/edwin-context.md, so the chat never quotes it back.
  alt: string
}

/** A rail and sampler thumbnail. NO `alt`, and that is the whole point of the
 *  type existing.
 *
 *  ── WHY THIS IS NOT A ProjectImage ────────────────────────────────────────
 *  These thumbnails are DECORATIVE, decided twice and written down twice:
 *  sidebar.tsx and project-sampler.tsx both hard-code `alt=""`, and the
 *  sampler's comment gives the reason — "the client and subtitle below name
 *  the project, so alt="" keeps a screen reader from hearing it three times".
 *  scripts/check-alt.mjs exempts the field on the same grounds.
 *
 *  It was `ProjectImage` anyway, so `alt` was required, so six projects
 *  carried 19-29 word descriptions of their thumbnails. Roughly 140 words,
 *  reviewed and maintained, read by nothing — both call sites ignore the field
 *  entirely. Two comments and a gate exemption all said "decorative" while the
 *  data said otherwise, and nothing could tell.
 *
 *  A TYPE IS THE RIGHT INSTRUMENT HERE. Writing alt on a preview is now a
 *  compile error rather than a lint finding, and `tsc` is a better gate than
 *  check:alt: it cannot be skipped, it names the line, and it runs on every
 *  build already. */
export interface PreviewImage {
  url: string
}

export interface Project {
  slug: string
  client: string
  // `projectTitle` is the case study's own name, authored here. It is not an
  // employer and not a client — resume.txt names employers, `client` names
  // clients, and neither is a title for the work.
  projectTitle: string
  // `railSubtitle` is the short label for the sidebar rail, authored here.
  //
  // Used by the rail ONLY. `projectTitle` remains the project's name
  // everywhere else — the chat's project card and the generated Projects
  // section of edwin-context.md. Do not substitute one for the other.
  railSubtitle: string
  tagline: string
  // `role` follows the EMPLOYMENT ROWS of lib/sources/resume.txt, kept in
  // agreement with LinkedIn. It is the one field on Project sourced outside
  // this file.
  //
  // ⚠ THE ROWS, NOT THE SUMMARY, AND ONE ROW DIVERGES ON PURPOSE. resume.txt's
  // FutureFit row reads "Product Builder"; this file says "Lead Product
  // Designer" for that project.
  //
  // (A REVERSAL, 19 December. This comment quoted the row as "Designer & AI
  // Builder" after the résumé changed it to "Product Builder" in c1514a9 (25
  // November), and that was decided, not missed: the commit left this file
  // and vibe-projects.ts "untouched, comments included", because the
  // positioning/record split held and the `role` VALUES were unaffected.
  // Edwin reversed that call: a comment quoting the résumé wrongly is drift
  // whatever the reason it was left, so the quote now matches the row. The
  // split itself is unchanged, and so is `role`.) Both are true and they answer different
  // questions. The resume row is POSITIONING — what Edwin does, on the
  // document whose job is positioning. This field is a RECORD of what he was
  // hired as, and it renders in a rail beside six other roles that are all
  // real titles, where a self-description would read as a different kind of
  // thing.
  //
  // Written down because an undocumented split is indistinguishable from
  // drift, and the next audit would reconcile it without knowing why. The
  // matching note is at the FutureFit row in resume.txt.
  //
  // `roleDescription` opens by restating the title, so the two have to agree.
  // They have disagreed before — a card reading Senior above a body reading
  // Lead, a few blocks apart in the same conversation.
  role: string
  status: "live" | "wip"
  previewImage: PreviewImage
  images: ProjectImage[]

  /** Headed prose sections, in render order. OPTIONAL and read by ONE flow.
   *
   *  WHEN A SECTION EARNS ITS WAY IN. The five copy fields below are the
   *  vocabulary of a design case study: a challenge, what was at stake, the
   *  decision, the impact. A section belongs here only when the entry is not
   *  that shape — when it is describing a system rather than arguing a design
   *  decision, and the reader needs the parts in an order the five fields
   *  cannot express.
   *
   *  It is NOT where prose goes when a field feels full. Adding a section
   *  because `challenge` got long is how a shared vocabulary turns into a free
   *  text area, and the seven projects would stop being comparable to each
   *  other. Today exactly one entry uses it; if a second wants it, the
   *  question to ask first is whether the five fields really failed.
   *
   *  `image` entries carry an index into `images`, and they sit in the
   *  paragraph list at the point they should render. Placement is DATA rather
   *  than logic on purpose: the vibe flow used to derive it from paragraph
   *  counts, which meant adding a sentence silently moved a screenshot. */
  sections?: {
    heading?: string
    paragraphs: (string | { image: number })[]
  }[]

  // Traditional case-study fields — used by all 7 projects.
  challenge?: string
  impacts?: string[]
  roleDescription?: string
  atStake?: string
  decision?: string
}

// The one field on Project sourced outside this file. scripts/build-context.mjs
// reads it to annotate the generated section, so the sourcing travels with the
// output instead of living only here.
//
// It was REPO_AUTHORED_FIELDS, listing the three fields that did not trace to
// the Framer CMS export. Once that export went, "does not trace to
// lib/sources/" became true of nearly every field on this type, and a list of
// three read as if the rest were sourced. Inverted rather than extended: one
// name, and it is accurate.
export const SOURCED_FIELDS = { role: "lib/sources/resume.txt" } as const

export const projects: Project[] = [
  {
    slug: "ai-workforce-development",
    client: "FutureFit AI",
    projectTitle: "Career Path Visualization",
    railSubtitle: "AI Workforce Development",
    tagline:
      "I design AI products for a workforce platform serving businesses and governments. Path Visualization shows how roles connect and where they can lead.",
    role: "Lead Product Designer",
    // "live" because it is. Path Visualization shipped to production on
    // 2026-03-31; this said "wip" against copy written in the past tense about
    // work that is out in the world.
    //
    // ⚠ AND IT IS NOT DEAD DATA, WHICH IS WHY THIS MATTERED. No component
    // reads it — grepped across app, components, hooks and lib — so it looks
    // inert. But scripts/build-context.mjs emits it into lib/edwin-context.md
    // as "**Status:** Work in progress", and that file IS the chat's reference
    // document. A visitor asking about this project was being told the work was
    // unfinished, five months after it shipped.
    //
    // The lesson is the field's, not this project's: "nothing renders it" is
    // not the same question as "nothing reads it". Check the generated context
    // before calling a field unused.
    status: "live",
    // ALL THREE IMAGES WERE REPLACED, AND ALL THREE ALT STRINGS WENT WITH
    // THEM. The previous set showed a dark Career Explorer chat and a dark job
    // detail; these show the light career-paths graph and the light role
    // detail. The old alt was authored and accurate — to screens that are no
    // longer here. A correct-sounding description of an image that is not on
    // the page is worse than none, because nothing about it reads as
    // unfinished, so it went empty rather than being kept. Both have since been
    // written against the images that are actually here.
    //
    // New filenames rather than overwrites: the old ones had been fetched, and
    // a dev server that predates the swap will keep serving the old bytes for
    // the same URL. See DESIGN.md, Photography — "Replacing an image in place".
    previewImage: {
      url: "/framer/ai-workforce-development/preview-image.webp",
    },
    images: [
      {
        url: "/framer/ai-workforce-development/career-paths-graph.webp",
        alt: "Explore Career Paths: a search for software engineer, with a graph linking entry-level, mid-level and senior roles by orange entry points, green lateral moves and blue progression paths.",
      },
      {
        url: "/framer/ai-workforce-development/role-detail.webp",
        // THE FOUR STAT CARDS ARE NAMED, NOT QUOTED, and that is deliberate
        // twice over. They read $100,000-$140,000, +14%, 24,500+ and 3-5
        // Years, all legible in the frame.
        //
        // They are not the frame's headline fact — generic labour-market data
        // on a demo screen is not a claim this site makes, so clause 3 does
        // not reach them.
        //
        // And this file is check:numbers' HAYSTACK. See the note at the alt
        // rule in lib/sources/README.md: a figure written here becomes
        // evidence that can back a figure in voice.md or resume.txt.
        alt: "Software Engineer role detail: about, education, skill tags and a Coursera course, beside cards for median salary, annual growth rate, job openings and experience required.",
      },
    ],
    // ── THE SOURCE DOC'S NUMBERS ARE TARGETS. NONE OF THEM IS A RESULT. ──
    //
    // This entry is written from an internal one-pager that carries a metrics
    // plan. Every figure in it was written BEFORE launch, and the doc's own
    // headings say so — "Success (WIP)" and "Metrics (WIP)". They are listed
    // here so a later edit checks itself against this note rather than against
    // memory.
    //
    //   70%    TARGET — first-time jobseekers engaging at least once.
    //   >= 4.0 TARGET — average satisfaction, via an in-product rating prompt.
    //   16%    NOT THIS FEATURE'S NUMBER AT ALL. It is the platform-wide
    //          career-path selection rate that already existed, recorded as
    //          the baseline Path Visualization would be measured against.
    //          Promoting it to an impact would credit the feature with the
    //          number it was built to move — a different error from quoting a
    //          target, and an easier one to make, because 16% already reads
    //          like a result.
    //
    // The north-star metric carries no figure at all. It reads "meaningfully
    // higher rate", which is a direction.
    //
    // THIS WOULD BE THE THIRD TIME. The 73% removed from voice.md was never in
    // the Christensen report; the 75% was our own arithmetic across a report
    // that publishes two other 75%s saying different things. Both are recorded
    // at the accessibility answer in voice.md. A target promoted to a result is
    // that same failure with a different source, and this source makes it
    // easier: the numbers are specific, confident, and in a table.
    //
    // `impacts` IS ABSENT RATHER THAN EMPTY — the field is deleted, so
    // buildProjectBodyBlocks omits the block the way it does for ai-investing.
    // The placeholder that used to live here, "work in progress; coming soon.",
    // was the only one on the site. It rendered rather than being skipped
    // because impacts?.length was 1, so the reveal shipped for months with a
    // Key impacts block whose content was an apology for itself.
    //
    // WHAT WOULD FILL IT: post-launch event data, pulled and cleared for
    // publication. Adoption (unique users who ran a search) and interaction
    // depth (sessions with 3+ role clicks) are the clean ones. A cohort
    // comparison against the 16% baseline is NOT — it measures people who
    // chose to use the feature against people who did not, so it reports
    // self-selection as much as design.
    challenge:
      "Jobseekers, students, and career switchers could find individual roles, but they couldn't see how those roles connected. The platform didn't show what could come next, which moves were lateral, or how someone might progress over time.\n\nWe had career pages and job listings, but neither answered a more fundamental question: if I start here, where can I go next?",
    atStake:
      "FutureFit works with governments and workforce organizations that need to help people understand not just what jobs are available, but where those jobs can lead. Career pathways came up consistently in demos.",
    decision:
      "The obvious search model was careers, since the product already organized around roughly 800 of them. I chose roles instead, giving us roughly 6,000 possible starting points. Careers made for a cleaner graph, but fewer meaningful connections. Roles were more complex, but that was where the useful relationships existed.\n\nFor v1, I limited the graph to roles within a single career instead of showing every adjacent path. Showing more wasn't necessarily more useful. The goal was to make the next move easier to understand.",
    roleDescription:
      "Lead Product Designer. I designed Path Visualization end to end, including its production UI.",
  },
  {
    slug: "retail-banking",
    client: "Meridian",
    projectTitle: "Mobile Banking Redesign",
    railSubtitle: "Retail Banking",
    // ── "BETA TEST WITH 546 USERS" IS DELIBERATELY NOT IN THIS ENTRY ───────
    // It is a real figure from the deck — slide 18's headline — and it was
    // proposed for this project's copy and DECLINED. Written here because
    // this is where the next person would come to add it.
    //
    // It is already stated twice, and both statements reach a visitor. The
    // deck source lib/sources/meridian-case-study.txt carries it verbatim, so
    // scripts/build-context.mjs puts it in the model's prompt; and slide 18's
    // alt in lib/case-study-deck.ts now carries it, so a screen-reader user
    // gets it too. That gap in the alt was the actual defect, and it is fixed.
    //
    // A THIRD STATEMENT WOULD BUY NOTHING AND COST DRIFT. Three copies of one
    // figure across three files is the exact shape NAMED_FACTS exists to
    // catch — and check:numbers cannot even see this one: 546 is a bare
    // integer, and the FIGURE pattern matches percentages and thousands
    // separators only. It would need its own NAMED_FACTS entry to be held at
    // all, for a fact nobody is currently missing.
    //
    // It is also a different KIND of claim from the two in the tagline below.
    // 370,000 and $26 billion are the product's reach; 546 is the size of a
    // test. Set beside them it reads as a smaller number of the same sort.
    tagline:
      "I led the end-to-end redesign of Meridian Credit Union apps which now serves over 370,000 customers and supports over $26 billion in managed assets.",
    role: "Senior Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/retail-banking/preview-image.png",
    },
    // JPEG, not lossless WebP, PERMANENTLY. The originals are not available
    // and converting changes nothing served — DESIGN.md § Photography, "The
    // exception: Meridian's five JPEGs, permanently".
    images: [
      {
        url: "/framer/retail-banking/image-1.jpg",
        alt:
          "Accounts home with tabs for All, Deposits, Investing and Borrowing, a total deposits card, and a chequing account balance.",
      },
      {
        url: "/framer/retail-banking/image-2.jpg",
        alt:
          "Bill payment flow across 3 screens: the biller list, the payment form with Now, Later and Ongoing scheduling options, and the confirmation.",
      },
      {
        url: "/framer/retail-banking/image-3.jpg",
        alt:
          "Chequing account detail on the Summary tab, showing balance, account type, interest rate and direct deposit details.",
      },
      {
        url: "/framer/retail-banking/image-4.jpg",
        alt:
          "Money transfer flows: an Interac e-Transfer with amount and security question, transfers between linked accounts including an external bank, and the transfers menu.",
      },
      {
        url: "/framer/retail-banking/image-5.jpg",
        alt:
          "Cheque deposit with camera capture, and the price-matching feature: receipt scanning onboarding with partner retailers, and a receipts list tracking submitted purchases.",
      },
    ],
    challenge:
      "User reviews for the Meridian app cited poor user experience, UI, and lack of key features, such as investing and borrowing/credit cards. Without a major redesign, Meridian would lose users to competitors with better digital experiences.",
    impacts: [
      "Within the first month of launch, the redesigned app received overwhelming positive user reviews in the app store.",
      "Meridian Credit Union adopted the new design across its entire ecosystem.",
    ],
    roleDescription:
      "Senior product designer. I created a new design system and pushed for 2 controversial additions: a price-matching feature and animations on positive actions like deposits and bill payments.",
    atStake:
      "Stakeholders wanted to keep the conservative look and feel of the old app, but we ran the risk of losing users due to a poor app experience.",
    decision:
      "Price-matching gave younger, price-conscious users a desirable money-saving tool and reason to engage with the app beyond basic transactions. Animations created an engaging experience tailored for our target demographic.",
  },
  {
    slug: "ai-investing",
    client: "Coinley AI",
    projectTitle: "AI Crypto Investing App",
    railSubtitle: "AI Investing",
    tagline:
      "I helped build and release the MVP for a crypto investing platform on the App Store.",
    role: "Lead Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/ai-investing/preview-image.png",
    },
    images: [
      {
        url: "/framer/ai-investing/image-1.png",
        alt:
          "Wallet home listing 4 cryptocurrency holdings under a combined total, each with its dollar value and quantity.",
      },
      {
        url: "/framer/ai-investing/image-2.png",
        alt:
          "Conversational investing across 3 screens: asking the assistant to check finances, typing a reply, and placing a $5,250 investment in IOTA after the assistant offers to send an analysis.",
      },
      {
        url: "/framer/ai-investing/image-3.png",
        alt:
          "Bitcoin holding detail with current price, weekly change, and a dated activity list of sent, bought, sold, requested and traded transactions marked pending or complete.",
      },
      {
        url: "/framer/ai-investing/image-4.png",
        alt:
          "The marketing site on a laptop and the same site on a phone, headlined \"A personal broker for cryptocurrency\", with an App Store link and screenshots of the chat.",
      },
    ],
    challenge:
      "Traditional investing platforms overwhelm beginners with complex interfaces and workflows. We wanted to make investing accessible through conversational AI.",
    // No impacts for this row. What exists for this project is learnings, and
    // learnings are not impacts — an impact is an outcome the work produced,
    // and relabelling one as the other would put a claim on the page that
    // nobody made. The block is absent rather than filled.
    roleDescription:
      "Lead Product Designer. I designed a chat-based interface for users to receive investment advice.",
    atStake:
      "A regular crypto app wouldn't differentiate Coinley in the beginner market they were targeting. But introducing AI agents for investment advice was risky as users might not trust AI to guide financial decisions.",
    decision:
      "First-time crypto investors have to learn investing basics, blockchain concepts, candlestick charts, and data interpretation all at once. They needed a tutor to guide them through the process. I designed the AI as a conversational agent to make investing feel accessible rather than intimidating.",
  },
  {
    slug: "live-selling",
    client: "Complex NTWRK",
    projectTitle: "Live Selling & Auction Experience",
    railSubtitle: "Live Selling",
    tagline: "I led the end-to-end design of a live-selling and auction experience.",
    role: "Lead Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/live-selling/preview-image.png",
    },
    images: [
      {
        url: "/framer/live-selling/image-1.png",
        alt:
          "Live shopping screen combining the seller's video, viewer comments, the item on offer, a countdown and bid buttons.",
      },
      {
        url: "/framer/live-selling/image-2.png",
        alt:
          "Custom bid entry sliding over the live stream, showing the current bid, a typed higher amount, and a numeric keypad.",
      },
      {
        url: "/framer/live-selling/image-3.png",
        alt:
          "Product catalogue panel over the live stream, split into auction and buy-now tabs, with sneaker cards labelled current or upcoming.",
      },
      {
        url: "/framer/live-selling/image-4.png",
        alt:
          "Tagging a friend in the live chat with an autocomplete list, a shipping costs and handling time breakdown, and a billing and shipping summary.",
      },
    ],
    challenge:
      "Users were window-shopping but not buying. Engagement was low and watch-time was short. We needed to create a feature that would increase user engagement and revenue on the platform.",
    impacts: [
      "Within its first year of launch: auctions made up 63% of company revenue, with a quarterly growth rate of 23%",
      "2,269+ auction shows conducted, 59,000+ items featured",
      "172% increase in chat messages per show",
      "5 minute increase in average watch time.",
    ],
    roleDescription:
      "Lead product designer. I designed a real-time auction/live-selling interface combining live-chat, bid updates, countdown timers and product details into a single mobile screen.",
    atStake:
      "The interface required providing a lot of real-time information in a small space. The safe approach would have been to create static auction pages for each product. This was a net-new product for the company and if the UI failed or confused users during live shows, the launch would fail.",
    decision:
      "Live selling and auctions demand real-time updates and interactions between buyer and seller. I believed that this format would create urgency and encourage fast purchase decisions in 30-60 second windows.",
  },
  {
    slug: "car-comparison",
    client: "Volkswagen",
    projectTitle: "Cross-Brand Car Comparison Tool",
    railSubtitle: "Car Comparison",
    tagline:
      "I created a car comparison tool that balances utility for users with upselling Volkswagen vehicles.",
    role: "Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/car-comparison/preview-image.png",
    },
    images: [
      {
        url: "/framer/car-comparison/image-1.png",
        alt:
          "Comparison tool at the start, with a 2022 VW Beetle preselected in the first slot, 2 empty slots, and a Compare Vehicles button.",
      },
      {
        url: "/framer/car-comparison/image-2.png",
        alt:
          "Side-by-side comparison of a Volkswagen, a Mazda and a Honda, filtered to safety features, with rows for ABS, anti-theft protection and brake assist.",
      },
      {
        url: "/framer/car-comparison/image-3.png",
        alt:
          "Vehicle picker with make, model and year dropdowns for adding a car to the comparison.",
      },
      {
        url: "/framer/car-comparison/image-4.png",
        alt:
          "Brake Assist System feature detail with a video of the Volkswagen Beetle and thumbnails for related features like electronic stability control and lane keeping assist.",
      },
    ],
    challenge:
      "VW didn't have a comparison tool and recognized that a comparison tool is a big part of the purchase process. VW wanted to meet the needs of potential buyers, but also wanted to create a tool that would help potential buyers move down the sales funnel (e.g. either visiting a dealership or building a vehicle online).",
    impacts: [
      "Since its launch, the tool serves 112,000+ customers across Canada on a monthly basis.",
    ],
    roleDescription:
      "Product designer. I designed a car comparison tool that balanced utility for potential buyers while upselling VW products.",
    atStake:
      "VW stakeholders wanted a tool that only compared Volkswagen vehicles against each other. However, most of VW's competitors had comparison tools that let users compare vehicles across brands. Restricting the tool to VW-only vehicles would've made the tool less useful for potential buyers and create a missed opportunity to showcase how VW vehicles outperform competitors.",
    decision:
      "I pushed to include other brands but designed the comparison experience to favour and upsell VW throughout. The first vehicle loaded in the tool is always a VW vehicle. I integrated VW-specific marketing content (like videos showcasing brake assist technology) and visual call-outs that highlighted VW advantages. I made these design decisions to create an experience that would give users the utility they expected while upselling VW at every touchpoint.",
  },
  {
    slug: "ecommerce",
    client: "Complex NTWRK",
    projectTitle: "E-commerce Platform Integration",
    railSubtitle: "E-commerce",
    tagline:
      "I designed an e-commerce experience that integrated NTWRK into Complex.com's brand post-acquisition.",
    role: "Lead Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/ecommerce/preview-image.png",
    },
    images: [
      {
        url: "/framer/ecommerce/image-1.png",
        alt:
          "Shopping grid of the Malbon x New Balance collection with filters and sort, beside a phone showing the jacket's product page.",
      },
      {
        url: "/framer/ecommerce/image-2.png",
        alt:
          "The Malbon x New Balance jacket's product page on desktop and phone, with its description, size selector, price and Apple Pay button.",
      },
    ],
    challenge:
      "After acquiring Complex, NTWRK needed to merge 2 platforms: Complex's massive media reach and NTWRK's exclusive access to celebrities, brands, and limited drops. The goal was to create a unified media and shopping experience where music fans could browse Complex content and purchase both exclusive drops and evergreen merch.",
    impacts: [
      "launched with over 50 brands on day 1",
      "currently receive approximately 1M monthly users",
      "supporting over $100M in revenue",
    ],
    roleDescription:
      "Lead Product Designer. I designed a mobile-first shopping experience that leveraged Complex.com's social media presence to introduce users to NTWRK's e-commerce platform.",
    atStake:
      "Complex users came for media content, not shopping. If we pushed them through a traditional homepage-to-shop flow, they'd ignore it. We risked launching a shop that existing Complex users would never discover or use.",
    decision:
      "I led the integration strategy by auditing both Complex.com and NTWRK's e-commerce platform, mapping information architecture concepts, and designing how the platforms could merge visually. Because Complex's audience lives mostly on social media and not on Complex.com's homepage, I decided to design mobile-first product pages optimized for sharing on social media. When users clicked through from Instagram or TikTok, they'd land on pages that felt native to mobile, giving them a seamless shopping experience while subtly establishing Complex as a shopping destination.",
  },
  {
    slug: "product-management",
    client: "Complex NTWRK",
    projectTitle: "Seller Dashboard",
    railSubtitle: "Product Management",
    tagline: "I created the primary tool for sellers to manage products on Complex NTWRK.",
    role: "Lead Product Designer",
    status: "live",
    previewImage: {
      url: "/framer/product-management/preview-image.png",
    },
    images: [
      {
        url: "/framer/product-management/image-1.png",
        alt:
          "Product catalogue table with bulk actions for delete, duplicate, edit and filter, and a Create Product button.",
      },
      {
        url: "/framer/product-management/image-2.png",
        alt:
          "Order detail with order IDs, the purchased item and ship-by date, customer contact and shipping address, a fulfil items action, and an empty shipments panel.",
      },
      {
        url: "/framer/product-management/image-3.png",
        alt:
          "Product creation form with title, price and description fields, an image uploader showing 2 images added, and a shipping profile selector.",
      },
      {
        url: "/framer/product-management/image-4.png",
        alt:
          "Shipping label creation with package template, weight, dimensions and carrier rate options.",
      },
    ],
    challenge:
      "Sellers had to link Shopify stores to the Complex NTWRK platform, which created constant problems, such as inventory uploaded improperly and inaccurate product count data. Sellers had to navigate between 2 systems, which was confusing and inefficient, and sellers were expected to be familiar with Shopify, which was often not the case.\n\nWe needed a custom product management tool that worked with Complex NTWRK’s unique features, while feeling familiar to users coming from other platforms.",
    impacts: [
      "Within the first year of launch: 400+ sellers use Seller Dashboard;",
      "Seller Dashboard manages 210,000+ products;",
      "106,372+ orders fulfilled;",
      "$10,500,000+ revenue generated",
    ],
    roleDescription:
      "Lead product designer. I designed a custom product management dashboard to mitigate issues from poor integration with Shopify.",
    atStake:
      "Complex NTWRK depends on premium sellers. Incorrect product data and inventory mismatches meant buyers tried to purchase products that didn't exist. When sellers lose sales and customers due to platform failures, they leave for competitors.",
    decision:
      "I could've designed a completely custom dashboard for Complex NTWRK, but unfamiliar workflows would've scared off new sellers. Instead, I made it feel familiar to Shopify users while integrating features for Complex NTWRK's unique sales channels (live-selling, auctions, buy-now). Familiarity reduced onboarding friction and kept sellers confident in the system.",
  },
]

