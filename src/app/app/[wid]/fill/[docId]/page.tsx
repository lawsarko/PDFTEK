import { FormFiller } from "./fill";

export const metadata = { title: "Fill form" };

export default async function Page({ params, searchParams }: { params: Promise<{ wid: string; docId: string }>; searchParams: Promise<{ template?: string }> }) {
  const { wid, docId } = await params;
  const { template } = await searchParams;
  // ?template=<id>: filling a ready-made e-signature template's document; saving updates the template.
  return <FormFiller wid={wid} docId={docId} signTemplate={template && /^stp_[\w-]{4,60}$/.test(template) ? template : null} />;
}
