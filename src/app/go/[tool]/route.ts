import { currentOrGuest } from "@/lib/auth";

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
