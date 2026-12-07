import HomeClient from "./HomeClient";

// The homepage is the planner; /fire-calculator is the one page that targets
// "FIRE calculator" (D-158), so the two do not compete for the same query.
export const metadata = {
  title: "UntilFire: Free FIRE Planner to Find Your Freedom Date",
  description:
    "See your whole financial picture and the date work can become optional, from your income, spending and savings. Free, no login required to start.",
  alternates: { canonical: "https://www.untilfire.com/" },
  openGraph: {
    title: "UntilFire: Free FIRE Planner to Find Your Freedom Date",
    description:
      "Find your freedom date and your next move free with UntilFire. Explore when work could become optional, no login required.",
    siteName: "UntilFire",
    url: "https://www.untilfire.com/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "UntilFire: Free FIRE Planner to Find Your Freedom Date",
    description:
      "Find your freedom date and your next move free with UntilFire. Explore when work could become optional, no login required.",
    images: ["https://www.untilfire.com/opengraph-image"],
  },
};

export default function Home() {
  return <HomeClient />;
}
