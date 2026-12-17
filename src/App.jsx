import { useEffect, useMemo, useRef, useState } from "react";

// ====== CONFIG: enter the IP/host where the Express backend runs ======
const BACKEND_IP = import.meta.env.VITE_BACKEND_IP;
const BACKEND_PORT = 5000;
// ======================================================================

const API = `http://${BACKEND_IP || "localhost"}:${BACKEND_PORT}/api/todos`;

const FILTERS = ["all", "active", "completed"];
const SORTS = { newest: "Newest", oldest: "Oldest", az: "A → Z" };

const css = `
.todo-root{
  --bg1:#eef2ff; --bg2:#fdf2f8; --card:#ffffffcc; --text:#1e1b4b; --muted:#6b7280;
  --line:#e5e7eb; --accent:#6366f1; --accent2:#ec4899; --danger:#ef4444; --chip:#f3f4f6;
  min-height:100vh; padding:48px 16px; box-sizing:border-box;
  background:linear-gradient(135deg,var(--bg1),var(--bg2)); color:var(--text);
  font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif; transition:background .3s,color .3s;
}
.todo-root[data-theme="dark"]{
  --bg1:#0f172a; --bg2:#1e1b4b; --card:#111827cc; --text:#e5e7eb; --muted:#9ca3af;
  --line:#2d3748; --chip:#1f2937;
}
.todo-root *{box-sizing:border-box}
.todo-card{
  max-width:520px; margin:0 auto; padding:28px; border-radius:24px; background:var(--card);
  backdrop-filter:blur(14px); box-shadow:0 20px 60px rgba(79,70,229,.18); border:1px solid var(--line);
}
.todo-head{display:flex; justify-content:space-between; align-items:center; margin-bottom:4px}
.todo-title{margin:0; font-size:28px; font-weight:800;
  background:linear-gradient(90deg,var(--accent),var(--accent2)); -webkit-background-clip:text; background-clip:text; color:transparent}
.todo-sub{margin:0 0 18px; color:var(--muted); font-size:14px}
.icon-btn{border:1px solid var(--line); background:var(--chip); color:var(--text); width:38px; height:38px;
  border-radius:12px; cursor:pointer; font-size:16px; transition:transform .15s}
.icon-btn:hover{transform:scale(1.08)}
.progress{height:8px; background:var(--chip); border-radius:99px; overflow:hidden; margin:6px 0 4px}
.progress > div{height:100%; background:linear-gradient(90deg,var(--accent),var(--accent2)); transition:width .4s ease}
.progress-label{display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin-bottom:16px}
.add-form{display:flex; gap:8px; margin-bottom:14px}
.todo-input{flex:1; padding:12px 14px; border-radius:14px; border:1px solid var(--line); background:var(--chip);
  color:var(--text); font-size:15px; outline:none; transition:border .2s, box-shadow .2s}
.todo-input:focus{border-color:var(--accent); box-shadow:0 0 0 3px #6366f133}
.btn{border:none; cursor:pointer; border-radius:14px; padding:0 18px; font-weight:600; font-size:14px;
  color:#fff; background:linear-gradient(90deg,var(--accent),var(--accent2)); transition:transform .15s, opacity .2s}
.btn:hover{transform:translateY(-1px)} .btn:disabled{opacity:.5; cursor:not-allowed; transform:none}
.toolbar{display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap}
.toolbar .todo-input{padding:9px 12px; font-size:13px; min-width:140px}
.select{padding:9px 10px; border-radius:14px; border:1px solid var(--line); background:var(--chip); color:var(--text); font-size:13px}
.tabs{display:flex; gap:6px; margin-bottom:12px}
.tab{flex:1; padding:8px 0; border-radius:12px; border:1px solid var(--line); background:transparent; color:var(--muted);
  cursor:pointer; font-size:13px; font-weight:600; text-transform:capitalize; transition:all .2s}
.tab.active{background:var(--accent); border-color:var(--accent); color:#fff}
.tab span{opacity:.75; margin-left:4px; font-weight:500}
.list{list-style:none; margin:0; padding:0; max-height:380px; overflow:auto}
.item{display:flex; align-items:center; gap:12px; padding:12px 8px; border-bottom:1px solid var(--line); animation:pop .25s ease}
@keyframes pop{from{opacity:0; transform:translateY(6px)} to{opacity:1; transform:none}}
.check{width:20px; height:20px; accent-color:var(--accent); cursor:pointer}
.item-text{flex:1; word-break:break-word; transition:color .2s}
.item-text.done{text-decoration:line-through; color:var(--muted)}
.del{border:none; background:transparent; color:var(--muted); cursor:pointer; font-size:16px; padding:6px 8px; border-radius:8px}
.del:hover{background:#ef444420; color:var(--danger)}
.empty{text-align:center; color:var(--muted); padding:32px 0; font-size:14px}
.empty b{display:block; font-size:34px; margin-bottom:6px}
.footer{display:flex; justify-content:space-between; gap:8px; margin-top:16px; flex-wrap:wrap}
.link{background:none; border:1px solid var(--line); color:var(--text); padding:8px 12px; border-radius:12px;
  cursor:pointer; font-size:12px; font-weight:600}
.link:hover{border-color:var(--accent); color:var(--accent)} .link:disabled{opacity:.4; cursor:not-allowed}
.link.danger:hover{border-color:var(--danger); color:var(--danger)}
.toast{background:#ef444418; border:1px solid #ef444455; color:var(--danger); padding:10px 12px; border-radius:12px;
  font-size:13px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; gap:8px}
.toast button{background:none; border:none; color:inherit; cursor:pointer; font-weight:700}
.skeleton{height:44px; border-radius:12px; margin:8px 0; background:linear-gradient(90deg,var(--chip),var(--line),var(--chip));
  background-size:200% 100%; animation:shimmer 1.2s infinite}
@keyframes shimmer{to{background-position:-200% 0}}
`;

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("todo-theme") || "light";
    } catch {
      return "light";
    }
  });
  const inputRef = useRef(null);

  const load = async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error();
      setTodos(await res.json());
      setError("");
    } catch {
      setError("Cannot reach backend. Check VITE_BACKEND_IP / BACKEND_PORT.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("todo-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // "/" focuses the add box
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t }),
      });
      if (!res.ok) throw new Error();
      setTitle("");
      await load();
    } catch {
      setError("Could not add task.");
    } finally {
      setBusy(false);
    }
  };

  // optimistic toggle, reverts by reloading if the request fails
  const toggle = async (t) => {
    setTodos((prev) => prev.map((x) => (x.id === t.id ? { ...x, completed: !t.completed } : x)));
    try {
      const res = await fetch(`${API}/${t.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !t.completed }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setError("Could not update task.");
      load();
    }
  };

  const remove = async (id) => {
    setTodos((prev) => prev.filter((x) => x.id !== id));
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setError("Could not delete task.");
      load();
    }
  };

  const completeAll = async () => {
    const pending = todos.filter((t) => !t.completed);
    setTodos((prev) => prev.map((x) => ({ ...x, completed: true })));
    try {
      await Promise.all(
        pending.map((t) =>
          fetch(`${API}/${t.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: true }),
          })
        )
      );
    } catch {
      setError("Some tasks could not be updated.");
    }
    load();
  };

  const clearCompleted = async () => {
    const done = todos.filter((t) => t.completed);
    if (!done.length || !window.confirm(`Delete ${done.length} completed task(s)?`)) return;
    setTodos((prev) => prev.filter((x) => !x.completed));
    try {
      await Promise.all(done.map((t) => fetch(`${API}/${t.id}`, { method: "DELETE" })));
    } catch {
      setError("Some tasks could not be deleted.");
    }
    load();
  };

  const stats = useMemo(() => {
    const done = todos.filter((t) => t.completed).length;
    return {
      total: todos.length,
      done,
      active: todos.length - done,
      pct: todos.length ? Math.round((done / todos.length) * 100) : 0,
    };
  }, [todos]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = todos.filter((t) => {
      if (filter === "active" && t.completed) return false;
      if (filter === "completed" && !t.completed) return false;
      return !q || String(t.title).toLowerCase().includes(q);
    });
    list = [...list];
    if (sort === "newest") list.sort((a, b) => b.id - a.id);
    if (sort === "oldest") list.sort((a, b) => a.id - b.id);
    if (sort === "az") list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    return list;
  }, [todos, filter, sort, query]);

  return (
    <div className="todo-root" data-theme={theme}>
      <style>{css}</style>
      <div className="todo-card">
        <div className="todo-head">
          <h2 className="todo-title">✨ My Tasks</h2>
          <button
            className="icon-btn"
            title="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
        <p className="todo-sub">
          {stats.active === 0 && stats.total > 0
            ? "All done — great job! 🎉"
            : `${stats.active} task${stats.active === 1 ? "" : "s"} left · press / to add`}
        </p>

        <div className="progress"><div style={{ width: `${stats.pct}%` }} /></div>
        <div className="progress-label">
          <span>{stats.done} of {stats.total} completed</span>
          <span>{stats.pct}%</span>
        </div>

        {error && (
          <div className="toast">
            <span>{error}</span>
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        <form onSubmit={addTodo} className="add-form">
          <input
            ref={inputRef}
            className="todo-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            maxLength={120}
          />
          <button className="btn" type="submit" disabled={busy || !title.trim()}>
            {busy ? "..." : "Add"}
          </button>
        </form>

        <div className="toolbar">
          <input
            className="todo-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder="🔍 Search tasks"
          />
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        <div className="tabs">
          {FILTERS.map((f) => (
            <button key={f} className={`tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
              {f}
              <span>{f === "all" ? stats.total : f === "active" ? stats.active : stats.done}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <>
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </>
        ) : visible.length === 0 ? (
          <div className="empty">
            <b>{todos.length === 0 ? "📝" : "🔎"}</b>
            {todos.length === 0 ? "No tasks yet. Add your first one!" : "Nothing matches your filter."}
          </div>
        ) : (
          <ul className="list">
            {visible.map((t) => (
              <li key={t.id} className="item">
                <input
                  className="check"
                  type="checkbox"
                  checked={!!t.completed}
                  onChange={() => toggle(t)}
                />
                <span className={`item-text ${t.completed ? "done" : ""}`}>{t.title}</span>
                <button className="del" title="Delete" onClick={() => remove(t.id)}>🗑</button>
              </li>
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <div className="footer">
            <button className="link" onClick={completeAll} disabled={stats.active === 0}>
              ✔ Complete all
            </button>
            <button className="link danger" onClick={clearCompleted} disabled={stats.done === 0}>
              Clear completed ({stats.done})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}