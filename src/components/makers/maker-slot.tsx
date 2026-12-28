"use client";
import { useEffect, useState } from "react";
import type { MakerKind } from "@/lib/makers";
import { RentReceiptMaker } from "./rent-receipt";
import { InvoiceMaker } from "./invoice";
import { InspectionMaker } from "./inspection";
import { LeaseMaker } from "./lease";

/**
 * The form is drawn in the browser only: it starts from today's date and what this browser
 * remembered, which the pre-built page can't know.
 */
export function MakerSlot({ kind }: { kind: MakerKind }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="mkr mkr-loading" aria-busy="true" />;
  return kind === "rent-receipt" ? <RentReceiptMaker /> : kind === "invoice" ? <InvoiceMaker /> : kind === "lease" ? <LeaseMaker /> : <InspectionMaker />;
}
