import { useState } from "react";
import { supabase } from "../supabase";

export function StudioAccess() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setStatus("");
    const address = email.trim();
    try {
      const { error } = await supabase.rpc("gcp_add_studio_email", { p_email: address });
      if (error) {
        setStatus("This email could not be added.");
        return;
      }
      const { error: mailError } = await supabase.auth.signInWithOtp({
        email: address,
        options: { emailRedirectTo: window.location.origin + "/dev?setup=1" },
      });
      if (mailError) {
        setStatus(`${address} is added, but the setup email couldn't be sent. Wait a minute, then add it again.`);
        return;
      }
      setStatus(`Added. We're emailing ${address} a link to set their password. It works for 1 hour.`);
      setEmail("");
    } catch {
      setStatus("Something went wrong. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="studio-add" onSubmit={submit}>
      <h3><label htmlFor="studio-add-email">Add someone to the Studio</label></h3>
      <p id="studio-add-help">We&rsquo;ll email them a link to set their password. Forgot a password? Add the same email again to send a new link.</p>
      <div>
        <input id="studio-add-email" type="email" autoComplete="off" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} aria-describedby="studio-add-help" required />
        <button type="submit" disabled={saving}>{saving ? "Adding…" : "Add email"}</button>
      </div>
      <p role="status">{status}</p>
    </form>
  );
}

export function StudioPassword({ onComplete }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      onComplete();
    } catch (problem) {
      setError(problem.message || "Could not set your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="studio-auth">
      <div className="studio-auth-main">
        <div className="studio-auth-card">
          <h1>Set your Studio password</h1>
          <form className="studio-auth-form" onSubmit={submit}>
            <label>New password
              <input type="password" minLength={8} required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {error && <p className="studio-auth-error" role="alert">{error}</p>}
            <button className="studio-auth-submit" type="submit" disabled={saving}>Save password</button>
            <button type="button" onClick={onComplete} disabled={saving}>Continue without changing password</button>
          </form>
        </div>
      </div>
    </main>
  );
}
