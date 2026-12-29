import Link from "next/link";
import { button, cardClass } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className={`${cardClass} mx-auto flex max-w-md flex-col items-start gap-3 p-6`}>
      <h1 className="text-xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted">
        That page doesn&apos;t exist, or the session or mark it pointed to has been deleted.
      </p>
      <Link href="/" className={button("primary")}>
        Back to the logbook
      </Link>
    </div>
  );
}
