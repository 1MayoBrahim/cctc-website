import { enroll } from "@/lib/auth/enrollment-actions";
import { membership } from "@/lib/auth/membership";
import { AccountPanel, Submit } from "./account-panel";
export type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ step?: string; error?: string }>;
};
export const field = "block mt-2 w-full rounded-md border border-fog-700 bg-white px-3 py-3";
export async function Enrollment({
  params,
  searchParams,
  mode,
}: Props & { mode: "signup" | "recovery" }) {
  const { locale } = await params;
  const t = membership(locale);
  const { step, error } = await searchParams;
  const confirm = step === "code";
  const signup = mode === "signup";
  return (
    <AccountPanel title={signup ? t.register : t.reset}>
      <form action={enroll.bind(null, locale, mode, confirm)} className="space-y-6">
        {confirm && <p>{t.check}</p>}
        {error && (
          <p role="alert" className="text-ember-700">
            {t.failed}
          </p>
        )}
        <label className="block">
          {t.email}
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            className={field}
          />
        </label>
        {confirm && (
          <label className="block">
            {t.code}
            <input
              name="token"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              required
              className={field}
            />
          </label>
        )}
        {signup !== confirm && (
          <label className="block">
            {t.password}
            <input
              name="password"
              type="password"
              minLength={12}
              maxLength={1024}
              autoComplete="new-password"
              required
              className={field}
            />
          </label>
        )}
        <Submit>
          {signup ? (confirm ? t.verify : t.register) : confirm ? t.change : t.request}
        </Submit>
      </form>
      <div className="mt-6 flex flex-wrap gap-5 underline">
        {confirm && <a href={t.prefix + (signup ? "/inscription" : "/mot-de-passe")}>{t.again}</a>}
        <a href={`${t.prefix}/connexion`}>{t.login}</a>
      </div>
    </AccountPanel>
  );
}
