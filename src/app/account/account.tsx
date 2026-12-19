"use client";
import Link from "next/link";
import { useState } from "react";
import { signIn, signOut, signUp, useSession } from "@/lib/auth-client";

export function Account() {
  const { data, isPending, error, refetch } = useSession();
  const [create, setCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function submit(form?: FormData) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const email = String(form?.get("email") ?? "").trim();
      const password = String(form?.get("password") ?? "");
      const result = !form
        ? await signOut()
        : create
          ? await signUp.email({
              email,
              password,
              name: String(form.get("name")).trim(),
            })
          : await signIn.email({ email, password });
      if (result.error)
        setNotice(
          "Unable to complete your request. Check your details and try again.",
        );
      else {
        setCreate(false);
        await refetch();
      }
    } catch {
      setNotice("Account service unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (isPending) return <p role="status">Checking session…</p>;
  if (error)
    return (
      <button className="btn mt-6" onClick={() => refetch()}>
        Retry account check
      </button>
    );
  return (
    <div className="stack mt-8">
      {data ? (
        <>
          <p>Signed in as {data.user.email}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin" className="btn">
              Admin dashboard
            </Link>
            <button className="btn" disabled={busy} onClick={() => submit()}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <>
          <form
            method="post"
            key={String(create)}
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              submit(new FormData(e.currentTarget));
            }}
          >
            {create && (
              <label>
                Name
                <input
                  required
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                required
                name="email"
                autoComplete="email"
                maxLength={254}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                name="password"
                autoComplete={create ? "new-password" : "current-password"}
                minLength={8}
                maxLength={128}
              />
            </label>
            <button className="btn btn-primary" disabled={busy}>
              {create ? "Create account" : "Sign in"}
            </button>
          </form>
          <button
            className="link"
            disabled={busy}
            onClick={() => {
              setCreate(!create);
              setNotice("");
            }}
          >
            {create ? "Sign in instead" : "Create account"}
          </button>
        </>
      )}
      <p role="status">{notice}</p>
    </div>
  );
}
