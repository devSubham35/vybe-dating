import { pageMetadata } from "@/lib/seo";
import { Info } from "@/features/marketing/pages/Info";

export const metadata = pageMetadata("/about");

export default function Page() {
  return <Info title="About" />;
}
