import React, { useEffect, useRef, useState } from "react";
import { X, Trash2 } from "lucide-react";
import { today, validate, fields, stages } from "../shared.js";
function localTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  return today(date) + "T" + date.toTimeString().slice(0, 5);
}
export default function Editor({ entry, close, commit }) {
  const modal = useRef();
  const [data, set] = useState({
    ...entry,
    interview: localTime(entry.interview),
  });
  const [busy, lock] = useState(false),
    [error, warn] = useState(""),
    [confirm, ask] = useState(false);
  useEffect(() => {
    modal.current.showModal();
  }, []);
  function bind(key) {
    return {
      name: key,
      value: data[key] ?? "",
      onChange: (event) => set({ ...data, [key]: event.target.value }),
    };
  }
  async function save(remove = false) {
    if (busy) return;
    warn("");
    lock(true);
    try {
      if (remove) await commit("DELETE", entry._id);
      else {
        const body = {
          ...data,
          interview:
            data.stage === "Interview" && data.interview
              ? new Date(data.interview).toISOString()
              : null,
        };
        const issue = validate(body);
        if (issue) throw Error(issue);
        await commit(entry._id ? "PUT" : "POST", entry._id, body);
      }
      close();
    } catch (e) {
      warn(e.message);
      lock(false);
    }
  }
  return (
    <dialog
      ref={modal}
      aria-labelledby="form-heading"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row">
        <h2 id="form-heading">
          {confirm
            ? "Delete application?"
            : entry._id
              ? "Edit application"
              : "Add application"}
        </h2>
        <button disabled={busy} aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {confirm ? (
        <>
          <p>
            Remove {entry.role} at {entry.company} and its interview details?
            This cannot be undone.
          </p>
          <div className="actions">
            <button disabled={busy} onClick={() => ask(false)}>
              Cancel
            </button>
            <button
              disabled={busy}
              className="primary danger"
              onClick={() => save(true)}
            >
              Delete permanently
            </button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <fieldset disabled={busy}>
            <label>
              Company
              <input
                required
                autoFocus
                maxLength={fields.company}
                placeholder="Company name"
                {...bind("company")}
              />
            </label>
            <label>
              Role
              <input
                required
                maxLength={fields.role}
                placeholder="Job title"
                {...bind("role")}
              />
            </label>
            <label>
              Location
              <input
                maxLength={fields.location}
                placeholder="City or remote"
                {...bind("location")}
              />
            </label>
            <div className="pair">
              <label>
                Applied on
                <input
                  type="date"
                  required
                  max={today()}
                  {...bind("applied")}
                />
              </label>
              <label>
                Stage
                <select {...bind("stage")}>
                  {stages.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            {data.stage === "Interview" ? (
              <label>
                Interview time (local, optional)
                <input
                  type="datetime-local"
                  min={data.applied + "T00:00"}
                  {...bind("interview")}
                />
              </label>
            ) : (
              entry.interview && (
                <small>Saving this stage will clear the interview time.</small>
              )
            )}
            <label>
              Notes
              <textarea
                rows="3"
                placeholder="Recruiter details, next steps, topics to prepare…"
                maxLength={fields.notes}
                {...bind("notes")}
              />
            </label>
            <div className="actions">
              {entry._id && (
                <button
                  className="trash"
                  type="button"
                  onClick={() => ask(true)}
                >
                  <Trash2 size={16} /> Delete
                </button>
              )}
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button className="primary">
                {busy
                  ? "Saving…"
                  : entry._id
                    ? "Save changes"
                    : "Save application"}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </dialog>
  );
}
