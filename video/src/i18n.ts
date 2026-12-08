// English and French. French follows docs/FRENCH.md: "tu", course terms from its glossary, and
// French typography (narrow no-break space before ? ! ; : % $ and as the thousands separator).
export type Lang = "en" | "fr";

const NNBSP = " ";

/** French typography for strings typed with plain spaces. */
export const frType = (s: string) =>
  s
    .replace(/ ([?!;:%$])/g, `${NNBSP}$1`)
    .replace(/(\d) (\d{3})/g, `$1${NNBSP}$2`)
    .replace(/'/g, "’");

export const tr = (lang: Lang | undefined, en: string, fr: string) => (lang === "fr" ? frType(fr) : en);

/** Numbers as each language writes them: 4,100 / 4 100; 0.06 / 0,06. */
export const num = (lang: Lang | undefined, n: number, decimals = 0) => {
  const [whole, frac] = n.toFixed(decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "fr" ? "\u00a0" : ",");
  return frac ? `${grouped}${lang === "fr" ? "," : "."}${frac}` : grouped;
};
