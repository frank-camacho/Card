import React from "react";
import {
  mockUser,
  mockInventory,
  mockTiers,
  mockUnlocks,
  mockGallery,
} from "../data/mockData";

export default function DashboardPage() {
  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 style={{ margin: 0 }}>Hola, {mockUser.name}</h1>
          <p className="muted">Resumen rápido de tu avance, pedidos y desbloqueos.</p>
        </div>
        <button className="btn-primary">Comprar cartas</button>
      </header>

      <section className="grid">
        <div className="card">
          <h3>Inventario</h3>
          <p className="muted">Total cartas</p>
          <div className="big">{mockInventory.totalCards}</div>
          <p className="muted">Definiciones únicas: {mockInventory.uniqueDefinitions}</p>
        </div>

        <div className="card">
          <h3>Pedidos</h3>
          <p className="muted">Último pedido</p>
          <div className="big">{mockInventory.lastOrderId}</div>
          <p className="muted">Estado: {mockInventory.lastOrderStatus}</p>
        </div>

        <div className="card">
          <h3>Próximo desbloqueo</h3>
          <p className="big-sm">{mockInventory.nextUnlock.missingFragments} fragmentos faltantes</p>
          <p className="muted">
            Tier {mockInventory.nextUnlock.tier} · Lote {mockInventory.nextUnlock.lot}
          </p>
        </div>
      </section>

      <section className="two-cols">
        <div className="card">
          <h3>Progreso por tier</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {mockTiers.map((t) => (
              <div key={t.label} className="row">
                <div>
                  <strong>{t.label}</strong>
                  <p className="muted">{t.owned} obtenidas</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="muted">{t.remaining} restantes</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Desbloqueos</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {mockUnlocks.map((u) => (
              <div key={u.title} className="row">
                <div>
                  <strong>{u.title}</strong>
                  <p className="muted">{u.detail}</p>
                </div>
                <span className={`badge ${u.status}`}>
                  {u.status === "locked"
                    ? "Bloqueado"
                    : u.status === "in-progress"
                    ? "En progreso"
                    : "Desbloqueado"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 12 }}>
        <h3>Arte desbloqueado</h3>
        <div className="gallery">
          {mockGallery.map((art) => (
            <figure key={art.id}>
              <img src={art.imageUrl} alt={art.title} style={{ width: "100%", display: "block" }} />
              <figcaption>{art.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
