import { Editorial, type EditorialProps, editorialMetadata } from "@/components/editorial";

export const dynamic = "force-dynamic";

export function generateMetadata(props: EditorialProps) {
  return editorialMetadata(props, "evenements");
}

export default function Page(props: EditorialProps) {
  return <Editorial {...props} collection="evenements" />;
}
