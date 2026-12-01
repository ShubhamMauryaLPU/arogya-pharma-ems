import type { Metadata } from "next";
import { PublicHomePage } from "@/components/public/home-page";
import { PublicShell } from "@/components/public/public-shell";

export const metadata: Metadata = {
  title: "Arogya Pharma | Pharmacy Care & Medicine Delivery",
  description: "Explore Arogya Pharma’s prescription support, clinical consultation, and doorstep medicine delivery services.",
};

export default function HomePage() {
  return <PublicShell><PublicHomePage /></PublicShell>;
}
