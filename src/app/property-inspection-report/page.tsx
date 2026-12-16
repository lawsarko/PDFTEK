import { MakerPage, makerMetadata } from "@/components/makers/maker-page";

export const generateMetadata = () => makerMetadata("inspection");

export default function Page() {
  return <MakerPage kind="inspection" />;
}
