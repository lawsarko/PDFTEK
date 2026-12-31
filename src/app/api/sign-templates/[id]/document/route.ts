import { z } from "zod";
import { get, update } from "@/lib/db";
import { now } from "@/lib/ids";
import { badRequest, body, json, notFound, route } from "@/lib/http";
import { requireMember } from "@/lib/auth";
import { requireMembership } from "@/lib/billing";
import { getDocument } from "@/lib/documents";
import { getTemplate, templateDTO } from "@/lib/esign";

type P = { params: Promise<{ id: string }> };

/**
 * Points a template at another document of the same layout, such as the filled copy saved from
 * Fill form. Roles and fields stay as they are; envelopes already sent are unaffected.
 */
export const POST = route<P>(async (req, { params }) => {
  const { id } = await params;
  const row = get<{ workspace_id: string }>("SELECT workspace_id FROM sign_templates WHERE id = ?", id);
  if (!row) throw notFound("Template not found.");
  const ctx = await requireMember(row.workspace_id);
  requireMembership(ctx, "E-signature templates");
  const template = getTemplate(row.workspace_id, id);
  const { documentId } = await body(req, z.object({ documentId: z.string().max(60) }));
  const doc = getDocument(ctx, documentId);
  if (!doc.current_version_id) throw badRequest("That document has no file yet.");
  const fields = JSON.parse(template.fields_json) as { page: number }[];
  if (doc.page_count < Math.max(1, ...fields.map((f) => f.page))) throw badRequest("That document has fewer pages than the template's fields.");
  update("sign_templates", template.id, { document_id: doc.id, version_id: doc.current_version_id, page_count: doc.page_count, updated_at: now() });
  return json({ template: templateDTO(getTemplate(row.workspace_id, template.id)) });
});
