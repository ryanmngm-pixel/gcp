import { CloudUpload, LoaderCircle, Save } from "lucide-react";

// Save / Publish controls and status for the Studio's list editors
export default function EditorBar({ draft }) {
  const status = draft.dirty
    ? "Unsaved changes"
    : draft.unpublished
      ? "Saved draft, not on the website yet"
      : "Matches the website";

  return (
    <div className="studio-editor-bar">
      <span className={"studio-editor-status" + (draft.dirty || draft.unpublished ? " is-pending" : "")}>{status}</span>
      <button type="button" className="studio-editor-secondary" onClick={draft.save} disabled={draft.busy || !draft.dirty}>
        <Save size={16} aria-hidden="true" /> Save draft
      </button>
      <button type="button" className="studio-editor-primary" onClick={draft.publish} disabled={draft.busy || (!draft.dirty && !draft.unpublished)}>
        {draft.busy ? <LoaderCircle size={16} className="studio-spin" aria-hidden="true" /> : <CloudUpload size={16} aria-hidden="true" />} Publish
      </button>
      {(draft.error || draft.message) && (
        <p className={"studio-editor-note" + (draft.error ? " is-error" : "")} role={draft.error ? "alert" : "status"}>
          {draft.error || draft.message}
        </p>
      )}
    </div>
  );
}
