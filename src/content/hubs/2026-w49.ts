import type { HubPage, Source } from "@/content/types";

const NABH: Source = { title: "Frequently asked questions on accreditation", publisher: "NABH", url: "https://portal.nabh.co/faq.aspx" };
const ERSS: Source = { title: "About the Emergency Response Support System (112)", publisher: "Emergency Response Support System, Government of India", url: "https://112.gov.in/about" };

export const hubs: HubPage[] = [
  {
    kind: "city-specialty",
    state: "maharashtra",
    city: "pune",
    taxon: "general-surgery",
    datePublished: "2026-11-30",
    factsCheckedOn: "2026-11-30",
    guidance:
      "This page lists hospital branches in Pune that publish a general surgery department, the specialty that handles common operations on the abdomen and soft tissues, such as hernia, gallbladder and appendix surgery, and the surgical care of injuries. On 30 November 2026 the directory listed 40 such branches in Pune. Each had a current NABH listing on record when last checked, but only 17 held full NABH hospital accreditation; the others held an entry-level certification or another NABH listing. An NABH listing describes the organisation's systems and standards, not an individual surgeon. Before a planned operation, ask the branch which surgeon will operate, whether the procedure is done open or by keyhole and how that changes the price, and for a written estimate that shows consumables and the room category separately. 18 of these branches are recorded as having an emergency department, but none has confirmed round-the-clock hours in our data, so after an accident or with sudden severe pain call 112 or go to the nearest emergency department. Only 13 branches publish the insurers and TPAs they work with; check the exact branch with your insurer.",
    faqs: [
      {
        q: "How many hospitals in Pune do general surgery?",
        a: "On 30 November 2026 this directory listed 40 hospital branches in Pune that publish a general surgery department. The list above is live, so the count changes as branches are added, rechecked or removed.",
      },
      {
        q: "Which is the best hospital for general surgery in Pune?",
        a: "We do not rank hospitals. For a planned operation, the surgeon, how often the branch does your procedure, the written total cost and whether your insurer covers that branch usually matter most. Our [questions to ask before surgery](/blog/questions-to-ask-hospital-before-surgery) can help you compare.",
      },
      {
        q: "Are these hospitals NABH accredited?",
        a: "Every branch here had a current NABH listing when last checked, but on 30 November 2026 only 17 of the 40 held full NABH hospital accreditation; the rest held an entry-level certification or another NABH listing. Each branch profile shows which. Our guide explains [what NABH accreditation means](/blog/nabh-accreditation-explained).",
      },
      {
        q: "Can I get cashless treatment for surgery here?",
        a: "Only at branches in your insurer's network, after pre-authorisation. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india), and if a claim is refused, [how to appeal a rejected claim](/blog/health-insurance-claim-rejected-how-to-appeal). For PM-JAY, check the branch is empanelled; our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital) explains how.",
      },
      {
        q: "Is treatment after a road accident cashless?",
        a: "A road accident victim is entitled to cashless treatment of up to ₹1.5 lakh for up to seven days at a designated hospital under the scheme now called PM-RAHAT. Go to the nearest hospital first. Our [road accident guide](/blog/road-accident-cashless-treatment-pm-rahat) explains how it works.",
      },
    ],
    sources: [NABH, ERSS],
  },
  {
    kind: "city-specialty",
    state: "karnataka",
    city: "bengaluru",
    taxon: "paediatrics",
    datePublished: "2026-11-30",
    factsCheckedOn: "2026-11-30",
    guidance:
      "This page lists hospital branches in Bengaluru that publish a paediatrics department, the specialty for the medical care of babies, children and adolescents. On 30 November 2026 the directory listed 40 such branches in Bengaluru. Each had a current NABH listing on record when last checked, but only 18 held full NABH hospital accreditation; the others held an entry-level certification or another NABH listing. A paediatrics department is not the same as a neonatal intensive care unit (NICU) or a paediatric intensive care unit (PICU), so if a newborn or a seriously ill child may need intensive care, ask the branch whether it has a NICU or PICU on site, whether a paediatrician is in the hospital at all hours, and where a child would be transferred if more care were needed. 20 of these branches are recorded as having an emergency department, but none has confirmed round-the-clock hours in our data, so if a child seems seriously unwell go to the nearest emergency department or call 112. Only 11 branches publish the insurers and TPAs they work with; confirm the exact branch with your insurer before a planned admission.",
    faqs: [
      {
        q: "How many children's hospitals are there in Bengaluru?",
        a: "On 30 November 2026 this directory listed 40 hospital branches in Bengaluru with a paediatrics department. Most are general or multispecialty hospitals with a paediatrics department rather than stand-alone children's hospitals.",
      },
      {
        q: "Which is the best children's hospital in Bengaluru?",
        a: "We do not rank hospitals. For a child, distance, round-the-clock paediatric cover, intensive care if it may be needed, and whether your insurance or scheme covers the branch usually matter most. Our [checklist for choosing a branch](/blog/how-to-choose-a-hospital-branch) can help.",
      },
      {
        q: "Does every hospital with a paediatrics department have a NICU?",
        a: "No. A NICU is a separate intensive care unit for newborns. Ask the branch whether it has one on site. Our guide explains [what a NICU is and what to ask](/blog/what-is-a-nicu-delivery-hospital-india).",
      },
      {
        q: "Can I use health insurance or PM-JAY for a child's admission here?",
        a: "Only at branches in your insurer's network or empanelled under PM-JAY; check the exact branch first. See [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india) and our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital).",
      },
    ],
    sources: [NABH, ERSS],
  },
  {
    kind: "city-specialty",
    state: "tamil-nadu",
    city: "chennai",
    taxon: "obstetrics-and-gynaecology",
    datePublished: "2026-11-30",
    factsCheckedOn: "2026-11-30",
    guidance:
      "This page lists hospital branches in Chennai that publish an obstetrics and gynaecology department, which covers pregnancy care, childbirth and conditions of the female reproductive system. On 30 November 2026 the directory listed 39 such branches in Chennai. Each had a current NABH listing on record when last checked, but only 11 held full NABH hospital accreditation; the others held an entry-level certification or another NABH listing. If you are choosing a branch for a planned delivery, ask whether it has a neonatal intensive care unit (NICU) on site or where a baby would be transferred, whether an anaesthetist and a paediatrician are available at all hours, and what the delivery package includes for a normal and a caesarean birth and what is billed separately. Maternity cover in health insurance often comes with a waiting period, so check your policy. 26 of these branches are recorded as having an emergency department, but none has confirmed round-the-clock hours in our data, so in labour or a pregnancy emergency go to the nearest hospital or call 112. Only 7 branches publish the insurers and TPAs they work with.",
    faqs: [
      {
        q: "How many maternity hospitals are there in Chennai?",
        a: "On 30 November 2026 this directory listed 39 hospital branches in Chennai with an obstetrics and gynaecology department. Many are general or multispecialty hospitals rather than stand-alone maternity homes.",
      },
      {
        q: "Which is the best maternity hospital in Chennai?",
        a: "We do not rank hospitals. Your obstetrician, round-the-clock cover, newborn care on site, distance from home and the written package price usually matter most. Our [admission checklist](/blog/hospital-admission-checklist) helps you prepare.",
      },
      {
        q: "Does the hospital need a NICU for my delivery?",
        a: "That depends on your pregnancy, which your obstetrician can advise on. Whatever you choose, ask what newborn care the branch has and where your baby would go if more care were needed. See [what a NICU is and what to ask](/blog/what-is-a-nicu-delivery-hospital-india).",
      },
      {
        q: "Does health insurance cover delivery?",
        a: "Only if your policy includes maternity cover, often after a waiting period. Confirm the branch is in your insurer's network; see [how cashless hospitalisation works](/blog/cashless-hospitalisation-health-insurance-india). For PM-JAY, check the branch is empanelled using our [PM-JAY guide](/blog/ayushman-bharat-pm-jay-find-empanelled-hospital).",
      },
    ],
    sources: [NABH, ERSS],
  },
];
