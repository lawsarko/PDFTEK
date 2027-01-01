import { ACCESS_NOTE, SEO_CATEGORIES, SEO_TOOLS, siteUrl } from "@/lib/seo-tools";
import { PRICING_FAQ } from "@/lib/plans";
import { LOCALES, localizePath } from "@/lib/i18n/locales";
import { MAKERS } from "@/lib/makers";
import { DOC_TEMPLATES } from "@/lib/doc-templates";
import { STARTERS } from "@/lib/esign-starters";

/**
 * llms-full.txt: everything an AI assistant needs to answer questions about PDFTEK accurately,
 * in one plain-text file: every tool's purpose, steps, benefits and FAQ, plus pricing questions.
 */
export const dynamic = "force-static";

export function GET() {
  const base = siteUrl();
  const out: string[] = [
    "# PDFTEK – full reference",
    "",
    `> Online PDF workbench in ${LOCALES.length} languages. Summary: ${base}/llms.txt · Guide: ${base}/help · Pricing: ${base}/pricing`,
    "",
  ];
  for (const c of SEO_CATEGORIES) {
    out.push(`## ${c}`, "");
    for (const t of SEO_TOOLS.filter((x) => x.category === c)) {
      out.push(`### ${t.name}`, "", `URL: ${base}/${t.slug}`, "", t.lead, "", ACCESS_NOTE[t.access], "", "How to:");
      t.steps.forEach(([h, b], i) => out.push(`${i + 1}. ${h}: ${b}`));
      out.push("", "Why PDFTEK:", ...t.benefits.map((b) => `- ${b}`), "", "Questions:");
      for (const [q, a] of t.faq) out.push(`- Q: ${q}`, `  A: ${a}`);
      out.push("", `Also available in other languages, e.g. ${base}${localizePath(`/${t.slug}`, "es")} (Spanish), ${base}${localizePath(`/${t.slug}`, "fr")} (French).`, "");
    }
  }
  out.push("## Document makers (download with the free Pro trial, a Day Pass, Pro or Team)", "");
  for (const m of MAKERS) {
    out.push(`### ${m.name}`, "", `URL: ${base}/${m.slug}`, "", m.description, "", m.lead, "", "How to:");
    m.steps.forEach((st, i) => out.push(`${i + 1}. ${st.title}: ${st.body}`));
    out.push("", "Questions:");
    for (const f of m.faq) out.push(`- Q: ${f.question}`, `  A: ${f.answer}`);
    out.push("");
  }
  out.push("## Free fillable document templates", "", `All templates: ${base}/templates`, "");
  for (const d of DOC_TEMPLATES) out.push(`- [${d.heading}](${base}/templates/${d.slug}): ${d.description} PDF: ${base}/forms/${d.slug}.pdf`);
  out.push("", "## Ready-made e-signature templates", "", `Each has every signer's signature, printed-name and date fields already placed. The sender's own role is filled in with their name and email; extra signers (second tenant, spouse, guardian) are optional. Fill in the details in Fill form, then send, bulk send or share a signing link. Needs a Day Pass, Pro or Team. ${base}/esignature-templates#ready-made`, "");
  for (const x of STARTERS) out.push(`- ${x.name}: ${x.who}. Signers: ${x.roles.map((r) => r.label + (r.optional ? " (optional)" : "")).join(", ")}. ${base}/templates/${x.slug}`);
  out.push("");
  out.push("## Pricing questions", "");
  for (const [q, a] of PRICING_FAQ) out.push(`- Q: ${q}`, `  A: ${a}`);
  out.push("");
  return new Response(out.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
