import { OutreachPage, type Props, metadataFor } from "@/components/outreach-page";
export function generateMetadata(props: Props) {
  return metadataFor(props, false);
}
export default function Page(props: Props) {
  return <OutreachPage {...props} newsletter={false} />;
}
