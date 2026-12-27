import { useState } from "preact/hooks";
import { api } from "../lib/api";
import { BRAND } from "../lib/brand";

export function Login({ onDone }: { onDone: (session: { token: string; expires: number }) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    setBusy(true);
    setProblem("");
    try {
      onDone(await api("/login", { method: "POST", body: { email: data.get("email"), password: data.get("password") } }));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Please try again.");
      setBusy(false);
    }
  };

  return (
    <main class="login">
      <form class="login-form" onSubmit={onSubmit}>
        <h1>Team login</h1>
        <div class="field"><label for="login-email">Email</label><input id="login-email" name="email" type="email" autocomplete="username" autocapitalize="none" required /></div>
        <div class="field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required /></div>
        {problem && <p class="error" role="alert">{problem}</p>}
        <button class="button" disabled={busy}>{busy ? "Checking" : "Log in"}</button>
        <a class="link" href="/">Back to {BRAND}</a>
      </form>
    </main>
  );
}
