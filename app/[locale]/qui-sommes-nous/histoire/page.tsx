import { AboutPage, type AboutProps, aboutMetadata } from "@/components/about-page";

export function generateMetadata(props: AboutProps) {
  return aboutMetadata(props, "history");
}

export default function Page({ params }: AboutProps) {
  return <AboutPage params={params} topic="history" />;
}
