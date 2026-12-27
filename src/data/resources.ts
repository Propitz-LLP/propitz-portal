import { IMG } from "./site";

export type Resource = {
  slug: string;
  title: string;
  /** Search-phrased page title; the on-page heading keeps `title`. */
  seoTitle: string;
  seoDescription: string;
  hero: string;
  image: string;
  /** One line for the card on /resources. */
  card: string;
  sections: ResourceSection[];
  /** The day the content was last checked, YYYY-MM-DD. Shown on the page. */
  reviewed?: string;
  /**
   * Sources behind the page. `reported` is for press and law-firm reports of
   * orders whose official text we have not found; the page labels them so.
   */
  sources?: { official: Source[]; reported?: Source[] };
};

export type Source = { label: string; href: string };

export type ResourceSection = {
  heading: string;
  body: string[];
  list?: string[];
  /** Number the list, for steps that happen in order. */
  ordered?: boolean;
  /** Paragraphs after the list. */
  after?: string[];
  /** The registration-method comparison (see registrationMethods). */
  methods?: RegistrationMethod[];
  /** The order or circular the section rests on. */
  basis?: string;
  link?: { label: string; href: string };
};

export type RegistrationMethod = {
  documents: string;
  method: string;
  visit: string;
  status: "Mandatory" | "Optional" | "Depends";
  detail: string;
};

export const STAR_GUIDE = "/resources/star-3-online-property-registration-tamil-nadu";

/** Which route each kind of document takes. Sources are in the guide below. */
const registrationMethods: RegistrationMethod[] = [
  {
    documents: "First sale of a plot or flat by a promoter or builder, and the deposit of title deeds that follows it",
    method: "Presenceless (fully online)",
    visit: "No visit and no token",
    status: "Mandatory",
    detail: "Since 17 August 2026",
  },
  {
    documents: "Deposit of title deeds, and the receipt when a loan is closed, filed through banks and financial institutions",
    method: "Presenceless (fully online)",
    visit: "No visit and no token",
    status: "Mandatory",
    detail: "Since 15 September 2026",
  },
  {
    documents: "Settlement, release, partition and settlement-revocation deeds for family arrangements",
    method: "Paperless (submitted online)",
    visit: "Yes, for identity checks",
    status: "Depends",
    detail: "Reported as mandatory from 2 November 2026. Confirm with your Sub-Registrar Office",
  },
  {
    documents: "Sale agreements, leases, other mortgages and trust deeds",
    method: "Presenceless, where TNREGINET offers it",
    visit: "Not if submitted this way",
    status: "Optional",
    detail: "Allowed by the January 2026 circular",
  },
  {
    documents: "Resale deeds, and other documents not listed above",
    method: "Paperless, or the existing process at the office",
    visit: "Yes, on either of these routes",
    status: "Depends",
    detail: "Until a separate order says otherwise",
  },
];

