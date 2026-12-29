"use client"; // Error boundaries must be Client Components

/**
 * Last-resort fallback for a failure in the root layout itself. It replaces the
 * layout, so it renders its own document and can't use the app's stylesheet or
 * components; the inline styles are deliberate.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "4rem 1.5rem" }}>
        <title>Something went wrong — SpearLog</title>
        <div style={{ maxWidth: "28rem", margin: "0 auto" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>Something went wrong</h1>
          <p style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>
            SpearLog couldn&apos;t load. Your logbook data is unaffected. Try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ padding: "0.5rem 0.9rem", borderRadius: "0.5rem", border: "1px solid currentColor", background: "none", cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
