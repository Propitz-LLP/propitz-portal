/* ------------------------------------------------------------------ */
/*  Stressed Asset Resolution — page copy.                             */
/*                                                                     */
/*  Word for word from "PropITZ Stressed Asset Resolution Website      */
/*  Copy". A service in its own right, for lenders, developers and     */
/*  investors, so it sits beside the eight property services rather    */
/*  than among them (the "eight services" wording stays true).         */
/* ------------------------------------------------------------------ */

export const STRESSED_ASSET_PATH = "/services/stressed-asset-resolution";

export const stressedAsset = {
  title: "Stressed Asset Resolution",
  seoTitle: "Stressed Asset Resolution & Advisory | PropITZ",
  seoDescription:
    "PropITZ helps lenders, developers and investors assess stressed assets, stalled real estate projects and distressed acquisitions across India.",
  tagline: "Stressed assets don’t have to become lost assets.",
  intro: [
    "PropITZ helps lenders, developers, promoters and investors evaluate stressed assets and work through their resolution options. We review the documents, identify what is holding up the asset and coordinate with the parties needed to move it forward.",
    "We assist with stalled real estate projects, stressed loan accounts, properties tied up in litigation and distressed acquisition opportunities.",
  ],
  cta: "Discuss a stressed asset",
  /** Shown on the services page. */
  summary: "For lenders, developers and investors: stalled projects, stressed loans, litigation and distressed acquisitions.",
  /** The strip on the homepage, after the eight services. */
  home: {
    heading: "Complex property problems require coordinated solutions.",
    text: "Support for lenders, developers, investors and institutions dealing with stressed real estate assets, stalled developments, distressed acquisitions and property-related disputes.",
    cta: "Explore Stressed Asset Resolution",
  },
};

export const audiences = [
  {
    title: "For lenders",
    body: "We review the borrower’s position, available security and pending disputes. We help lenders assess what the borrower can realistically deliver, coordinate discussions with co-lenders and evaluate options such as a negotiated settlement, restructuring or formal insolvency proceedings.",
  },
  {
    title: "For developers and promoters",
    body: "We identify the legal, financial and operational issues holding up a project. We help assess the cost to complete, clarify which approvals are pending and coordinate discussions with lenders, legal counsel and potential funding partners.",
  },
  {
    title: "For investors",
    body: "We review title and project documents, existing liabilities, pending litigation and approval status. We help investors understand what they would take on, estimate the time and capital required, and decide how to structure an offer.",
  },
  {
    title: "For institutions and appointed professionals",
    body: "We help organise asset records, issue summaries and supporting documents so the parties reviewing a matter can identify what is outstanding and what decisions are needed.",
  },
];

export const scenarios = [
  {
    title: "A lender considering insolvency",
    body: "A borrower is under stress, and its lender is weighing an insolvency filing. We review the asset, liabilities and security position, help coordinate discussions with co-lenders and assess what the borrower can realistically deliver. This gives the lender a basis for comparing a negotiated resolution with formal proceedings.",
  },
  {
    title: "A borrower with an asset tied up in litigation",
    body: "A dispute prevents a borrower from selling, refinancing or developing a property. We coordinate with legal counsel to understand the restrictions, identify what can move forward while the matter is pending and help assess short-term funding options where feasible.",
  },
  {
    title: "An investor evaluating a distressed acquisition",
    body: "The price is attractive, but the investor needs to understand which liabilities, disputes and costs could affect the acquisition. We review the documents and identify the questions to resolve before the investor prices the risk, sets conditions or commits capital.",
  },
  {
    title: "A stalled real estate project",
    body: "Construction has stopped, approvals are pending and homebuyers are waiting. We assess the remaining work and the cost to complete, identify funding and approval gaps, and help the developer, lenders and homebuyers evaluate whether a revival plan is viable.",
  },
];

export const enquiry = {
  heading: "Discuss a stressed asset with PropITZ",
  body: "Tell us what the asset is, where it is located and what is holding up progress. An initial discussion can help identify the information needed to assess your options.",
  submit: "Submit an enquiry",
  thanks:
    "Thank you. Your enquiry has been received. The PropITZ team will contact you using the details you provided.",
};

/** The form's "role" choices: the audiences above, plus a way out. */
export const STRESSED_ROLES = [
  "Lender",
  "Developer or promoter",
  "Investor",
  "Institution or appointed professional",
  "Borrower or property owner",
  "Other",
] as const;

/** What the enquiry is stored as, so the team can filter and report on it. */
export const STRESSED_REQUIREMENT = "Stressed asset resolution";
