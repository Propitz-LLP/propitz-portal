import { IMG } from "./site";

export type Resource = {
  slug: string;
  title: string;
  /** Search-phrased page title; the on-page heading keeps `title`. */
  seoTitle: string;
  seoDescription: string;
  hero: string;
  image: string;
  sections: { heading: string; body: string[]; list?: string[] }[];
  /** Official sources behind the page, shown at the end with the date checked. */
  sources?: { checked: string; items: { label: string; href: string }[] };
};

export const resources: Resource[] = [
  {
    slug: "stamp-duty-registration-fee-calculator",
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
    title: "Sub-Registrar Office (SRO) Information – Tamil Nadu",
    seoTitle: "Sub-Registrar Office (SRO) in Tamil Nadu: What to Expect",
    seoDescription:
      "What happens at a Tamil Nadu Sub-Registrar Office, what to prepare before your visit, and where PropITZ can help with the process.",
    hero:
      "A property document is registered by the Sub-Registrar Office (SRO) responsible for the property. Some can now be submitted online without a visit. PropITZ helps you understand the process, requirements and preparation.",
    image: `${IMG}/project-image-2.jpg`,
    sections: [
      {
        heading: "How PropITZ helps with SRO processes",
        body: [
          "PropITZ provides guidance on property registration procedures — identifying the correct SRO, understanding process workflows, document requirements and appointment scheduling to minimise registration delays.",
        ],
        list: [
          "Which SRO your property falls under",
          "Basic registration process and flow",
          "Common document requirements",
          "Appointment and visit preparation",
        ],
      },
      {
        heading: "Do you still need to visit the office?",
        body: [
          "It depends on the document. Under STAR 3.0, the first sale of a plot or flat by a promoter or builder is submitted online, with no visit and no token. Loan documents filed by banks are online too. For a resale deed, expect to visit the Sub-Registrar Office so that photos and biometrics can be taken.",
          "Our STAR 3.0 guide, listed under More references, explains both routes.",
        ],
      },
    ],
  },
  /*
   * Government facts only: each statement below is in the Registration
   * Department's Policy Note 2026-27 (sections 14.3, 14.6, 14.14, 14.15, 15),
   * on the TNREGINET portal, or in the orders listed there under Circulars:
   * G.O. (Ms) No. 69 of 07.07.2026, and Inspector General circulars 9644/CS1
   * of 22.01, 18.08, 12.09 and 16.09.2026. Re-check them before editing, then
   * update `checked`.
   */
  {
    slug: "star-3-online-property-registration-tamil-nadu",
    title: "STAR 3.0: Online Property Registration in Tamil Nadu",
    seoTitle: "STAR 3.0 Tamil Nadu: Presenceless & Paperless Registration",
    seoDescription:
      "What STAR 3.0 changes for property registration in Tamil Nadu: which documents must be submitted online, when you still visit the Sub-Registrar Office, and the steps.",
    hero:
      "STAR 3.0 is the Tamil Nadu Registration Department's new registration system. See which documents are now submitted online, and when you still need to visit the Sub-Registrar Office.",
    image: `${IMG}/Sub-Registrar-Office-SRO-Information.jpeg`,
    sections: [
      {
        heading: "What STAR 3.0 is",
        body: [
          "STAR stands for Simplified and Transparent Administration of Registration. STAR 3.0 was launched on 22 January 2026 as the successor to STAR 2.0, and is used through the TNREGINET portal.",
          "It adds two ways to register a document: presenceless, where nobody visits the Sub-Registrar Office, and paperless, where the document is submitted online and you visit only to confirm your identity.",
        ],
      },
      {
        heading: "Buying a new plot or flat: online only",
        body: [
          "Since 17 August 2026, the first sale of a plot and the first sale of a flat must be submitted through the presenceless method. This includes a deposit of title deeds (the home-loan document) that follows the sale.",
          "The document is submitted online to the relevant Sub-Registrar Office, from home or from the office of a builder, advocate or document writer. No token is booked, and the registered document is sent back to the applicant's TNREGINET login.",
        ],
        list: [
          "Enter the details of the parties",
          "Complete Aadhaar eKYC, including a photo",
          "Pay online",
          "Submit the documents",
          "Receive the digitally signed document in your login",
        ],
      },
      {
        heading: "How long it takes, and what happens if it is returned",
        body: [
          "For online-only documents, the Sub-Registrar is instructed to register the document, or send it back with specific reasons, within one working day.",
          "A document sent back for correction can be corrected and submitted again within 30 days. Fees already paid can be used for the new submission, under the existing rules.",
        ],
      },
      {
        heading: "Home loans and loan closure",
        body: [
          "Since 15 September 2026, two loan documents filed through banks and financial institutions must also be registered online: the deposit of title deeds when you take a loan, and the deed of receipt when you have repaid it.",
          "A deposit of title deeds can also be submitted from a citizen's own login. A deed of receipt must come from the login of the bank, finance company or chit fund.",
        ],
      },
      {
        heading: "Other documents that may be submitted without a visit",
        body: [
          "The department's January 2026 circular also allows the documents below to be submitted this way, but does not require it. Check that TNREGINET offers the option for your document before you plan around it.",
        ],
        list: [
          "Sale agreement",
          "Lease deed or agreement of lease",
          "Mortgage and further charge deeds, with or without possession",
          "Trust deed",
          "Documents issued by government boards such as the Tamil Nadu Housing Board, submitted from the board's office",
        ],
      },
      {
        heading: "Paperless registration: one visit, no paper file",
        body: [
          "Paperless registration is open to all types of deeds. Identity is first checked by an Aadhaar OTP or fingerprint. You then submit the document online as a PDF with its supporting documents, pay online and book a token.",
          "Once the documents have been checked, the parties, and witnesses where required, attend the Sub-Registrar Office for photos and fingerprints. The digitally signed document is sent to your login.",
        ],
      },
      {
        heading: "Buying from abroad",
        body: [
          "A non-resident Indian can buy a new plot or flat through a power of attorney agent. A copy of the passport or OCI card is needed, along with the agent's Aadhaar details. The Sub-Registrar must confirm that the power of attorney is still in force before registering the document.",
        ],
      },
      {
        heading: "What to have ready",
        body: ["For an online-only submission, prepare these before you start."],
        list: [
          "Aadhaar details of the parties, for identity checks",
          "A copy of each identity document, signed by its holder. It does not have to be in colour",
          "An Encumbrance Certificate. The free one from TNREGINET is accepted, and none is needed for a deed of receipt",
          "A clear photo of each person, with no objects or other people behind them. A blue background is not compulsory",
          "A photograph of the property with its geo-coordinates, which is required for every type of document",
        ],
      },
      {
        heading: "After registration",
        body: [
          "Download the registered document within 60 days. After that, you need to apply for a certified copy, which is in black and white.",
          "Each page carries a QR code with the document number and registration date, and the file has the Sub-Registrar's digital signature, so later changes can be detected.",
        ],
      },
      {
        heading: "Before you rely on this page",
        body: [
          "STAR 3.0 is being introduced in phases, so the method for your document may change. Confirm the current rule on TNREGINET or with the Sub-Registrar Office before you sign or pay.",
        ],
      },
    ],
    sources: {
      checked: "25 December 2026",
      items: [
        {
          label: "Registration Department Policy Note 2026-27, Government of Tamil Nadu (PDF)",
          href: "https://cms.tn.gov.in/cms_migrated/document/docfiles/stamps_e_pn_2026_27.pdf",
        },
        { label: "TNREGINET portal. See Circulars for G.O. (Ms) No. 69 of 7 July 2026 and the 2026 circulars on STAR 3.0", href: "https://tnreginet.gov.in/portal/" },
      ],
    },
  },
  {
    slug: "ec-patta-chitta-gv",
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
