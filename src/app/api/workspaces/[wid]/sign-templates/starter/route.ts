import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { PDFDocument } from "pdf-lib";
import { insert } from "@/lib/db";
import { id, now } from "@/lib/ids";
import { badRequest, body, json, route } from "@/lib/http";
import { rateLimit, requireMember } from "@/lib/auth";
import { requireMembership } from "@/lib/billing";
import { createDocument } from "@/lib/documents";
import { docFileName, docTemplate } from "@/lib/doc-templates";
import { starterBySlug } from "@/lib/esign-starters";
import { getTemplate, templateDTO, validateTemplate, type FieldKind, type TemplateField, type TemplateRole } from "@/lib/esign";
import { logActivity } from "@/lib/activity";

type P = { params: Promise<{ wid: string }> };

/** Where each named box sits, as page fractions measured from the top left (the template format). */
async function boxes(pdf: Buffer) {
  const doc = await PDFDocument.load(pdf);
  const pages = doc.getPages();
  const out = new Map<string, { page: number; x: number; y: number; w: number; h: number }[]>();
  for (const field of doc.getForm().getFields()) {
    for (const w of field.acroField.getWidgets()) {
      const ref = w.P();
      const pi = Math.max(0, pages.findIndex((p) => p.ref === ref));
      const { width, height } = pages[pi].getSize();
      const r = w.getRectangle();
      const list = out.get(field.getName()) ?? [];
      list.push({ page: pi + 1, x: r.x / width, y: (height - r.y - r.height) / height, w: r.width / width, h: r.height / height });
      out.set(field.getName(), list);
    }
  }
  return { out, pageCount: pages.length };
}

/**
 * Creates a ready-made e-signature template: copies the document template's PDF into the
 * workspace and sets up its roles and fields from the PDF's own signature, name and date boxes.
 */
export const POST = route<P>(async (req, { params }) => {
  const { wid } = await params;
  const ctx = await requireMember(wid);
  requireMembership(ctx, "E-signature templates");
  const input = await body(req, z.object({ slug: z.string().max(80), optional: z.array(z.string().max(40)).max(10).default([]) }));
  const starter = starterBySlug(input.slug);
  const dt = docTemplate(input.slug);
  if (!starter || !dt) throw badRequest("That template isn't available.");
  rateLimit(`starter:${ctx.user.id}`, 30, 3600_000);

  const data = await fs.readFile(path.join(process.cwd(), "public", "forms", `${dt.slug}.pdf`));
  const { out, pageCount } = await boxes(data);
  const chosen = starter.roles.filter((r) => !r.optional || input.optional.includes(r.key));
  const meEmail = !ctx.user.is_guest && ctx.user.email && !ctx.user.email.endsWith(".invalid") ? ctx.user.email : "";
  const roles: TemplateRole[] = chosen.map((r) => ({
    key: r.key,
    label: r.label,
    ...(r.me && meEmail ? { name: ctx.user.name || meEmail.split("@")[0], email: meEmail } : {}),
  }));
  const fields: TemplateField[] = [];
  const place = (roleKey: string, names: string[] | undefined, kind: FieldKind) => {
    for (const n of names ?? []) for (const b of out.get(n) ?? []) fields.push({ roleKey, kind, ...b, w: Math.max(0.01, b.w), h: Math.max(0.005, b.h) });
  };
  for (const r of chosen) {
    place(r.key, [r.signature], "signature");
    place(r.key, r.name, "name");
    place(r.key, r.date, "date");
    place(r.key, r.text, "text");
  }
  validateTemplate(roles, fields, pageCount);

  const doc = await createDocument({ workspaceId: wid, userId: ctx.user.id, name: docFileName(dt), data, tags: ["template"] });
  const tid = id("stp_");
  insert("sign_templates", {
    id: tid,
    workspace_id: wid,
    name: starter.name,
    document_id: doc.id,
    version_id: doc.current_version_id,
    page_count: pageCount,
    title: starter.title,
    message: starter.message,
    sequential: starter.sequential ? 1 : 0,
    roles_json: JSON.stringify(roles),
    fields_json: JSON.stringify(fields),
    created_by: ctx.user.id,
    created_at: now(),
    updated_at: now(),
  });
  logActivity({ workspaceId: wid, userId: ctx.user.id, action: "template_created", documentId: doc.id, meta: { name: starter.name, starter: starter.slug } });
  return json({ template: templateDTO(getTemplate(wid, tid)), documentId: doc.id });
});
