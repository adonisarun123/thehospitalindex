/**
 * Government schemes that have their own hub pages. A scheme appears here only
 * when its empanelment list is imported from the scheme's own register
 * (scripts/import/import_register.py), so the hub never rests on a hospital's claim.
 * `code` is branch_payer.payer_code.
 */
type SchemeDef = {
  code: string;
  slug: string;
  name: string;
  /** Spelled-out name and who it covers; left out where we have not confirmed them from the scheme's own pages. */
  longName?: string;
  covers?: string;
  registerName: string;
  registerUrl: string;
  hasRateList: boolean;
  /** Shown on the scheme page when the import covers only part of the scheme. */
  coverageNote?: string;
};

export const SCHEMES: Record<string, SchemeDef> = {
  cghs: {
    code: "cghs",
    slug: "cghs",
    name: "CGHS",
    longName: "Central Government Health Scheme",
    covers: "serving and retired central government employees and their dependants",
    registerName: "CGHS empanelled list",
    registerUrl: "https://cghs.mohfw.gov.in/",
    hasRateList: true,
  },
  "pm-jay": {
    code: "pm-jay",
    slug: "pm-jay",
    name: "PM-JAY",
    longName: "Ayushman Bharat Pradhan Mantri Jan Arogya Yojana",
    registerName: "state health agency empanelment list",
    registerUrl: "https://ayushmanbharat.haryana.gov.in/pm-jay/",
    hasRateList: false,
    coverageNote: "So far this covers Haryana only, from the list its state health agency publishes. Other states are not included yet.",
  },
  "cchf-haryana": {
    code: "cchf-haryana",
    slug: "cchf-haryana",
    name: "CCHF (Haryana)",
    registerName: "Haryana CCHF empanelled hospital list",
    registerUrl: "https://ayushmanbharat.haryana.gov.in/cchf/",
    hasRateList: false,
  },
  "mmsy-punjab": {
    code: "mmsy-punjab",
    slug: "mmsy-punjab",
    name: "MMSY (Punjab)",
    registerName: "Punjab MMSY empanelled hospital list",
    registerUrl: "https://sha.punjab.gov.in/shapunjab/empanelled-hospitals",
    hasRateList: false,
  },
  "mhis-meghalaya": {
    code: "mhis-meghalaya",
    slug: "mhis-meghalaya",
    name: "MHIS (Meghalaya)",
    registerName: "Meghalaya MHIS empanelled hospital list",
    registerUrl: "https://mhis.org.in/empaneled-hospitals/",
    hasRateList: false,
  },
};

export type Scheme = SchemeDef;

export const getScheme = (slug: string): Scheme | null => (Object.hasOwn(SCHEMES, slug) ? SCHEMES[slug] : null);

/**
 * Insurers whose cashless network list is imported from the insurer's own published
 * list (scripts/sources/parse_insurer_lists.py). The list adds the cashless-network
 * fact only, under the same refresh window as the schemes. `code` is branch_payer.payer_code.
 */
type InsurerDef = {
  code: string;
  slug: string;
  /** Short name for menus and chips. */
  name: string;
  longName: string;
  registerName: string;
  registerUrl: string;
};

export const INSURERS: Record<string, InsurerDef> = {
  "iffco-tokio": {
    code: "iffco-tokio",
    slug: "iffco-tokio",
    name: "IFFCO Tokio",
    longName: "IFFCO Tokio General Insurance",
    registerName: "IFFCO Tokio network hospital list",
    registerUrl: "https://www.iffcotokio.co.in/",
  },
  manipalcigna: {
    code: "manipalcigna",
    slug: "manipalcigna",
    name: "ManipalCigna",
    longName: "ManipalCigna Health Insurance",
    registerName: "ManipalCigna network hospital list",
    registerUrl: "https://www.manipalcigna.com/",
  },
};

export type Insurer = InsurerDef;

export const getInsurer = (slug: string): Insurer | null => (Object.hasOwn(INSURERS, slug) ? INSURERS[slug] : null);

/** Where a payer's own list page lives, when it has one. Used to link a payer name on profiles and cards. */
export function payerPagePath(code: string): string | null {
  const scheme = Object.values(SCHEMES).find((s) => s.code === code);
  if (scheme) return `/schemes/${scheme.slug}`;
  const insurer = Object.values(INSURERS).find((i) => i.code === code);
  return insurer ? `/insurers/${insurer.slug}` : null;
}

/** The short name a payer goes by on a card: "CGHS", "IFFCO Tokio". Falls back to the name on file. */
export function payerShortName(code: string, fallback: string): string {
  return Object.values(SCHEMES).find((s) => s.code === code)?.name ?? Object.values(INSURERS).find((i) => i.code === code)?.name ?? fallback;
}
