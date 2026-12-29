import type { Metadata } from "next";
import { cardClass } from "@/lib/ui";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";

export const metadata: Metadata = { title: "Privacy policy — SpearLog" };

export default function PrivacyPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Privacy policy</h1>
        <p className="mt-1 text-sm text-muted">Last updated December 2026.</p>
      </div>

      <section className={`${cardClass} flex flex-col gap-4 p-5 text-sm leading-relaxed`}>
        <p>
          SpearLog is a small, independently run app. This policy explains what data it collects and why, in plain
          language. It isn&apos;t a legal document drafted by a lawyer — if you have specific legal concerns, get
          your own advice — but it does describe, honestly, what actually happens with your data.
        </p>

        <div>
          <h2 className="mb-1 font-semibold">What we collect</h2>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>
              <span className="text-foreground">Account info:</span> your email address, a hashed password (we never
              store or see your actual password), and an optional display name.
            </li>
            <li>
              <span className="text-foreground">Fishing data you enter:</span> session details (date, location text,
              country, tide/current/sea/wind conditions, comments, ratings), catches (species, quantity, weight,
              size), and named &quot;marks&quot; — fishing spots you save, which can include precise GPS
              coordinates.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-1 font-semibold">GPS coordinates and location data</h2>
          <p className="text-muted">
            Marks and sessions can store precise GPS coordinates for fishing spots. This data can reveal real-world
            locations, including places you consider personal or private (a home launch point, a favorite spot).
            Other users cannot see your marks, sessions, or catches. You can optionally enable Private GPS for marks
            in Account settings. When enabled, mark coordinates are encrypted in your browser with a key only you
            hold, before they are sent to SpearLog. The database stores ciphertext, and the key is not stored by
            SpearLog. Mark names and location labels are not encrypted. Session GPS coordinates are not covered by
            this option.
          </p>
          <p className="mt-2 text-muted">
            If you lose your Private GPS key, neither you nor SpearLog can recover encrypted mark coordinates. The
            key is needed in the browser to view, import, or export those coordinates. While Private GPS is enabled,
            automatic mark geotagging is unavailable. Like any web app, this protection depends on using a trusted
            browser and device; it does not protect coordinates after you unlock and use them on your device, or
            against compromised devices or malicious changes to the code served by the website.
          </p>
        </div>

        <div>
          <h2 className="mb-1 font-semibold">Who else sees your data</h2>
          <p className="text-muted">We don&apos;t sell data, run ads, or use analytics/tracking of any kind. Data is shared only with the services that make the app work:</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
            <li>
              <span className="text-foreground">LocationIQ / Nominatim</span> — receives location text or
              coordinates when you look up or geocode a place.
            </li>
            <li>
              <span className="text-foreground">Stormglass</span> — receives coordinates and a date/time when you
              fetch tide, current, or weather conditions for a session.
            </li>
            <li>
              <span className="text-foreground">Resend</span> — receives your email address when you ask for a
              password reset, so the link can be delivered.
            </li>
            <li>
              <span className="text-foreground">Vercel</span> — hosts the app.
            </li>
            <li>
              <span className="text-foreground">Turso</span> — hosts the database that stores your account and
              fishing data.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-1 font-semibold">Deleting your data</h2>
          <p className="text-muted">
            You can delete your account yourself from the Account page. It asks for your password, then permanently
            removes your account and everything you logged: sessions, catches, marks and saved lists. It can&apos;t
            be undone. If you can&apos;t sign in, email{" "}
            <a className="text-accent hover:underline" href={CONTACT_MAILTO}>
              {CONTACT_EMAIL}
            </a>{" "}
            and it will be handled by request.
          </p>
        </div>

        <div>
          <h2 className="mb-1 font-semibold">Contacting us</h2>
          <p className="text-muted">
            For anything in this policy — a deletion or correction request, a question about what is stored, or a
            problem with your account — email{" "}
            <a className="text-accent hover:underline" href={CONTACT_MAILTO}>
              {CONTACT_EMAIL}
            </a>
            . It is monitored.
          </p>
        </div>

        <div>
          <h2 className="mb-1 font-semibold">Changes</h2>
          <p className="text-muted">
            If this policy changes in a meaningful way, the &quot;last updated&quot; date above will change too.
          </p>
        </div>
      </section>
    </div>
  );
}
