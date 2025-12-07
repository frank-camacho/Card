import React, { ReactNode } from "react";

interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo-dot admin" />
          <div>
            <strong>Admin · Collectible Art</strong>
            <p className="muted" style={{ margin: 0 }}>
              Gestión de catálogo y operaciones
            </p>
          </div>
        </div>
        <nav className="nav-links">
          <a href="#" className="nav-link active">
            Dashboard
          </a>
          <a href="#" className="nav-link">
            Catálogo
          </a>
          <a href="#" className="nav-link">
            Pedidos
          </a>
          <a href="#" className="nav-link">
            Usuarios
          </a>
        </nav>
        <div className="actions">
          <button className="btn-secondary sm">Borradores</button>
          <button className="btn-primary sm">Publicar</button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="sidebar-card">
            <p className="muted">Checklist Lote</p>
            <ul className="quick-links">
              <li>Crear series</li>
              <li>Definir tiers</li>
              <li>Generar cartas</li>
              <li>Publicar lote</li>
            </ul>
          </div>
          <div className="sidebar-card">
            <p className="muted">Alertas</p>
            <ul className="quick-links">
              <li>Bajo stock en Tier Rare</li>
              <li>Pedidos pendientes: 14</li>
            </ul>
          </div>
        </aside>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default AdminShell;
