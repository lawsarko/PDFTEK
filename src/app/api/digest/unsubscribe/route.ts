import { unsubscribe } from "@/lib/digest";
import { appUrl } from "@/lib/mail";

const page = (ok: boolean) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>pdftek emails</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c0d12;color:#f2efe8;font-family:Inter,Helvetica,Arial,sans-serif;padding:24px}main{max-width:420px;background:#15161d;border:1px solid #2a2b35;border-radius:16px;padding:32px}b{color:#ff8a3d}h1{font-size:22px;margin:0 0 10px}p{color:#b9b5ab;line-height:1.6;margin:0 0 18px}a{color:#ff8a3d}</style></head>
<body><main><b>pdftek</b><h1>${ok ? "You won't get the weekly summary anymore" : "This link has expired"}</h1>
<p>${ok ? "You can turn it back on anytime in Settings." : "You can turn the weekly summary off in Settings."}</p><a href="${appUrl("/app")}">Open pdftek</a></main></body></html>`,
    { status: ok ? 200 : 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

/** The "Turn off these emails" link in the weekly summary. */
export async function GET(req: Request) {
  return page(unsubscribe(new URL(req.url).searchParams.get("t") ?? ""));
}

/** One-click unsubscribe from the mail app's button (List-Unsubscribe-Post). */
export async function POST(req: Request) {
  const ok = unsubscribe(new URL(req.url).searchParams.get("t") ?? "");
  return new Response(null, { status: ok ? 200 : 404 });
}
