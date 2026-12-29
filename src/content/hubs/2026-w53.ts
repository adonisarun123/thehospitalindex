import type { HubPage, Source } from "@/content/types";

const NABH: Source = { title: "Frequently asked questions on accreditation", publisher: "NABH", url: "https://portal.nabh.co/faq.aspx" };
const ERSS: Source = {
  title: "Launch of the Emergency Response Support System (ERSS, Dial 112) (20 September 2019)",
  publisher: "Press Information Bureau",
  url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1585706",
};
const PMJAY: Source = { title: "PM-JAY: scheme overview", publisher: "National Health Authority", url: "https://nha.gov.in/PM-JAY" };
const NPPA_KNEE: Source = {
  title: "Order S.O. 5190(E), 14 November 2025: extension of knee implant ceiling prices (Gazette of India)",
  publisher: "National Pharmaceutical Pricing Authority (Gazette copy hosted by Medical Dialogues)",
  url: "https://medicaldialogues.in/pdf_upload/b52a0247b101a700e7263b2e7567ef1c-309127.pdf",
};

export const hubs: HubPage[] = [
  {
    kind: "city-specialty",
    state: "tamil-nadu",
    city: "chennai",
    taxon: "oncology",
    datePublished: "2026-12-28",
    factsCheckedOn: "2026-12-28",
    guidance:
      "This page lists hospital branches in Chennai that publish an oncology department, the specialty for the diagnosis and treatment of cancer. On 28 December 2026 the directory listed 33 such branches in Chennai, and each had a current NABH listing on record: 10 held full NABH accreditation and 23 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, so the listing tells you about the branch’s systems and safety processes, not about a particular doctor or treatment. Before starting treatment, ask the branch which treatments are given on site and which are referred elsewhere, who will coordinate your care across visits, and for a written estimate for each stage or cycle, with medicines shown separately. Of the 33 branches, 25 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so in an emergency call 112, or call the branch, before travelling. Only 7 publish their insurer or TPA lists, and none has published a government scheme list with us; confirm the exact branch with your insurer or scheme.",
    faqs: [
      {
        q: "How many hospitals in Chennai have an oncology department?",
        a: "On 28 December 2026 this directory listed 33 hospital branches in Chennai that publish an oncology department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best cancer hospital in Chennai?",
        a: "We do not rank hospitals. Compare specific branches on which treatments they give on site, who coordinates your care, what the written estimate covers, and whether your insurance or scheme is accepted there. Our guide to [choosing a hospital branch](/blog/how-to-choose-a-hospital-branch) can help.",
      },
      {
        q: "Can I use Ayushman Bharat PM-JAY for cancer treatment in Chennai?",
        a: "PM-JAY lists oncology among the care it covers, cashless, at empanelled hospitals, up to ₹5 lakh per family per year. None of the branches on this page has published a scheme list with us, so search the National Health Authority’s hospital finder for the branch first; see our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital).",
      },
      {
        q: "Can I get cashless cancer treatment with health insurance?",
        a: "Only at branches in your insurer’s network, after pre-authorisation. Few branches here publish their insurer lists, so check the exact branch with your insurer. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india).",
      },
      {
        q: "How can I check a cancer treatment bill?",
        a: "Ask for the itemised bill and compare it with the written estimate. Our guide to [checking a hospital bill](/blog/how-to-check-hospital-bill-overcharging-india) explains what to look for and how to raise a dispute.",
      },
    ],
    sources: [NABH, ERSS, PMJAY],
  },
  {
    kind: "city-specialty",
    state: "maharashtra",
    city: "mumbai",
    taxon: "orthopaedics",
    datePublished: "2026-12-28",
    factsCheckedOn: "2026-12-28",
    guidance:
      "This page lists hospital branches in Mumbai that publish an orthopaedics department, the specialty for bones, joints, ligaments and the spine, including fractures and joint replacement. On 28 December 2026 the directory listed 32 such branches in Mumbai. Of these, 30 had a current NABH listing on record: 13 held full NABH accreditation and 17 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, not a particular surgeon. Before a planned operation, ask who will operate, how physiotherapy is arranged after surgery, and for a written estimate that lists any implant separately with its brand and batch number, as the national price order for knee implants requires. Of the 32 branches, 14 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for a serious injury call 112, or call the branch, before travelling. Insurer or TPA lists are published for 13 branches, and only 2 list a government scheme. Check the exact branch with your insurer or scheme before a planned admission.",
    faqs: [
      {
        q: "How many orthopaedic hospitals are there in Mumbai?",
        a: "On 28 December 2026 this directory listed 32 hospital branches in Mumbai that publish an orthopaedics department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best hospital for knee replacement in Mumbai?",
        a: "We do not rank hospitals. Compare specific branches on who will operate, how often they do the procedure, what the written estimate includes and whether your insurance is accepted. See [knee replacement: how to compare hospitals](/blog/knee-replacement-hospital-cost-implant-price-india).",
      },
      {
        q: "Is the price of a knee implant fixed?",
        a: "The National Pharmaceutical Pricing Authority has capped knee implant prices since 2017, and only GST may be added. The current extension runs to 15 January 2027. Our [knee replacement guide](/blog/knee-replacement-hospital-cost-implant-price-india) explains what the bill must show.",
      },
      {
        q: "Can I get cashless orthopaedic surgery with health insurance?",
        a: "Only at branches in your insurer’s network, after pre-authorisation. Check the exact branch with your insurer, and ask for an estimate of your own share, including [non-payable items](/blog/non-payable-items-hospital-bill-health-insurance).",
      },
      {
        q: "Can I use Ayushman Bharat PM-JAY at these hospitals?",
        a: "Only at branches empanelled under PM-JAY. Few branches on this page have published a scheme list with us, so search the National Health Authority’s hospital finder for the branch before you go; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
    ],
    sources: [NABH, ERSS, PMJAY, NPPA_KNEE],
  },
  {
    kind: "city-specialty",
    state: "delhi",
    city: "delhi",
    taxon: "orthopaedics",
    datePublished: "2026-12-28",
    factsCheckedOn: "2026-12-28",
    guidance:
      "This page lists hospital branches in Delhi that publish an orthopaedics department, the specialty for bones, joints, ligaments and the spine, including fractures and joint replacement. On 28 December 2026 the directory listed 32 such branches in Delhi, and each had a current NABH listing on record: 20 held full NABH accreditation and 12 an entry-level certification or an NABH empanelment registration. NABH assesses a hospital as an organisation, not a particular surgeon. Before a planned operation, ask who will operate, how physiotherapy is arranged after surgery, and for a written estimate that lists any implant separately with its brand and batch number. Of the 32 branches, 19 list an emergency department, but none has round-the-clock emergency hours confirmed in our data, so for a serious injury call 112, or call the branch, before travelling. Insurer or TPA lists are published for 17 branches, and 10 list at least one government scheme: CGHS at 9 branches, ECHS at 6, and ESIC and PM-JAY at 2 each. Check the exact branch with your insurer or scheme before a planned admission.",
    faqs: [
      {
        q: "How many orthopaedic hospitals are there in Delhi?",
        a: "On 28 December 2026 this directory listed 32 hospital branches in Delhi that publish an orthopaedics department. The list above is live, so the count can change as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best orthopaedic hospital in Delhi?",
        a: "We do not rank hospitals. Compare specific branches on who will operate, what the written estimate includes, and whether your insurance or scheme is accepted there. Our [questions to ask before planned surgery](/blog/questions-to-ask-hospital-before-surgery) can help.",
      },
      {
        q: "Which orthopaedic hospitals in Delhi accept CGHS?",
        a: "On 28 December 2026, 9 branches on this page listed CGHS with us. What a hospital lists with us may not show which treatments it accepts CGHS for, or whether that has changed, so confirm with the branch and CGHS before a planned admission.",
      },
      {
        q: "Is the price of a knee implant fixed?",
        a: "The National Pharmaceutical Pricing Authority has capped knee implant prices since 2017, and only GST may be added. The current extension runs to 15 January 2027. See our [knee replacement guide](/blog/knee-replacement-hospital-cost-implant-price-india).",
      },
      {
        q: "Can I use Ayushman Bharat PM-JAY at these hospitals?",
        a: "Only at branches empanelled under PM-JAY; 2 branches here list it with us. Search the National Health Authority’s hospital finder for the exact branch before you go; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
    ],
    sources: [NABH, ERSS, PMJAY, NPPA_KNEE],
  },
];
