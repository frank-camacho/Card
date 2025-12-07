import React, { ReactNode } from "react";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo-dot" />
          <div>
            <strong>Collectible Art</strong>
            <p className="muted" style={{ margin: 0 }}>
              Colecciona · Completa · Desbloquea
            </p>
          </div>
        </div>
        <nav className="nav-links">
          <a href="#" className="nav-link active">
            Dashboard
          </a>
          <a href="#" className="nav-link">
            Colección
          </a>
          <a href="#" className="nav-link">
            Tienda
          </a>
          <a href="#" className="nav-link">
            Desbloqueos
          </a>
        </nav>
        <div className="actions">
          <button className="btn-secondary sm">Notificaciones</button>
          <button className="btn-primary sm">Perfil</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar-card">
            <p className="muted">Objetivo mensual</p>
            <h3 style={{ margin: "4px 0" }}>Termina el puzzle Rare</h3>
            <p className="muted">Faltan 3 fragmentos</p>
            <button className="btn-primary full">Ver progreso</button>
          </div>
          <div className="sidebar-card">
            <p className="muted">Accesos rápidos</p>
            <ul className="quick-links">
              <li>Canjear código</li>
              <li>Regalar carta</li>
              <li>Explorar marketplace</li>
            </ul>
          </div>
        </aside>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default AppShell;
