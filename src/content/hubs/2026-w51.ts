import type { HubPage, Source } from "@/content/types";

const NABH: Source = { title: "Frequently asked questions on accreditation", publisher: "NABH", url: "https://portal.nabh.co/faq.aspx" };
const ERSS: Source = {
  title: "Launch of the Emergency Response Support System (ERSS, Dial 112) (20 September 2019)",
  publisher: "Press Information Bureau",
  url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1585706",
};
const PMJAY: Source = { title: "PM-JAY: scheme overview", publisher: "National Health Authority", url: "https://nha.gov.in/PM-JAY" };
const IRDAI_FAQ: Source = {
  title: "Health insurance FAQs (co-payment, sub-limit, portability)",
  publisher: "IRDAI (policyholder.gov.in)",
  url: "https://policyholder.gov.in/web/guest/health-dept",
};

export const hubs: HubPage[] = [
  {
    kind: "city-specialty",
    state: "tamil-nadu",
    city: "chennai",
    taxon: "orthopaedics",
    datePublished: "2026-12-14",
    factsCheckedOn: "2026-12-14",
    guidance:
      "This page lists hospital branches in Chennai that publish an orthopaedics department, the specialty that treats bones, joints, ligaments and the spine, from fractures and sports injuries to arthritis. On 14 December 2026 the directory listed 37 such branches in Chennai, and each had a current NABH listing on record: 10 held full NABH accreditation and the other 27 an entry-level certification or an NABH empanelment listing, so check which one a branch holds. NABH assesses a hospital as an organisation, so the listing tells you about the branch’s systems and safety processes, not about a particular surgeon. Before a planned procedure such as an arthroscopy or a joint replacement, ask for a written estimate with implant charges and non-payable items shown separately, the name of the operating surgeon, what the package covers if you need extra days, and whether physiotherapy after discharge is available at the same branch. Of the 37 branches, 27 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for a suspected fracture or spine injury call 112, or call the branch, before travelling. Only 9 branches publish their insurer or TPA lists; confirm the exact branch with your insurer.",
    faqs: [
      {
        q: "How many hospitals in Chennai have an orthopaedics department?",
        a: "On 14 December 2026 this directory listed 37 hospital branches in Chennai that publish an orthopaedics department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best orthopaedic hospital in Chennai?",
        a: "We do not rank hospitals. The surgeon, how often the branch does your procedure, the written cost and whether your insurer covers the branch usually matter more than a name. Our [questions to ask before planned surgery](/blog/questions-to-ask-hospital-before-surgery) can help you compare.",
      },
      {
        q: "Are these hospitals NABH accredited?",
        a: "Each branch here had a current NABH listing when last checked, but only 10 of 37 held full accreditation; the rest held entry-level certification or an empanelment listing. Our guide explains [the difference between NABH accreditation and entry-level certification](/blog/nabh-accreditation-vs-entry-level-certification).",
      },
      {
        q: "How much of a joint replacement will my health insurance pay?",
        a: "That depends on your sum insured and on any sub-limit, co-payment or room-rent limit in your policy. Some policies also have a waiting period for joint replacement. See [co-payment, deductibles and sub-limits](/blog/co-payment-deductible-sub-limit-health-insurance) and [health insurance waiting periods](/blog/health-insurance-waiting-period-india).",
      },
      {
        q: "Can I get cashless treatment or use PM-JAY for orthopaedic surgery here?",
        a: "Cashless treatment needs a branch in your insurer’s network and pre-authorisation; PM-JAY needs an empanelled branch and eligibility. None of the branches on this page publishes a government scheme list in our data, so check the exact branch with your insurer or on the National Health Authority’s finder. Our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
    ],
    sources: [NABH, ERSS, PMJAY, IRDAI_FAQ],
  },
  {
    kind: "city-specialty",
    state: "rajasthan",
    city: "jaipur",
    taxon: "physical-medicine-and-rehabilitation",
    datePublished: "2026-12-14",
    factsCheckedOn: "2026-12-14",
    guidance:
      "This page lists hospital branches in Jaipur that publish a physical medicine and rehabilitation department, the specialty that helps people regain movement and everyday function after an injury, surgery, stroke or long illness, usually with physiotherapy, occupational therapy and other therapies. On 14 December 2026 the directory listed 33 such branches in Jaipur. Of these, 32 had a current NABH listing on record: 28 held full NABH accreditation and 4 an entry-level certification or an NABH empanelment listing. NABH assesses a hospital as an organisation, not a particular department or therapist. When choosing where to continue rehabilitation, ask whether the branch offers inpatient rehabilitation beds or only outpatient sessions, which therapists are on site, the cost per session or per package in writing, and whether the doctor who referred you will receive progress notes. If the sessions follow a hospital stay, your health insurance may pay for them as post-hospitalisation expenses within a fixed number of days, so check your policy first. Of the 33 branches, 24 list an emergency department, but none has round-the-clock emergency hours confirmed in our data. Insurer or TPA lists are published for 11 branches, and 17 list at least one government scheme such as CGHS, ECHS or PM-JAY; confirm the exact branch with your insurer or scheme.",
    faqs: [
      {
        q: "How many hospitals in Jaipur have a physical medicine and rehabilitation department?",
        a: "On 14 December 2026 this directory listed 33 hospital branches in Jaipur that publish a physical medicine and rehabilitation department. The list is live, so the count can change.",
      },
      {
        q: "Which is the best rehabilitation hospital in Jaipur?",
        a: "We do not rank hospitals. For rehabilitation, what usually matters is whether the branch offers the therapy you need, inpatient or outpatient, how easy it is to reach several times a week, and the written cost per session. Our [checklist for choosing a branch](/blog/how-to-choose-a-hospital-branch) can help.",
      },
      {
        q: "Does health insurance cover physiotherapy after discharge?",
        a: "Often, as a post-hospitalisation expense, if the treating doctor prescribed it for the condition you were admitted for and it falls within your policy’s post-hospitalisation period. See [pre- and post-hospitalisation expenses](/blog/pre-post-hospitalisation-expenses-health-insurance).",
      },
      {
        q: "Can I use PM-JAY or CGHS for rehabilitation in Jaipur?",
        a: "Only at a branch empanelled under that scheme, for treatment the scheme covers, and only if you are eligible. In our data 9 branches here list PM-JAY and 11 list CGHS, but confirm the exact branch with the scheme before you go; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
      {
        q: "Where do I complain about a hospital in Jaipur?",
        a: "Start with the hospital in writing. Rajasthan has adopted the Clinical Establishments Act, 2010, so ask the district health office which authority registers the hospital. Our guide on [how to complain about a hospital](/blog/how-to-complain-about-hospital-india) covers the other routes.",
      },
    ],
    sources: [
      NABH,
      ERSS,
      PMJAY,
      {
        title: "About the Clinical Establishments (Registration and Regulation) Act, 2010",
        publisher: "Ministry of Health and Family Welfare",
        url: "https://clinicalestablishments.mohfw.gov.in/en/about-us",
      },
    ],
  },
  {
    kind: "city-specialty",
    state: "maharashtra",
    city: "pune",
    taxon: "physical-medicine-and-rehabilitation",
    datePublished: "2026-12-14",
    factsCheckedOn: "2026-12-14",
    guidance:
      "This page lists hospital branches in Pune that publish a physical medicine and rehabilitation department, the specialty that helps people regain movement and everyday function after an injury, surgery, stroke or long illness, usually with physiotherapy, occupational therapy and other therapies. On 14 December 2026 the directory listed 33 such branches in Pune, and each had a current NABH listing on record: 14 held full NABH accreditation and 19 an entry-level certification or an NABH empanelment listing. NABH assesses a hospital as an organisation, not a particular department or therapist. Before you start, ask whether the branch offers inpatient rehabilitation beds or only outpatient sessions, which therapists are on site, the written cost per session or per package, and how progress will be reviewed and shared with your doctor. If the sessions follow a hospital stay, your health insurance may pay for them as post-hospitalisation expenses within a fixed number of days. Only 14 of the 33 branches list an emergency department, and none has round-the-clock emergency hours confirmed in our data, so in an emergency call 112. Insurer or TPA lists are published for 11 branches and a government scheme list for 4; confirm the exact branch with your insurer or scheme.",
    faqs: [
      {
        q: "How many hospitals in Pune have a physical medicine and rehabilitation department?",
        a: "On 14 December 2026 this directory listed 33 hospital branches in Pune that publish a physical medicine and rehabilitation department. The list is live, so the count can change.",
      },
      {
        q: "Which is the best physiotherapy and rehabilitation hospital in Pune?",
        a: "We do not rank hospitals. What usually matters is whether the branch offers the type of therapy you need, inpatient or outpatient, how easy it is to reach several times a week, and the written cost per session. Our [checklist for choosing a branch](/blog/how-to-choose-a-hospital-branch) can help.",
      },
      {
        q: "Does health insurance cover physiotherapy after discharge?",
        a: "Often, as a post-hospitalisation expense, if the treating doctor prescribed it for the condition you were admitted for and it falls within your policy’s post-hospitalisation period. See [pre- and post-hospitalisation expenses](/blog/pre-post-hospitalisation-expenses-health-insurance).",
      },
      {
        q: "Can I get cashless treatment or use PM-JAY for an inpatient rehabilitation stay?",
        a: "Cashless treatment needs a branch in your insurer’s network, pre-authorisation and a policy that covers the admission. PM-JAY needs an empanelled branch and eligibility; in our data only 2 branches here list PM-JAY. Check the exact branch in both cases. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india).",
      },
      {
        q: "If I switch health insurer, will my cover for rehabilitation continue?",
        a: "If you port at renewal and keep your cover continuous, credit for waiting periods you have served carries over. Check the new policy’s limits and network first. See [health insurance portability](/blog/health-insurance-portability-india).",
      },
    ],
    sources: [NABH, ERSS, PMJAY, IRDAI_FAQ],
  },
];
