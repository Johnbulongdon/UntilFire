import type { Metadata } from "next";
import EmbedCalculator from "./[code]/EmbedCalculator";

export const metadata: Metadata = {
  title: "Freedom date calculator | UntilFire",
  // A duplicate of /fire-calculator for other people's pages; not for search.
  robots: { index: false, follow: true },
};

/** The same calculator with no creator code: for anyone who wants it on their site. */
export default function EmbedPlainPage() {
  return <EmbedCalculator code={null} />;
}
