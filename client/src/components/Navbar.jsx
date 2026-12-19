import { Link, NavLink, useNavigate } from "react-router-dom";
export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("wallpaintUser") || "null");
  function logout() {
    localStorage.removeItem("wallpaintUser");
    navigate("/");
  }
  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top py-3">
      <div className="container">
        <Link className="navbar-brand fw-bold brand" to="/">
          Wall<span>Paint.</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>
            <NavLink className="nav-link" to="/studio">
              Colour Studio
            </NavLink>
            <NavLink className="nav-link" to="/projects">
              My Projects
            </NavLink>
            {user ? (
              <>
                <span className="nav-link text-secondary">Hi, {user.name}</span>
                <button
                  className="btn btn-outline-dark btn-sm"
                  onClick={logout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink className="nav-link" to="/login">
                  Login
                </NavLink>
                <NavLink className="btn btn-primary btn-sm px-3" to="/register">
                  Get Started
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
