"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";
import { button, cardClass } from "@/lib/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server errors reach the browser with their message stripped; the digest is
  // the only thing that ties what the user saw to the entry in the server log.
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <div className={`${cardClass} mx-auto flex max-w-md flex-col items-start gap-3 p-6`}>
      <h1 className="text-xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-sm text-muted">
        The page couldn&apos;t be loaded. Your logbook data is unaffected. Try again, and if it keeps happening
        email{" "}
        <a className="text-accent hover:underline" href={CONTACT_MAILTO}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      {digest && <p className="text-xs text-muted">Error reference: {digest}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button("primary")} onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className={button("secondary")}>
          Back to the logbook
        </Link>
      </div>
    </div>
  );
}
