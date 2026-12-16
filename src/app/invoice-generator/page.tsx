import { MakerPage, makerMetadata } from "@/components/makers/maker-page";

export const generateMetadata = () => makerMetadata("invoice");

export default function Page() {
  return <MakerPage kind="invoice" />;
}
