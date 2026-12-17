import { Booking, type Props, title } from "@/lib/booking/panel";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  return { title: title("event", (await params).locale), robots: { index: false } };
}
export default function Page(props: Props) {
  return <Booking kind="event" {...props} />;
}
