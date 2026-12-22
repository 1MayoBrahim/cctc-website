import { AboutPage, type AboutProps, aboutMetadata } from "@/components/about-page";

export const dynamic = "force-dynamic";

export function generateMetadata(props: AboutProps) {
  return aboutMetadata(props, "board");
}

export default function Page({ params }: AboutProps) {
  return <AboutPage params={params} topic="board" />;
}
