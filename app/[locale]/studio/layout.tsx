import { reviewer } from "@/components/studio-access";
import { StudioNavigation } from "@/components/studio-navigation";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";

export const metadata = { robots: { index: false, follow: false }, alternates: null };

export default async function StudioLayout({ children }: { children: ReactNode }) {
  const { admin } = await reviewer();
  return (
    <div className="xl:grid xl:grid-cols-[17rem_minmax(0,1fr)]">
      <StudioNavigation en={(await getLocale()) === "en"} admin={admin} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
