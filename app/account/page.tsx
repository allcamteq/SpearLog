import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserId } from "@/lib/auth-helpers";
import { getUserById } from "@/db/queries/users";
import { listMarks } from "@/db/queries/marks";
import { formatDateDisplay } from "@/lib/date";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";
import { cardClass } from "@/lib/ui";
import { PrivateGpsSettings } from "@/components/private-gps-settings";
import { ChangePasswordForm, DeleteAccountSection } from "@/components/account-security";

export default async function AccountPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");

  const [user, marks] = await Promise.all([getUserById(userId), listMarks(userId)]);
  if (!user) redirect("/login");

  const memberSince = formatDateDisplay(user.createdAt.slice(0, 10));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Account</h1>
        <p className="mt-1 text-sm text-muted">Your profile, security settings, and app info.</p>
      </div>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-3 text-sm font-semibold">User details</h2>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-muted">Name</dt>
            <dd className="mt-0.5 text-sm">{user.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Email</dt>
            <dd className="mt-0.5 text-sm">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Member since</dt>
            <dd className="mt-0.5 text-sm">{memberSince}</dd>
          </div>
        </dl>
      </section>

      <ChangePasswordForm />

      <PrivateGpsSettings enabled={user.privateGpsEnabled} marks={marks} />

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-2 text-sm font-semibold">About SpearLog</h2>
        <p className="text-sm text-muted">
          SpearLog is a personal spearfishing log — track sessions, catches, conditions, and named GPS marks in one
          place.
        </p>
      </section>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-2 text-sm font-semibold">Support</h2>
        <p className="text-sm text-muted">
          For a question about your data, a problem with your account, or anything else that needs a human, email
          us.
        </p>
        <a className="mt-2 inline-block text-sm text-accent hover:underline" href={CONTACT_MAILTO}>
          {CONTACT_EMAIL}
        </a>
      </section>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-3 text-sm font-semibold">Policies</h2>
        <ul className="flex flex-col gap-2 text-sm">
          <li>
            <Link href="/privacy" className="text-accent hover:underline">
              Privacy policy
            </Link>
          </li>
          <li>
            <Link href="/terms" className="text-accent hover:underline">
              Terms of service
            </Link>
          </li>
        </ul>
      </section>

      <DeleteAccountSection />
    </div>
  );
}
