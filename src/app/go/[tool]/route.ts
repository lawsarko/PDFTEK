import fs from "node:fs/promises";
import path from "node:path";
import { currentOrGuest, rateLimit } from "@/lib/auth";
import { createDocument } from "@/lib/documents";
import { docFileName, docTemplate } from "@/lib/doc-templates";

/**
 * Deep links from the marketing menu ("/go/pdf-to-word", "/go/sign", …) straight into the right
 * tool. Visitors without an account get a guest session, so free tools work without signing up.
 */
const PICK = (action: string) => `/tools?tool=pick&do=${action}`;
const TASKS: Record<string, string> = {
  "to-pdf": "/tools?tool=topdf",
  "word-to-pdf": "/tools?tool=topdf",
  "excel-to-pdf": "/tools?tool=topdf",
  "powerpoint-to-pdf": "/tools?tool=topdf",
  "jpg-to-pdf": "?add=images",
  "scan-to-pdf": "?add=scan",
  "pdf-to-word": PICK("convert-docx"),
  "pdf-to-excel": PICK("convert-xlsx"),
  "bank-statement-to-excel": "/to-excel?kind=statement",
  "invoice-to-excel": "/to-excel?kind=invoice",
  "bulk-convert": "/to-excel?kind=bulk",
  "request-documents": "/requests?new=1",
  "pdf-to-powerpoint": PICK("convert-pptx"),
  "pdf-to-jpg": PICK("convert-jpg"),
  edit: PICK("edit"),
  "fill-form": PICK("fill"),
  sign: PICK("sign"),
  ask: PICK("ask"),
  "read-aloud": PICK("read"),
  translate: PICK("translate"),
  "esign-templates": "/signatures?tab=templates",
  "signing-links": "/signatures?tab=links",
  cloud: "?add=cloud",
  "email-in": "/settings?tab=integrations",
  ocr: PICK("ocr"),
  merge: "/tools?tool=merge",
  split: "/tools?tool=split",
  compress: "/tools?tool=optimize",
  protect: "/tools?tool=protect",
  unlock: "/tools?tool=unlock",
  rotate: "/tools?tool=rotate",
  organize: "/tools?tool=organize",
  watermark: "/tools?tool=watermark",
  "page-numbers": "/tools?tool=page_numbers",
  compare: "/compare",
  start: "",
};

export async function GET(req: Request, { params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  // "Use this template" from the template library: /go/request-documents?template=r:rental
  if (tool === "request-documents") {
    const tpl = new URL(req.url).searchParams.get("template");
    if (tpl && /^[rf]:[a-z0-9_]+$/.test(tpl)) {
      const { workspaceId } = await currentOrGuest(req);
      return go(`/app/${workspaceId}/requests?new=1&template=${encodeURIComponent(tpl)}`);
    }
  }
  // "Use this template" on a document template: copy the fillable PDF into the workspace and
  // open it in Fill form. /go/form?t=rental-application
  if (tool === "form") {
    const d = docTemplate(new URL(req.url).searchParams.get("t") ?? "");
    if (!d) return go("/templates");
    const { user, workspaceId } = await currentOrGuest(req);
    try {
      rateLimit(`template-copy:${user.id}`, 40, 3600_000);
    } catch {
      return go(`/app/${workspaceId}`);
    }
    const data = await fs.readFile(path.join(process.cwd(), "public", "forms", `${d.slug}.pdf`));
    const doc = await createDocument({ workspaceId, userId: user.id, name: docFileName(d), data, tags: ["template"] });
    return go(`/app/${workspaceId}/fill/${doc.id}`);
  }
  // "Use as e-signature template": open the e-signature templates tab with that template's set-up.
  if (tool === "esign-starter") {
    const slug = new URL(req.url).searchParams.get("t") ?? "";
    const { workspaceId } = await currentOrGuest(req);
    return go(`/app/${workspaceId}/signatures?tab=templates${/^[a-z0-9-]{3,60}$/.test(slug) ? `&starter=${slug}` : ""}`);
  }
  const target = TASKS[tool];
  if (target === undefined) return go("/");
  const { workspaceId } = await currentOrGuest(req);
  return go(`/app/${workspaceId}${target}`);
}

/**
 * Relative redirect: the browser resolves it against the address it is already on. Behind a host
 * like Render, req.url is the internal address (http://0.0.0.0:10000), so absolute URLs built from
 * it send visitors to an unreachable page.
 */
function go(path: string) {
  return new Response(null, { status: 307, headers: { Location: path, "Cache-Control": "no-store" } });
}
