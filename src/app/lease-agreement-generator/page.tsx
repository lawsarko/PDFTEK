import { MakerPage, makerMetadata } from "@/components/makers/maker-page";

export const generateMetadata = () => makerMetadata("lease");

export default function Page() {
  return <MakerPage kind="lease" />;
}
