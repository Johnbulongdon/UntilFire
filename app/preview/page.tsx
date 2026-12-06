import type { Metadata } from "next";
import GuestHome from "./GuestHome";

// A private preview of the visitor's own answers: never indexed.
export const metadata: Metadata = {
  title: "Your Home | UntilFire",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  return <GuestHome />;
}
