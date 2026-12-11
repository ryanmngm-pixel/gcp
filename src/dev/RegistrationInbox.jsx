import { useEffect, useState } from "react";
import { supabase } from "../supabase";

async function openFile(path) {
  const { data, error } = await supabase.storage.from("gcp-registrations").createSignedUrl(path, 300);
  if (error) return alert("That file couldn't be opened.");
  window.open(data.signedUrl, "_blank", "noopener");
}

export default function RegistrationInbox() {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await supabase.from("gcp_registrations").select("*").order("created_at", { ascending: false }).limit(100);
      if (active) setResult(error ? { error: "Registrations are unavailable." } : { rows: data });
    }
    load();
    return () => { active = false; };
  }, []);

  return (
    <section className="studio-overview gcp-inbox">
      <h1>Trip registrations</h1>
      <p>Sent from the registration link, newest first. Select a name to see everything they entered.</p>
      {!result && <p>Loading registrations…</p>}
      {result?.error && <p role="alert">{result.error}</p>}
      {result?.rows?.length === 0 && <p>No registrations yet.</p>}
      {result?.rows?.map((row) => (
        <details className="interior-card gcp-registration" key={row.id}>
          <summary>
            <strong>{row.name}</strong> · {new Date(row.created_at).toLocaleDateString()} · <a href={`mailto:${row.email}`}>{row.email}</a>
          </summary>
          <dl>
            {row.answers.map(([question, answer], index) => (
              <div key={index}>
                <dt>{question}</dt>
                <dd>{answer?.file
                  ? <button type="button" onClick={() => openFile(answer.file)}>Open file</button>
                  : answer}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </section>
  );
}
