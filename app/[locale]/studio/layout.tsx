import { reviewer } from "@/components/studio-access";
import { StudioNavigation } from "@/components/studio-navigation";
import type { ReactNode } from "react";

export const metadata = { robots: { index: false, follow: false }, alternates: null };

export default async function StudioLayout({ children }: { children: ReactNode }) {
  const { admin } = await reviewer();
  return (
    <>
      <StudioNavigation admin={admin} />
      {children}
    </>
  );
}
