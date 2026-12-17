import { Enrollment, type Props } from "@/components/enrollment";
import { membership } from "@/lib/auth/membership";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  return {
    title: membership((await params).locale).register,
    robots: { index: false, follow: false },
    alternates: null,
  };
}
export default function Page(props: Props) {
  return <Enrollment {...props} mode="signup" />;
}
