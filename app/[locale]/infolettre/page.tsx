import { OutreachPage, type Props, metadataFor } from "@/components/outreach-page";
export function generateMetadata(props: Props) {
  return metadataFor(props, true);
}
export default function Page(props: Props) {
  return <OutreachPage {...props} newsletter={true} />;
}
