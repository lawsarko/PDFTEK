// Photo and media release: consent to use someone's photos, video, voice and name for chosen
// purposes, with a parent or guardian section for minors.
module.exports = {
  slug: "photo-media-release",
  title: "Photo and Media Release",
  subject: "Consent to use a person's photos, video, voice and name",
  keywords: ["photo release form", "media release", "model release", "consent form", "small business"],
  footer: "Photo and media release",
  ink: "#0f172a",
  accent: "#1d4ed8",
  fill: "#f5f7fb",
  soft: "#fafbfe",
  pages: ({ f, row, sec, top, cb, b, pick, sig, choice }) => [
    [
      top("Consent", "Photo and Media Release", "Permission to use photos, video or recordings of the person named below.",
        f("release_date", "Date", { span: 12, tip: "Date of this release" })),
      sec(1, "Who's asking", "", row(
        f("org_name", "Business or organization", { span: 6, tip: "Business or organization name" }),
        f("org_contact", "Contact and email", { span: 6, tip: "Organization contact and email" }),
        f("project", "Event, shoot or project", { span: 8, tip: "Event, shoot or project" }),
        f("project_date", "Date of event or shoot", { span: 4, tip: "Date of the event or shoot" }),
      )),
      sec(2, "Permission", "", `<div class="card lead"><p>I give ${b("org_name_inline", "Business or organization name", 170)} and those working with it permission to take, use and publish photographs, video and audio recordings of me, and my name, from the event or project above, without paying me unless stated below. I understand I won't approve each use and that the organization owns the recordings.</p></div>`),
      sec(3, "Where it may be used", "Tick all that apply", `<div class="opts">${[
        ["use_website", "Website"], ["use_social", "Social media"], ["use_print", "Print and brochures"], ["use_ads", "Advertising"], ["use_video", "Video and presentations"], ["use_internal", "Internal use only"],
      ].map(([n, l]) => cb(n, l, `May be used in: ${l.toLowerCase()}`)).join("")}</div>` + row(f("use_other", "Other uses", { span: 12, tip: "Other uses allowed" }))),
      sec(4, "Name and payment", "", choice("use_name", "My name may appear with the images", ["Full name", "First name only", "No name"], "How the person's name may be used") + choice("compensation", "Payment for this release", ["None", "Paid"], "Is the person paid") + row(
        f("compensation_amount", "Amount or item", { span: 6, hint: "if paid", tip: "Payment amount or item given" }),
      )),
      sec(5, "How long", "", `<p class="lead">This permission lasts ${pick("duration", ["Until I withdraw it", "For a set time"], "How long the permission lasts")} ${b("duration_detail", "Set time, e.g. 2 years", 100)}. I can withdraw it in writing for future uses; material already published or printed doesn't have to be removed.</p>`),
      sec(6, "Person", "", row(
        f("person_name", "Full name", { span: 6, tip: "Full name of the person in the photos or video" }),
        f("person_contact", "Phone or email", { span: 6, tip: "Person's phone or email" }),
        sig("person_signature", "Signature", "Signature of the person"),
        f("person_date", "Date", { span: 6, tip: "Date signed" }),
      )),
      sec(7, "Parent or guardian", "If the person is under 18", row(
        f("guardian_name", "Parent or guardian name", { span: 6, tip: "Parent or guardian name" }),
        f("guardian_relationship", "Relationship", { span: 6, tip: "Relationship to the minor" }),
        sig("guardian_signature", "Parent or guardian signature", "Parent or guardian signature"),
        f("guardian_date", "Date", { span: 6, tip: "Date signed by parent or guardian" }),
      )),
    ].join(""),
  ],
};
