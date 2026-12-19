import { useEffect, useState } from "react";
import api from "../api";
export default function Projects() {
  const [items, setItems] = useState([]),
    [error, setError] = useState("");
  const user = JSON.parse(localStorage.getItem("wallpaintUser") || "null");
  async function load() {
    try {
      const { data } = await api.get("/projects", {
        params: { userId: user?.id },
      });
      setItems(data);
    } catch {
      setError("Could not load projects. Please start the backend.");
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function remove(id) {
    if (!window.confirm("Delete this project?")) return;
    try {
      await api.delete(`/projects/${id}`);
      setItems((old) => old.filter((p) => p.id !== id));
    } catch {
      setError("Could not delete project.");
    }
  }
  return (
    <div className="container py-5">
      <span className="eyebrow">YOUR DESIGNS</span>
      <h1 className="fw-bold mt-2">My Projects</h1>
      <p className="text-secondary">Your saved room colour ideas.</p>
      {error && <div className="alert alert-warning">{error}</div>}
      {items.length === 0 && !error && (
        <div className="empty-state mt-4">
          <h5>No saved projects yet</h5>
          <p className="text-secondary">
            Visit Colour Studio and save your first design.
          </p>
          <a className="btn btn-primary" href="/studio">
            Open Colour Studio
          </a>
        </div>
      )}
      <div className="row g-4 mt-1">
        {items.map((p) => (
          <div className="col-sm-6 col-lg-4" key={p.id}>
            <div className="project-card">
              <img src={p.imageUrl} alt={p.title} />
              <div className="p-3">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="colour-preview"
                    style={{ backgroundColor: p.color }}
                  />
                  <strong>{p.title}</strong>
                </div>
                <small className="text-secondary d-block mt-2">
                  {new Date(p.createdAt).toLocaleDateString()}
                </small>
                <button
                  className="btn btn-outline-danger btn-sm mt-3"
                  onClick={() => remove(p.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
