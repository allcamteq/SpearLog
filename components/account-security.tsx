"use client";

import { useState } from "react";
import { logoutAction } from "@/app/actions";
import { button, cardClass, inputClass, labelClass } from "@/lib/ui";

async function postJson(url: string, body: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => null);
    return typeof data?.error === "string" ? data.error : "Something went wrong. Try again.";
  } catch {
    return "Could not reach the server. Check your connection and try again.";
  }
}

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDone(false);

    if (newPassword !== confirm) {
      setError("Those two new passwords don't match.");
      return;
    }

    setPending(true);
    setError(null);
    const failure = await postJson("/api/account/password", { currentPassword, newPassword });
    setPending(false);

    if (failure) {
      setError(failure);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirm("");
    setDone(true);
  }

  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-3 text-sm font-semibold">Change password</h2>
      <form onSubmit={handleSubmit} className="flex max-w-sm flex-col gap-3">
        {error && <p className="text-sm text-danger">{error}</p>}
        {done && <p className="text-sm text-foreground">Your password has been changed.</p>}
        <div>
          <label className={labelClass} htmlFor="current-password">
            Current password
          </label>
          <input
            id="current-password"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="account-new-password">
            New password
          </label>
          <input
            id="account-new-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted">At least 8 characters.</p>
        </div>
        <div>
          <label className={labelClass} htmlFor="account-confirm-password">
            Confirm new password
          </label>
          <input
            id="account-confirm-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <button type="submit" disabled={pending} className={`${button("secondary")} self-start`}>
          {pending ? "Saving…" : "Change password"}
        </button>
      </form>
    </section>
  );
}

export function DeleteAccountSection() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const failure = await postJson("/api/account/delete", { password });
    if (failure) {
      setError(failure);
      setPending(false);
      return;
    }
    // The account is gone; clear the session cookie and leave.
    await logoutAction();
  }

  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-2 text-sm font-semibold">Delete account</h2>
      <p className="text-sm text-muted">
        Permanently deletes your account and everything in it: sessions, catches, marks and saved lists. This
        can&apos;t be undone, so export anything you want to keep first.
      </p>
      {!open ? (
        <button type="button" className={`${button("danger")} mt-4`} onClick={() => setOpen(true)}>
          Delete my account…
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex max-w-sm flex-col gap-3">
          {error && <p className="text-sm text-danger">{error}</p>}
          <div>
            <label className={labelClass} htmlFor="delete-account-password">
              Enter your password to confirm
            </label>
            <input
              id="delete-account-password"
              type="password"
              required
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className={button("danger")}>
              {pending ? "Deleting…" : "Permanently delete my account"}
            </button>
            <button
              type="button"
              disabled={pending}
              className={button("ghost")}
              onClick={() => {
                setOpen(false);
                setPassword("");
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
