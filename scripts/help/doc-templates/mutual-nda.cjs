// Mutual non-disclosure agreement: both sides share and protect confidential information for a
// stated purpose. Includes the standard exclusions, compelled disclosure, return or destruction,
// no license, remedies and the US Defend Trade Secrets Act notice.
module.exports = {
  slug: "mutual-nda",
  title: "Mutual Non-Disclosure Agreement",
  subject: "Mutual NDA for two parties sharing confidential information",
  keywords: ["mutual NDA", "non-disclosure agreement", "confidentiality agreement", "small business"],
  footer: "Mutual non-disclosure agreement",
  ink: "#0f172a",
  accent: "#1d4ed8",
  fill: "#f5f7fb",
  soft: "#fafbfe",
  pages: ({ f, row, sec, top, party, clause, clauses, b, signers }) => [
    [
      top("NDA", "Mutual Non-Disclosure Agreement", "Both parties will share confidential information and agree to protect it.",
        f("effective_date", "Effective date", { span: 12, tip: "Date this agreement takes effect" })),
      `<div class="parties">
        ${party("Party A", f("party_a_name", "Legal name", { span: 12, tip: "Party A legal name" }) + f("party_a_address", "Address", { span: 12, tip: "Party A address" }))}
        ${party("Party B", f("party_b_name", "Legal name", { span: 12, tip: "Party B legal name" }) + f("party_b_address", "Address", { span: 12, tip: "Party B address" }))}
      </div>`,
      sec(1, "Purpose", "Why the information is being shared", row(f("purpose", "Purpose", { span: 12, t: "multi", h: 40, hint: "e.g. to discuss a possible partnership", tip: "Purpose for sharing confidential information" }))),
      sec(2, "Terms", "", clauses([
        clause("2.1", "Confidential information", `<p>Any non-public business, technical or financial information one party (the discloser) shares with the other (the recipient) for the purpose above, in any form, that's marked confidential or that a reasonable person would understand to be confidential.</p>`),
        clause("2.2", "What isn't covered", `<p>Information that is or becomes public through no fault of the recipient; that the recipient already knew or develops independently; or that it receives lawfully from someone else without a duty of confidence.</p>`),
        clause("2.3", "Protecting it", `<p>The recipient uses the information only for the purpose, protects it with at least reasonable care, and shares it only with its people and advisers who need to know it and are bound by similar duties.</p>`),
        clause("2.4", "Required by law", `<p>If the law or a court requires disclosure, the recipient may disclose what's required, after telling the discloser promptly if the law allows, so it can seek protection.</p>`),
        clause("2.5", "Returning it", `<p>When asked, or when talks end, the recipient returns or destroys the information, except copies it must keep by law, which stay confidential.</p>`),
        clause("2.6", "How long", `<p>This agreement covers information shared within ${b("disclosure_years", "Years during which information is shared under this NDA", 30)} years of the effective date. Duties last ${b("duty_years", "Years the confidentiality duty lasts", 30)} years after each disclosure, and for trade secrets as long as they remain trade secrets.</p>`),
        clause("2.7", "No other rights", `<p>Sharing gives no license or ownership. Neither party must share anything or enter any further deal. Information is shared as is.</p>`),
        clause("2.8", "Remedies", `<p>A breach could cause harm money can't fully fix, so the discloser may seek a court order to stop it, as well as other remedies.</p>`),
        clause("2.9", "Whistleblower notice", `<p>Under the Defend Trade Secrets Act, a person isn't liable for disclosing a trade secret in confidence to a government official or a lawyer solely to report or investigate a suspected violation of law, or in a sealed court filing.</p>`),
        clause("2.10", "General", `<p>This is the whole agreement on this subject; changes must be in writing and signed by both. It's governed by the laws of ${b("governing_law", "State whose laws govern this agreement", 100)}.</p>`),
      ])),
      sec(3, "Signatures", "Both parties agree to this NDA", signers([["party_a", "Party A", true], ["party_b", "Party B", true]])),
    ].join(""),
  ],
};
