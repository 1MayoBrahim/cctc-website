import { AccountPanel } from "@/components/account-panel";
import { stripeTestEnabled } from "@/lib/stripe-config";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "CCTC · Test",
  robots: { index: false, follow: false },
  alternates: null,
};
export default async function Result({
  params,
  searchParams,
}: { params: Promise<{ locale: string }>; searchParams: Promise<{ ref?: string }> }) {
  const en = (await params).locale === "en";
  const ref = z
    .string()
    .uuid()
    .safeParse((await searchParams).ref);
  if (!stripeTestEnabled() || !ref.success) notFound();
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(en ? "/en/connexion" : "/connexion");
  const { data, error } = await client
    .from("stripe_test_payments")
    .select("id,amount_cents,created_at")
    .eq("profile_id", user.id)
    .eq("id", ref.data)
    .maybeSingle();
  const lang = en ? "en-CA" : "fr-CA";
  return (
    <AccountPanel title={en ? "Test payment record" : "Simulation de paiement"}>
      <p className="font-semibold text-ember-700">
        {en ? "TEST ONLY · Not a tax receipt" : "TEST UNIQUEMENT · Sans valeur fiscale"}
      </p>
      {data && !error ? (
        <div className="mt-5 space-y-3">
          <p>Centre Communautaire Tchadien du Canada</p>
          <p>
            {new Intl.NumberFormat(lang, { style: "currency", currency: "CAD" }).format(
              data.amount_cents / 100,
            )}
          </p>
          <p>{new Date(data.created_at).toLocaleString(lang, { timeZone: "America/Toronto" })}</p>
          <p className="break-all font-mono">{data.id}</p>
        </div>
      ) : (
        <p className="mt-6">
          {en
            ? "No verified test payment is available. Refresh this page later."
            : "Aucun paiement de test vérifié disponible. Actualisez la page plus tard."}
        </p>
      )}
    </AccountPanel>
  );
}
