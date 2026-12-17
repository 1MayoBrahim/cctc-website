import { AboutPage, type AboutProps, aboutMetadata } from "@/components/about-page";

export function generateMetadata(props: AboutProps) {
  return aboutMetadata(props, "mission");
}

export default function Page({ params }: AboutProps) {
  return <AboutPage params={params} topic="mission" />;
}
