import { MakerPage, makerMetadata } from "@/components/makers/maker-page";

export const generateMetadata = () => makerMetadata("rent-receipt");

export default function Page() {
  return <MakerPage kind="rent-receipt" />;
}