export const resources: Resource[] = [
  {
    slug: "stamp-duty-registration-fee-calculator",
    card: "Estimate the government charges on a standard sale deed.",
    title: "Stamp Duty & Registration Fee Calculator",
    seoTitle: "Tamil Nadu Stamp Duty & Registration Fee Calculator (Sale Deed)",
    seoDescription:
      "Estimate stamp duty and registration fee for a sale deed in Tamil Nadu, including the registration fee concession for women purchasers.",
    hero:
      "Estimate the stamp duty and registration fee on a standard sale deed in Tamil Nadu before you book registration.",
    image: `${IMG}/EC-Patta-Chitta-Guideline-Value-GV.jpeg`,
    sections: [
      {
        heading: "What this calculator covers",
        body: [
          "It estimates the two main government charges on a standard Sale / Conveyance deed: stamp duty and the registration fee, both worked out on the value the Sub-Registrar applies to the property.",
          "It does not cover other transaction types, such as gift, settlement, partition or mortgage deeds, and it does not include other charges you may pay at registration.",
        ],
      },
      {
        heading: "Before you pay",
        body: [
          "Rates and concessions change by Government order. Confirm the current figures on TNREGINET or with the Sub-Registrar Office before paying anything.",
        ],
      },
    ],
  },
  {
    slug: "land-measurement-conversion",
    card: "Convert between square feet, cents, grounds, acres and hectares.",
    title: "Land Measurement & Conversion",
    seoTitle: "Land Area Converter: Cents, Grounds, Acres & Sq Ft",
    seoDescription:
      "Convert land area between square feet, cents, grounds, acres and hectares, using the standard definition of each unit used in Tamil Nadu.",
    hero:
      "Understand common land measurement units used in India such as square feet (sq ft), square yards (sq yd), and acres.",
    image: `${IMG}/project-image-1.jpg`,
    sections: [
      {
        heading: "Why land measurement matters",
        body: [
          "When you assess land value and dimensions, you often need to convert between different units. Knowing how units relate helps you compare listings accurately and avoid costly misunderstandings.",
          "The reference below covers the most common units used across Indian property transactions.",
        ],
      },
      {
        heading: "Common units & quick reference",
        body: [
          "These are indicative conversions for quick comparison. Always confirm exact figures against local records and survey documents.",
        ],
        list: [
          "1 Square Yard (sq yd) = 9 Square Feet (sq ft)",
          "1 Ground = 2,400 Square Feet (common in Tamil Nadu)",
          "1 Cent = 435.6 Square Feet",
          "1 Acre = 43,560 Square Feet ≈ 100 Cents",
          "1 Acre = 4,840 Square Yards",
        ],
      },
    ],
  },
  {
    slug: "sub-registrar-office-sro-information-tamil-nadu",
    card: "What the office does, and when you need to visit.",
    title: "Sub-Registrar Office (SRO) Information – Tamil Nadu",
    seoTitle: "Sub-Registrar Office (SRO) in Tamil Nadu: What to Expect",
    seoDescription:
      "What a Tamil Nadu Sub-Registrar Office does, when you need to visit and when you can submit online, what to prepare, and where PropITZ can help.",
    hero:
      "A property document is registered by the Sub-Registrar Office (SRO) responsible for the property. Some can now be submitted online without a visit. PropITZ helps you understand the process, requirements and preparation.",
    image: `${IMG}/project-image-2.jpg`,
    sections: [
      {
        heading: "How PropITZ helps with SRO processes",
        body: [
          "PropITZ provides guidance on property registration procedures — identifying the correct SRO, understanding process workflows, document requirements, and online submission or appointment scheduling, whichever applies.",
        ],
        list: [
          "Which SRO your property falls under",
          "Basic registration process and flow",
          "Common document requirements",
          "Whether your document is submitted online or needs an appointment",
          "Preparing for a visit, where one is needed",
        ],
      },
      {
        heading: "Do you still need to visit the office?",
        body: [
          "It depends on the document. Under STAR 3.0, the first sale of a plot or flat by a promoter or builder is submitted online, with no visit and no token. Title-deed deposits and loan-closure receipts filed by banks and financial institutions are online too.",
          "Most other documents, including resale deeds, still need the parties at the office for photos and fingerprints, even when the papers are submitted online first. The rules are changing in phases, so check the current position for your document.",
        ],
        link: { label: "Compare the registration methods in our STAR 3.0 guide", href: STAR_GUIDE },
      },
    ],
  },
  /*
   * Government facts. Official sources read directly: the Registration
   * Department's Policy Note 2026-27 (sections 14.3, 14.14, 14.15, 15); G.O.
   * (Ms) No. 69 of 07.07.2026; Inspector General circulars 9644/CS1 of 22.01,
   * 18.08, 12.09 and 16.09.2026; and G.O. (Ms) No. 191 of 26.11.2026 (hubs).
   *
   * Reported only, and worded that way below: the November 2026 "Create
   * Document" expansion, and G.O. (Ms) No. 149 of 07.10.2026 (family deeds).
   * On 27.12.2026 neither was among the circulars on TNREGINET. If the official
   * text appears, update the wording and move the source to `official`.
   *
   * Re-check before editing, then update `reviewed`.
   */
  {
    slug: "star-3-online-property-registration-tamil-nadu",
    card: "Which documents are registered online, and which still need a visit.",
    title: "STAR 3.0: Online Property Registration in Tamil Nadu",
    seoTitle: "STAR 3.0 Tamil Nadu: Presenceless & Paperless Registration",
    seoDescription:
      "STAR 3.0 property registration in Tamil Nadu: compare presenceless, paperless and in-person routes, draft your own deed, and see when a visit is needed.",
    hero:
      "STAR 3.0 is the Tamil Nadu Registration Department's new registration system. See which route applies to your document, and whether you need to visit the Sub-Registrar Office.",
    image: `${IMG}/Sub-Registrar-Office-SRO-Information.jpeg`,
    reviewed: "2026-12-27",
    sections: [
      {
        heading: "What STAR 3.0 is",
        body: [
          "STAR stands for Simplified and Transparent Administration of Registration. STAR 3.0 was launched on 22 January 2026 as the successor to STAR 2.0, and is used through the TNREGINET portal.",
          "It adds two ways to register a document. Presenceless means nobody visits the Sub-Registrar Office. Paperless means the document is submitted online, and the parties visit only for identity checks.",
        ],
        basis: "Policy Note 2026-27, sections 14.3, 14.14 and 14.15",
      },
      {
        heading: "Which method applies to your document?",
        body: [
          "Mandatory means the document must be registered this way. Optional means you may choose it. Depends means the route turns on your document, or on a rule you should confirm first.",
        ],
        methods: registrationMethods,
        basis: "Circulars of 22 January, 18 August and 12 September 2026. The family-deeds row rests on law-firm and press reports of G.O. (Ms) No. 149 of 7 October 2026",
      },
      {
        heading: "Buying a new plot or flat",
        body: [
          "Since 17 August 2026, the first sale of a plot by a promoter, and of a flat by a builder, must be submitted through the presenceless method. This includes a deposit of title deeds (the home-loan document) that follows the sale.",
          "The document is submitted online to the relevant Sub-Registrar Office, from home or from the office of a builder, advocate or document writer. The usual steps are:",
        ],
        list: [
          "Enter the details of the parties and the property",
          "Complete Aadhaar eKYC, including a photo",
          "Pay online",
          "Submit the documents",
          "Receive the digitally signed document in your TNREGINET login",
        ],
        ordered: true,
        basis: "G.O. (Ms) No. 69 of 7 July 2026 and the circular of 18 August 2026",
      },
      {
        heading: "Home loans and loan closure",
        body: [
          "Since 15 September 2026, two documents filed through banks and financial institutions must be registered online: the deposit of title deeds when a loan is taken, and the deed of receipt when it is repaid.",
          "Who submits them differs. A deposit of title deeds can also be submitted from a citizen's own login. A deed of receipt must come from the login of the bank, finance company or chit fund. Other kinds of mortgage are not part of this requirement.",
        ],
        basis: "Circulars of 12 and 16 September 2026",
      },
      {
        heading: "Family settlement, release and partition deeds",
        body: [
          "Law firms and news outlets report that settlement, release, partition and settlement-revocation deeds for family arrangements must use the paperless method from 2 November 2026, under G.O. (Ms) No. 149 of 7 October 2026. One law firm notes that the date depended on the software and staff training being ready.",
          "We have not found the order itself, and it was not among the circulars on TNREGINET when we checked. Ask your Sub-Registrar Office how it is accepting these deeds before you prepare one.",
          "Paperless does not mean without a visit. The parties are still reported to need to appear at the office for identity checks and Aadhaar authentication.",
        ],
        basis: "Reported, not confirmed from the official text",
      },
      {
        heading: "When you still need to visit the office",
        body: [
          "The August 2026 circular keeps every document outside the mandatory list on the existing process until a separate order is issued. For a resale deed, that means planning for an office visit.",
          "The January 2026 circular says all types of deeds can use the paperless route. That is a choice, not a requirement, and it still needs the parties, and witnesses where required, at the office for photos and fingerprints. Check that TNREGINET offers it for your document.",
        ],
        list: [
          "Resale of a house, flat or plot",
          "Any document submitted by the paperless route",
          "Any document registered through the existing process",
        ],
        basis: "Circulars of 22 January and 18 August 2026",
      },
      {
        heading: "Drafting your own deed on TNREGINET",
        body: [
          "You do not have to use a document writer. The January 2026 circular introduced automatic deed creation for four documents: sale deed, sale agreement, deposit of title deeds and deed of receipt. You answer questions about the property, and the system builds the deed.",
          "In November 2026, news outlets reported a wider Create Document option. It is said to cover sale, mortgage, lease, settlement, exchange, cancellation and rectification deeds. The list may change, so go by what your login shows.",
        ],
        list: [
          "Log in to TNREGINET and open Create Document",
          "Select the type of deed",
          "Enter the details of the parties, the witnesses and the property",
          "Generate the draft, then check every name, survey number, boundary, extent and amount",
          "Correct any mistakes, and have the draft reviewed if anything is unusual",
          "Pay the charges and continue online. If your document is not eligible for presenceless registration, book a token and visit the office",
        ],
        ordered: true,
        after: [
          "If you use your own system-made deed in the existing process, the circular says you can sign it as prepared by \"Self\".",
        ],
        basis: "Circular of 22 January 2026, item 5. The wider list and the menu name are from news reports of 12 November 2026",
      },
      {
        heading: "What a standard draft cannot do",
        body: [
          "A generated deed follows a fixed format. It arranges the details you enter, and does not advise you on them.",
        ],
        list: [
          "It does not show that the seller has clear title, or that there are no claims on the property",
          "It may not cover special terms, such as staged payments, conditions, shared access, tenants or pending disputes",
          "It cannot tell whether the type of deed you chose suits your purpose, or what it means for tax or inheritance",
          "A mistake in a name, extent or boundary carries through to the registered document, and may need a rectification deed",
        ],
        after: [
          "Ask an independent advocate to review the draft if the title is complicated, a power of attorney is involved, a minor has a share, or the terms are not standard.",
        ],
      },
      {
        heading: "Other documents that may be submitted without a visit",
        body: [
          "The January 2026 circular also allows the documents below to be submitted by the presenceless method, but does not require it. TNREGINET's own notice lists fewer documents, so check that the option is offered before you plan around it.",
        ],
        list: [
          "Sale agreement",
          "Lease deed or agreement of lease",
          "Mortgage and further charge deeds, with or without possession",
          "Trust deed",
          "Documents issued by government boards such as the Tamil Nadu Housing Board, submitted from the board's office",
        ],
        basis: "Circular of 22 January 2026, items 2 and 3",
      },
      {
        heading: "How long it takes, and what happens if it is returned",
        body: [
          "For presenceless documents, Sub-Registrars are instructed to register the document, or send it back with specific reasons, within one working day. This is an instruction to the office, not a guarantee, and it does not cover paperless documents or those registered at the office.",
          "A presenceless document sent back for correction can be corrected and submitted again within 30 days. Fees already paid can be used for the new submission, under the existing rules.",
        ],
        basis: "Circular of 18 August 2026, part 1",
      },
      {
        heading: "What to have ready",
        body: ["For a presenceless submission, prepare these before you start."],
        list: [
          "Aadhaar details of the parties, for identity checks",
          "A copy of each identity document, signed by its holder. It does not have to be in colour",
          "An Encumbrance Certificate. The free one is accepted for the first sale of a plot or flat and for a deposit of title deeds, and none is needed for a deed of receipt",
          "A clear photo of each person, with no objects or other people behind them. A blue background is not compulsory",
          "A photograph of the property with its geo-coordinates",
        ],
        after: [
          "The property photograph is not only for online submissions. The department's policy note says it is required for all types of documents. If your document does not relate to one specific property, ask the Sub-Registrar Office what it accepts.",
        ],
        basis: "Circulars of 18 August and 16 September 2026, and Policy Note 2026-27, section 15",
      },
      {
        heading: "Buying from abroad",
        body: [
          "A non-resident Indian can buy a new plot or flat through a power of attorney agent. A copy of the passport or OCI card is needed, along with the agent's Aadhaar details. The Sub-Registrar must confirm that the power of attorney is still in force before registering the document.",
        ],
        basis: "Circular of 18 August 2026, part 4",
      },
      {
        heading: "After registration",
        body: [
          "For documents registered by the presenceless or paperless method, download the digitally signed copy from your login within 60 days. After that, you need to apply for a certified copy, which is in black and white.",
          "Each page of a presenceless document carries a QR code with the document number, type and registration date. The Sub-Registrar's digital signature means later changes can be detected.",
        ],
        basis: "Circulars of 22 January and 18 August 2026",
      },
      {
        heading: "Sub-Registrar Offices, Model Registration Hubs and STAR 3.0",
        body: ["These three are easy to confuse, because they are changing at the same time."],
        list: [
          "Sub-Registrar Offices are the existing government offices that register documents. They continue to do so, including for documents submitted online.",
          "Model Registration Hubs are planned offices that bring registration services under one roof. The government has announced 25.",
          "STAR 3.0 is the online system, not a place. You do not need a hub to use it.",
        ],
        after: [
          "On 26 November 2026, the government ordered the first six hubs: Chennai North, Chennai Central, Chennai South, Chengalpattu, Coimbatore (North) and Tambaram. Each is a new Joint Sub-Registrar office joined with the District Registrar's office.",
          "The order sets up these offices but gives no opening dates. We found no official notice that any hub was open when we last checked, and the other 19 are still an announcement. Until a hub is confirmed as open, use the Sub-Registrar Office responsible for the property.",
        ],
        basis: "G.O. (Ms) No. 191 of 26 November 2026",
      },
      {
        heading: "Before you rely on this page",
        body: [
          "STAR 3.0 is being introduced in phases, so the method for your document may change. Confirm the current rule on TNREGINET or with the Sub-Registrar Office before you sign or pay.",
        ],
      },
    ],
    sources: {
      official: [
        {
          label: "TNREGINET Circulars: G.O. (Ms) No. 69 of 7 July 2026, and the circulars of 22 January, 18 August, 12 September and 16 September 2026 (in Tamil)",
          href: "https://tnreginet.gov.in/portal/webHP?requestType=ApplicationRH&actionVal=openCircular&screenId=114",
        },
        {
          label: "Registration Department Policy Note 2026-27, Government of Tamil Nadu (PDF)",
          href: "https://cms.tn.gov.in/cms_migrated/document/docfiles/stamps_e_pn_2026_27.pdf",
        },
        {
          label: "G.O. (Ms) No. 191 of 26 November 2026, Model Registration Hubs, Tamil Nadu Government Gazette (PDF)",
          href: "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/502_Ex_II_2_2026.pdf",
        },
      ],
      reported: [
        {
          label: "Family deeds, G.O. (Ms) No. 149 of 7 October 2026: Trilegal, 4 December 2026",
          href: "https://trilegal.com/knowledge-repository/update/tamil-nadu-real-estate-key-changes-to-development-registration-and-property-rights/",
        },
        {
          label: "Create Document option: LiveHomes, 12 November 2026",
          href: "https://www.livehomes.in/newsletter-details/Tamil-Nadu-Introduces-Four-Step-Online-Facility-for-Drafting-Property-Registration-Documents",
        },
      ],
    },
  },
  {
    slug: "ec-patta-chitta-gv",
    card: "What each record tells you about a property, and what it does not.",
    title: "EC & Patta Chitta & GV",
    seoTitle: "EC, Patta, Chitta & Guideline Value Explained for Tamil Nadu",
    seoDescription:
      "What an Encumbrance Certificate, Patta, Chitta and guideline value are, and why each one matters when you buy property in Tamil Nadu.",
    hero:
      "An Encumbrance Certificate records registered transactions and encumbrances for the period searched. It is an important part of property verification, but it does not by itself establish clear title or identify every possible claim.",
    image: `${IMG}/project-image-3.jpg`,
    sections: [
      {
        heading: "Three critical property documents",
        body: [
          "Understanding these documents helps you evaluate a property with confidence before you commit.",
        ],
        list: [
          "Encumbrance Certificate (EC) — records registered transactions and encumbrances for the period searched. It is an important part of property verification, but it does not by itself establish clear title or identify every possible claim.",
          "Patta & Chitta — Patta and related revenue records identify the recorded landholder, survey details and land classification in the revenue records. They are not conclusive proof of legal title.",
          "Guideline Value (GV) — the government valuation benchmark used in registration; the applicable transaction value may depend on the higher relevant value under current rules.",
        ],
      },
    ],
  },
  {
    slug: "propitz-professional-network",
    card: "How we introduce independent advocates, surveyors and other professionals.",
    title: "PropITZ Professional Network",
    seoTitle: "PropITZ Professional Network: How Introductions Work",
    seoDescription:
      "How PropITZ introduces you to independent advocates, architects, engineers, surveyors and accountants matched to your property task.",
    hero:
      "Connect with independent professionals — legal advisors, architects, engineers, contractors, accountants, company secretaries and surveyors — based on your specific property needs.",
    image: `${IMG}/project-image-4.jpg`,
    sections: [
      {
        heading: "A professional network, matched to your need",
        body: [
          "The PropITZ Professional Network is the core facilitation service that pairs you with independent professionals based on your requirement. Every professional operates independently; PropITZ facilitates the introduction.",
        ],
        list: [
          "Legal advisors & documentation experts",
          "Architects & engineers",
          "Contractors & surveyors",
          "Accountants & company secretaries",
        ],
      },
    ],
  },
];

export const getResource = (slug: string) =>
  resources.find((r) => r.slug === slug);
