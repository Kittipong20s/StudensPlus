import { Outlet, Link } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="layout auth-layout">
      <header className="auth-header">
        <Link to="/login" className="brand">StudentPlus · Parent</Link>
      </header>
      <main className="auth-main">
        <Outlet />
      </main>
      <footer className="auth-footer">© {new Date().getFullYear()} StudentPlus</footer>
    </div>
  );
}