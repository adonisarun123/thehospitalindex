import type { HubPage, Source } from "@/content/types";

const NABH: Source = { title: "Frequently asked questions on accreditation", publisher: "NABH", url: "https://portal.nabh.co/faq.aspx" };
const ERSS: Source = {
  title: "Launch of the Emergency Response Support System (ERSS, Dial 112) (20 September 2019)",
  publisher: "Press Information Bureau",
  url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1585706",
};
const PMJAY: Source = { title: "PM-JAY: scheme overview", publisher: "National Health Authority", url: "https://nha.gov.in/PM-JAY" };
const IRDAI_FAQ: Source = {
  title: "You and your health insurance policy: FAQs",
  publisher: "IRDAI, Policyholder website",
  url: "https://www.policyholder.gov.in/you_and_your_health_insurance_policy_faqs.aspx",
};

export const hubs: HubPage[] = [
  {
    kind: "city-specialty",
    state: "tamil-nadu",
    city: "chennai",
    taxon: "general-surgery",
    datePublished: "2026-12-21",
    factsCheckedOn: "2026-12-21",
    guidance:
      "This page lists hospital branches in Chennai that publish a general surgery department, the specialty for operations on the abdomen and its organs, hernias, and the skin and soft tissue, among others. On 21 December 2026 the directory listed 34 such branches in Chennai, and each had a current NABH listing on record: 8 held full NABH accreditation and 26 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, so the listing tells you about the branch’s systems and safety processes, not about a particular surgeon. Before a planned operation, ask the branch who will operate, whether the procedure will be done as day care or needs an overnight stay, and for a written estimate that shows the surgeon’s fee, theatre charges, consumables and any mesh or implant separately. Of the 34 branches, 21 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for sudden severe pain or an injury call 112, or call the branch, before travelling. Only 7 publish their insurer or TPA lists, and none has published a government scheme list with us; confirm the exact branch with your insurer or scheme.",
    faqs: [
      {
        q: "How many hospitals in Chennai have a general surgery department?",
        a: "On 21 December 2026 this directory listed 34 hospital branches in Chennai that publish a general surgery department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best hospital for general surgery in Chennai?",
        a: "We do not rank hospitals. What usually matters is the surgeon who will operate, how often the branch does your procedure, the total cost in writing, and whether your insurance covers that branch. Our [questions to ask before planned surgery](/blog/questions-to-ask-hospital-before-surgery) can help you compare.",
      },
      {
        q: "Will my health insurance pay if I go home the same day after surgery?",
        a: "It can, if the procedure counts as day care treatment under your policy. IRDAI defines day care treatment as a procedure under anaesthesia done in less than 24 hours because of technological advancement. Our guide to [day care treatment](/blog/day-care-treatment-health-insurance) explains what to check.",
      },
      {
        q: "Can I get cashless treatment for surgery at these hospitals?",
        a: "Only at branches in your insurer’s network, after pre-authorisation. Few branches here publish their insurer lists, so check the exact branch with your insurer. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india).",
      },
      {
        q: "Can I use Ayushman Bharat PM-JAY at these hospitals?",
        a: "Only at branches empanelled under PM-JAY. None of the branches on this page has published a scheme list with us, so search the National Health Authority’s hospital finder for the branch before you go; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
    ],
    sources: [NABH, ERSS, PMJAY, IRDAI_FAQ],
  },
  {
    kind: "city-specialty",
    state: "rajasthan",
    city: "jaipur",
    taxon: "general-surgery",
    datePublished: "2026-12-21",
    factsCheckedOn: "2026-12-21",
    guidance:
      "This page lists hospital branches in Jaipur that publish a general surgery department, the specialty for operations on the abdomen and its organs, hernias, and the skin and soft tissue, among others. On 21 December 2026 the directory listed 33 such branches in Jaipur. Of these, 32 had a current NABH listing on record: 25 held full NABH accreditation and the other 7 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, not a particular surgeon. Before a planned operation, ask who will operate, how many days the package covers, and for a written estimate with consumables and any mesh or implant shown separately. Of the 33 branches, 27 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for sudden severe pain or an injury call 112, or call the branch, before travelling. Insurer or TPA lists are published for 12 branches, and 17 list at least one government scheme: CGHS and ECHS at 10 branches each, PM-JAY at 9 and ESIC at 8. Check the exact branch with your insurer or scheme before a planned admission.",
    faqs: [
      {
        q: "How many hospitals in Jaipur have a general surgery department?",
        a: "On 21 December 2026 this directory listed 33 hospital branches in Jaipur that publish a general surgery department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best hospital for general surgery in Jaipur?",
        a: "We do not rank hospitals. What usually matters is the surgeon, how often the branch does your procedure, the total cost in writing, and whether your insurance or scheme covers that branch. Our [questions to ask before planned surgery](/blog/questions-to-ask-hospital-before-surgery) can help you compare.",
      },
      {
        q: "Can I use PM-JAY or the Ayushman Vay Vandana card for surgery in Jaipur?",
        a: "Only at branches empanelled under PM-JAY, and only if you are eligible; everyone aged 70 or above can get a Vay Vandana card. Some branches here list PM-JAY, but confirm the exact branch on the National Health Authority’s hospital finder. See our guide to the [Ayushman Vay Vandana card](/blog/ayushman-vay-vandana-card-senior-citizens-70).",
      },
      {
        q: "Can a hospital in Rajasthan ask for a deposit before emergency treatment?",
        a: "Rajasthan’s Right to Health Act, 2022 gives residents a right to emergency treatment without prepayment, but we could not confirm that its rules are in operation. Our guide on [deposits before emergency treatment](/blog/hospital-deposit-before-emergency-treatment-india) explains what applies and what to do at the desk.",
      },
    ],
    sources: [
      NABH,
      ERSS,
      PMJAY,
      {
        title: "The Rajasthan Right to Health Act, 2022 (Act No. 7 of 2023)",
        publisher: "Government of Rajasthan (copy hosted by PRS Legislative Research)",
        url: "https://prsindia.org/files/bills_acts/acts_states/rajasthan/2023/Act7of2023Rajasthan.pdf",
      },
    ],
  },
  {
    kind: "city-specialty",
    state: "maharashtra",
    city: "pune",
    taxon: "obstetrics-and-gynaecology",
    datePublished: "2026-12-21",
    factsCheckedOn: "2026-12-21",
    guidance:
      "This page lists hospital branches in Pune that publish an obstetrics and gynaecology department, the specialty for pregnancy and childbirth and for conditions of the female reproductive system. On 21 December 2026 the directory listed 33 such branches in Pune, and each had a current NABH listing on record: 17 held full NABH accreditation and 16 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, not a particular obstetrician. Before booking a delivery, ask whether an obstetrician and an anaesthetist are available at all hours, whether there is a neonatal intensive care unit on site, and for the package price for a normal delivery and for a caesarean section in writing, with what each leaves out. Of the 33 branches, 13 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so in an emergency during pregnancy go to the nearest emergency department or call 112. Only 8 publish their insurer or TPA lists and 4 list a government scheme; check your maternity cover and the exact branch with your insurer.",
    faqs: [
      {
        q: "How many maternity hospitals are there in Pune?",
        a: "On 21 December 2026 this directory listed 33 hospital branches in Pune that publish an obstetrics and gynaecology department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best maternity hospital in Pune?",
        a: "We do not rank hospitals. What matters is what the branch can do at any hour, newborn care on site, distance from home and the price in writing. Our guide on [how to choose a hospital for delivery](/blog/how-to-choose-hospital-for-delivery-india) lists the questions to ask.",
      },
      {
        q: "Does every hospital here have a NICU?",
        a: "Not necessarily. A NICU is a separate intensive care unit for newborns. Ask the branch directly; our guide explains [what a NICU is and how to check](/blog/what-is-a-nicu-delivery-hospital-india).",
      },
      {
        q: "Will my health insurance cover delivery at these hospitals, and can it be cashless?",
        a: "Usually only if your policy includes maternity cover and its waiting period is over, and cashless only at branches in your insurer’s network. Few branches here publish insurer lists, so check the exact branch with your insurer well before the due date.",
      },
      {
        q: "Is delivery free in government hospitals in Pune?",
        a: "Under the Janani Shishu Suraksha Karyakram, every pregnant woman delivering in a public health institution is entitled to free delivery, including caesarean section. Our data does not yet record ownership for most branches on this page, so ask a branch whether it is a public health institution. Our guide on [how to choose a hospital for delivery](/blog/how-to-choose-hospital-for-delivery-india) explains the scheme.",
      },
    ],
    sources: [
      NABH,
      ERSS,
      {
        title: "Steps taken for the care, nutrition and welfare of pregnant women (7 August 2026)",
        publisher: "Press Information Bureau, Ministry of Health and Family Welfare",
        url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2296125&reg=48&lang=2",
      },
    ],
  },
];
