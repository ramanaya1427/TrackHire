import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  LayoutDashboard,
  CalendarDays,
  Plus,
  BriefcaseBusiness,
  Send,
  MessagesSquare,
  Trophy,
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ChevronDown,
  ArrowDownWideNarrow,
  Pencil,
  CheckCircle2,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "./style.css";
import { today, stages } from "../shared.js";
import { request } from "./api";
import Editor from "./Editor";
const dateLabel = (
  d,
  opts = { month: "short", day: "numeric", year: "numeric" },
) => new Date(d).toLocaleDateString("en-US", opts);
const cards = [
  ["All", "Total applications", BriefcaseBusiness],
  ["Applied", "Applied", Send],
  ["Interview", "Interviews", MessagesSquare],
  ["Offer", "Offers", Trophy],
];
function Brand({ name }) {
  const colors = [
    "#236c64",
    "#db6032",
    "#6549bd",
    "#213548",
    "#3b61df",
    "#ae3769",
    "#197293",
  ];
  const i =
    Array.from(name).reduce((n, x) => n + x.charCodeAt(0), 0) % colors.length;
  return (
    <span className="mark" style={{ background: colors[i] }}>
      {Array.from(name)[0]?.toUpperCase()}
    </span>
  );
}
function Schedule({ items, open, full, expand, now }) {
  return (
    <aside className="panel">
      <div className="row section">
        <h2>{full ? "Interview schedule" : "Up next"}</h2>
        {!full && (
          <button className="link" onClick={expand}>
            View all <ArrowUpRight size={16} />
          </button>
        )}
      </div>
      {!items.length && (
        <p className="empty">
          No upcoming interviews. Set an interview time when editing an
          application.
        </p>
      )}
      {(full ? items : items.slice(0, 3)).map((item) => {
        const date = new Date(item.interview);
        return (
          <button className="event" key={item._id} onClick={() => open(item)}>
            <span className="date">
              <small>{dateLabel(date, { month: "short" })}</small>
              {date.getDate()}
            </span>
            <span className="desc">
              <strong>{item.company}</strong>
              <small>{item.role}</small>
              <span className="time">
                <Clock3 size={13} />
                {today(date) === today(now) ? "Today, " : ""}
                {date.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
            </span>
            <ChevronRight size={17} />
          </button>
        );
      })}
    </aside>
  );
}
function App() {
  const [items, setItems] = useState([]),
    [loading, load] = useState(true),
    [error, warn] = useState("");
  const [stage, filter] = useState("All"),
    [query, search] = useState(""),
    [reverse, sort] = useState(false);
  const [page, go] = useState(0),
    [editing, open] = useState(null),
    [calendar, show] = useState(false);
  const [now, tick] = useState(new Date()),
    [message, notify] = useState("");
  async function refresh() {
    load(true);
    warn("");
    try {
      setItems(await request());
    } catch (e) {
      warn(e.message);
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    refresh();
    const timer = setInterval(() => tick(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => notify(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);
  function select(s) {
    filter(s);
    go(0);
    show(false);
  }
  async function commit(method, id, body) {
    const result = await request(method, id, body);
    setItems((prev) => [
      ...(result ? [result] : []),
      ...prev.filter((x) => x._id !== id),
    ]);
    if (method === "POST") {
      search("");
      select("All");
      sort(false);
    }
    notify(
      method === "DELETE"
        ? "Application deleted"
        : method === "PUT"
          ? "Changes saved"
          : "Application added",
    );
  }
  const matches = items
    .filter(
      (x) =>
        (stage === "All" || x.stage === stage) &&
        [x.role, x.company, x.location].some((v) =>
          v?.toLowerCase().includes(query.trim().toLowerCase()),
        ),
    )
    .sort(
      (a, b) =>
        (reverse ? -1 : 1) *
        (b.applied.localeCompare(a.applied) || b._id.localeCompare(a._id)),
    );
  const events = items
    .filter((x) => x.interview && new Date(x.interview) >= now)
    .sort((a, b) => a.interview.localeCompare(b.interview));
  const size = 6,
    p = Math.min(page, Math.max(0, Math.ceil(matches.length / size) - 1));
  const schedule = (
    <Schedule
      items={events}
      full={calendar}
      expand={() => show(true)}
      open={open}
      now={now}
    />
  );
  return (
    <>
      <header>
        <div className="wrap row">
          <div className="logo">
            <i>
              <Layers size={23} />
            </i>
            TrackHire
          </div>
          <nav>
            <button
              className={!calendar ? "selected" : ""}
              onClick={() => show(false)}
            >
              <LayoutDashboard size={17} />
              Dashboard
            </button>
            <button
              className={calendar ? "selected" : ""}
              onClick={() => show(true)}
            >
              <CalendarDays size={18} />
              Interviews
            </button>
          </nav>
          <span className="today">
            <CalendarDays size={17} />
            {dateLabel(now, {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </header>
      <main className="wrap">
        <div className="row intro">
          <div>
            <h1>{calendar ? "Interviews" : "Applications"}</h1>
            <p>
              {calendar
                ? "Upcoming conversations in your local time zone."
                : "Track your job search and plan your next interview."}
            </p>
          </div>
          <button
            className="primary"
            disabled={loading || !!error}
            onClick={() =>
              open({
                stage: calendar ? "Interview" : "Applied",
                applied: today(),
              })
            }
          >
            <Plus size={19} />
            Add application
          </button>
        </div>
        {loading ? (
          <p role="status">Loading applications…</p>
        ) : error ? (
          <div className="panel empty" role="alert">
            {error}
            <button className="link" onClick={refresh}>
              Retry
            </button>
          </div>
        ) : calendar ? (
          schedule
        ) : (
          <>
            <section className="stats">
              {cards.map(([id, title, Icon]) => (
                <button
                  key={id}
                  className={"panel stat " + id}
                  aria-pressed={stage === id}
                  onClick={() => select(id)}
                >
                  <span className="tile">
                    <Icon size={22} />
                  </span>
                  <span>
                    {title}
                    <strong>
                      {id === "All"
                        ? items.length
                        : items.filter((x) => x.stage === id).length}
                    </strong>
                  </span>
                </button>
              ))}
            </section>
            <div className="columns">
              <section className="panel table">
                <div className="controls">
                  <label className="finder">
                    <Search size={18} />
                    <input
                      type="search"
                      placeholder="Search company or role"
                      aria-label="Search applications"
                      value={query}
                      onChange={(e) => {
                        search(e.target.value);
                        go(0);
                      }}
                    />
                  </label>
                  <label className="drop">
                    <SlidersHorizontal size={15} />
                    {stage === "All" ? "All stages" : stage}
                    <ChevronDown size={15} />
                    <select
                      aria-label="Filter stage"
                      value={stage}
                      onChange={(e) => select(e.target.value)}
                    >
                      {["All", ...stages].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="sort"
                    onClick={() => {
                      sort(!reverse);
                      go(0);
                    }}
                  >
                    <ArrowDownWideNarrow size={17} />
                    {reverse ? "Oldest" : "Newest"}
                  </button>
                </div>
                <div className="grid labels">
                  <span>Company / Role</span>
                  <span>Location</span>
                  <span>Applied on</span>
                  <span>Stage</span>
                  <span />
                </div>
                {matches.slice(p * size, p * size + size).map((x) => (
                  <button
                    key={x._id}
                    className="grid record"
                    onClick={() => open(x)}
                    aria-label={"Edit " + x.company + " " + x.role}
                  >
                    <span className="company">
                      <Brand name={x.company} />
                      <span className="desc">
                        <strong>{x.company}</strong>
                        <small>{x.role}</small>
                      </span>
                    </span>
                    <span className="loc">{x.location || "—"}</span>
                    <span className="applied">
                      {dateLabel(x.applied + "T12:00")}
                    </span>
                    <span className={"badge " + x.stage}>{x.stage}</span>
                    <Pencil size={15} />
                  </button>
                ))}
                {!matches.length && (
                  <div className="empty">
                    {items.length ? (
                      <>
                        <p>No applications match.</p>
                        <button
                          className="link"
                          onClick={() => {
                            search("");
                            select("All");
                          }}
                        >
                          Clear filters
                        </button>
                      </>
                    ) : (
                      "Add your first application to get started."
                    )}
                  </div>
                )}
                {!!matches.length && (
                  <div className="row pager">
                    <span>
                      Showing {p * size + 1}–
                      {Math.min((p + 1) * size, matches.length)} of{" "}
                      {matches.length}
                    </span>
                    <div>
                      <button
                        aria-label="Previous page"
                        disabled={!p}
                        onClick={() => go(p - 1)}
                      >
                        <ChevronLeft size={17} />
                      </button>
                      <button
                        aria-label="Next page"
                        disabled={(p + 1) * size >= matches.length}
                        onClick={() => go(p + 1)}
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  </div>
                )}
              </section>
              <div>
                {schedule}
                <section className="panel breakdown">
                  <h2>Stage breakdown</h2>
                  <div className="bar">
                    {stages.map((s) => (
                      <i
                        key={s}
                        className={s}
                        style={{
                          flex: items.filter((x) => x.stage === s).length,
                        }}
                      />
                    ))}
                  </div>
                  {stages.map((s) => (
                    <button key={s} className={s} onClick={() => select(s)}>
                      {s}
                      <b>{items.filter((x) => x.stage === s).length}</b>
                    </button>
                  ))}
                </section>
              </div>
            </div>
          </>
        )}
      </main>
      {editing && (
        <Editor entry={editing} close={() => open(null)} commit={commit} />
      )}
      {message && (
        <div role="status" className="toast">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
