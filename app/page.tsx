import HomeClient from "./HomeClient";

export const metadata = {
  title: "Free FIRE Calculator: Find Your FIRE Date | UntilFire FIRE Planner",
  description:
    "Free FIRE calculator: find your FIRE date and FIRE number from your income, spending and savings. No login required.",
  alternates: { canonical: "https://www.untilfire.com/" },
  openGraph: {
    title: "Free FIRE Calculator: Find Your FIRE Date | UntilFire FIRE Planner",
    description:
      "Estimate your FIRE number and freedom date free with UntilFire. Explore when work could become optional, no login required.",
    siteName: "UntilFire",
    url: "https://www.untilfire.com/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free FIRE Calculator: Find Your FIRE Date | UntilFire FIRE Planner",
    description:
      "Estimate your FIRE number and freedom date free with UntilFire. Explore when work could become optional, no login required.",
    images: ["https://www.untilfire.com/opengraph-image"],
  },
};

export default function Home() {
  return <HomeClient />;
}
