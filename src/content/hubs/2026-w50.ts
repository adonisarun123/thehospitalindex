import type { HubPage, Source } from "@/content/types";

const NABH: Source = { title: "Frequently asked questions on accreditation", publisher: "NABH", url: "https://portal.nabh.co/faq.aspx" };
const ERSS: Source = {
  title: "Launch of the Emergency Response Support System (ERSS, Dial 112) (20 September 2019)",
  publisher: "Press Information Bureau",
  url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1585706",
};
const PMJAY: Source = { title: "PM-JAY: scheme overview", publisher: "National Health Authority", url: "https://nha.gov.in/PM-JAY" };

export const hubs: HubPage[] = [
  {
    kind: "city-specialty",
    state: "rajasthan",
    city: "jaipur",
    taxon: "orthopaedics",
    datePublished: "2026-12-07",
    factsCheckedOn: "2026-12-07",
    guidance:
      "This page lists hospital branches in Jaipur that publish an orthopaedics department, the specialty that treats bones, joints, ligaments and the spine, from fractures and sports injuries to arthritis. On 7 December 2026 the directory listed 38 such branches in Jaipur. Of these, 37 had a current NABH listing on record: 31 held full NABH accreditation and the other 6 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, so the listing tells you about the branch’s systems and safety processes, not about a particular surgeon. Before a planned procedure such as a joint replacement, ask the branch for a written estimate with implant charges shown separately, the name of the surgeon who will operate, how many days the package covers, and whether physiotherapy after discharge is available at the same branch. Of the 38 branches, 31 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for a suspected fracture or spine injury call 112, or call the branch, before travelling. Insurer or TPA lists are published for 13 branches, and 21 list at least one government scheme such as CGHS, ECHS or PM-JAY; check the exact branch with your insurer or scheme.",
    faqs: [
      {
        q: "How many hospitals in Jaipur have an orthopaedics department?",
        a: "On 7 December 2026 this directory listed 38 hospital branches in Jaipur that publish an orthopaedics department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best orthopaedic hospital in Jaipur?",
        a: "We do not rank hospitals. What usually matters is the specific surgeon, how often the branch does your procedure, the total cost in writing, and whether your insurance or scheme covers that branch. Our [questions to ask before planned surgery](/blog/questions-to-ask-hospital-before-surgery) can help you compare.",
      },
      {
        q: "Can I use PM-JAY for orthopaedic surgery in Jaipur?",
        a: "Only at branches empanelled under PM-JAY, and only if you are eligible. Some branches here list PM-JAY among the schemes they accept, but confirm the exact branch on the National Health Authority’s hospital finder before you go; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
      {
        q: "Will my health insurance cover a knee or hip replacement straight away?",
        a: "Not always. Some policies list joint replacement under a specific waiting period, which IRDAI’s 2024 regulations cap at 36 months. Check your policy wording; our guide to [health insurance waiting periods](/blog/health-insurance-waiting-period-india) explains each type.",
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
        title: "IRDAI (Insurance Products) Regulations, 2024 (F. No. IRDAI/Reg/8/202/2024), Schedule III",
        publisher: "IRDAI, Gazette of India (copy hosted by the Department of Financial Services)",
        url: "https://financialservices.gov.in/sites/default/files/Act-Policies/2026-01/IRDAI--Insurance-Products--Regulations--2024.pdf",
      },
      {
        title: "About the Clinical Establishments (Registration and Regulation) Act, 2010",
        publisher: "Ministry of Health and Family Welfare",
        url: "https://clinicalestablishments.mohfw.gov.in/en/about-us",
      },
    ],
  },
  {
    kind: "city-specialty",
    state: "tamil-nadu",
    city: "chennai",
    taxon: "physical-medicine-and-rehabilitation",
    datePublished: "2026-12-07",
    factsCheckedOn: "2026-12-07",
    guidance:
      "This page lists hospital branches in Chennai that publish a physical medicine and rehabilitation department, the specialty that helps people regain movement and everyday function after an injury, surgery, stroke or long illness, usually with physiotherapy, occupational therapy and other therapies. On 7 December 2026 the directory listed 37 such branches in Chennai, and each had a current NABH listing on record: 13 held full NABH accreditation and 24 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, not a particular department or therapist. When choosing where to continue rehabilitation, ask the branch whether it offers inpatient rehabilitation beds or only outpatient sessions, which therapists are available on site, the cost per session or per package in writing, and whether the doctor who referred you will receive progress notes. If the sessions follow a hospital stay, your health insurance may pay for them as post-hospitalisation expenses within a fixed number of days, so check your policy before you start. Our data does not yet confirm round-the-clock emergency hours for these branches, and only 8 publish their insurer or TPA lists; confirm the exact branch with your insurer.",
    faqs: [
      {
        q: "How many hospitals in Chennai have a physical medicine and rehabilitation department?",
        a: "On 7 December 2026 this directory listed 37 hospital branches in Chennai that publish a physical medicine and rehabilitation department. The list is live, so the count can change.",
      },
      {
        q: "Which is the best rehabilitation hospital in Chennai?",
        a: "We do not rank hospitals. For rehabilitation, what usually matters is whether the branch offers the type of therapy you need, inpatient or outpatient, how easy it is to reach several times a week, and the cost per session in writing. Our [checklist for choosing a branch](/blog/how-to-choose-a-hospital-branch) can help.",
      },
      {
        q: "Does health insurance cover physiotherapy after discharge?",
        a: "Often, as a post-hospitalisation expense, if the treating doctor prescribed it for the condition you were admitted for and it falls within your policy’s post-hospitalisation period. See [pre- and post-hospitalisation expenses](/blog/pre-post-hospitalisation-expenses-health-insurance).",
      },
      {
        q: "Can I get cashless treatment for an inpatient rehabilitation stay?",
        a: "Only at a branch in your insurer’s network, after pre-authorisation, and only if your policy covers that admission. Check the exact branch with your insurer; our guide to [cashless hospitalisation](/blog/cashless-hospitalisation-health-insurance-india) explains the steps.",
      },
    ],
    sources: [NABH, ERSS, PMJAY],
  },
  {
    kind: "city-specialty",
    state: "karnataka",
    city: "bengaluru",
    taxon: "orthopaedics",
    datePublished: "2026-12-07",
    factsCheckedOn: "2026-12-07",
    guidance:
      "This page lists hospital branches in Bengaluru that publish an orthopaedics department, the specialty that treats bones, joints, ligaments and the spine, from fractures and sports injuries to arthritis. On 7 December 2026 the directory listed 35 such branches in Bengaluru. Of these, 34 had a current NABH listing on record: 10 held full NABH accreditation and the other 24 an entry-level certification or an NABH empanelment registration, so check which one a branch holds. NABH assesses a hospital as an organisation, so the listing tells you about the branch’s systems and safety processes, not about a particular surgeon. Before a planned procedure such as an arthroscopy or a joint replacement, ask for a written estimate with implant charges shown separately, the name of the operating surgeon, what the package includes if you need extra days, and whether physiotherapy after discharge is available at the same branch. Of the 35 branches, 23 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for a suspected fracture or spine injury call 112, or call the branch, before travelling. Only 7 branches publish their insurer or TPA lists; confirm the exact branch with your insurer.",
    faqs: [
      {
        q: "How many hospitals in Bengaluru have an orthopaedics department?",
        a: "On 7 December 2026 this directory listed 35 hospital branches in Bengaluru that publish an orthopaedics department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best orthopaedic hospital in Bengaluru?",
        a: "We do not rank hospitals. The surgeon, how often the branch does your procedure, the written cost and whether your insurer covers the branch usually matter more than a name. Our [checklist for choosing a branch](/blog/how-to-choose-a-hospital-branch) covers the questions to ask.",
      },
      {
        q: "Are these hospitals NABH accredited?",
        a: "Not all of them. Most branches here had a current NABH listing when last checked, but fewer than a third held full accreditation; the rest had an entry-level certification or another NABH listing. Each branch profile shows which. Our guide explains [what NABH accreditation means](/blog/nabh-accreditation-explained).",
      },
      {
        q: "Can I get cashless treatment or use PM-JAY for orthopaedic surgery here?",
        a: "Cashless treatment needs a branch in your insurer’s network and pre-authorisation; PM-JAY needs an empanelled branch and eligibility. Check the exact branch in both cases. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india) and our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital).",
      },
      {
        q: "Should I choose a government or a private hospital for orthopaedic surgery?",
        a: "Neither is better in general. Compare the branches you can reach on capability, total cost, waiting time and your cover. Our guide to [choosing between a government and a private hospital](/blog/government-vs-private-hospital-india) explains how.",
      },
    ],
    sources: [NABH, ERSS, PMJAY],
  },
];
