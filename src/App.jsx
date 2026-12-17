import { useEffect, useState } from "react";

// ====== CONFIG: enter the IP/host where the Express backend runs ======
const BACKEND_IP = process.env.BACKEND_IP; // <-- e.g. "localhost" or "20.10.5.12"
const BACKEND_PORT = 5000;
// ======================================================================

const API = `http://${BACKEND_IP || "localhost"}:${BACKEND_PORT}/api/todos`;

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await fetch(API);
      setTodos(await res.json());
      setError("");
    } catch {
      setError("Cannot reach backend. Check BACKEND_IP in App.jsx.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setTitle("");
    load();
  };

  const toggle = async (t) => {
    await fetch(`${API}/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !t.completed }),
    });
    load();
  };

  const remove = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Todo App</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={addTodo} style={{ display: "flex", gap: 8 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task..."
          style={{ flex: 1, padding: 8 }}
        />
        <button type="submit">Add</button>
      </form>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {todos.map((t) => (
          <li key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <input type="checkbox" checked={!!t.completed} onChange={() => toggle(t)} />
            <span style={{ flex: 1, textDecoration: t.completed ? "line-through" : "none" }}>
              {t.title}
            </span>
            <button onClick={() => remove(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
