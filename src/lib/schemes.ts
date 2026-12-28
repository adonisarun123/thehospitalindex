/**
 * Government schemes that have their own hub pages. A scheme appears here only
 * when its empanelment list is imported from the scheme's own register
 * (scripts/import/import_register.py), so the hub never rests on a hospital's claim.
 * `code` is branch_payer.payer_code.
 */
export const SCHEMES = {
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
} as const;

export type Scheme = (typeof SCHEMES)[keyof typeof SCHEMES];

export const getScheme = (slug: string): Scheme | null =>
  Object.hasOwn(SCHEMES, slug) ? SCHEMES[slug as keyof typeof SCHEMES] : null;
