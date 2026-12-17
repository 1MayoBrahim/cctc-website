import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  icons: { icon: "/brand/cctc.png", apple: "/brand/cctc.png" },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Centre Communautaire Tchadien du Canada",
    template: "%s · CCTC",
  },
  description:
    "Organisme de bienfaisance engagé pour l'intégration, la solidarité et l'épanouissement de la communauté tchadienne au Canada.",
  robots: {
    index: process.env.CCTC_INDEXING === "true",
    follow: process.env.CCTC_INDEXING === "true",
    "max-image-preview": "large",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
