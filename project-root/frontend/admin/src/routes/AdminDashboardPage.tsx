import React from "react";
import {
  mockAdminMetrics,
  mockPendingLots,
  mockOpenOrders,
  mockPreviewCards,
} from "../data/mockData";

export default function AdminDashboardPage() {
  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 style={{ margin: 0 }}>Panel de Administración</h1>
          <p className="muted">Visión general de catálogo, lotes y pedidos.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-secondary">Nuevo lote</button>
          <button className="btn-primary">Generar cartas</button>
        </div>
      </header>

      <section className="grid">
        {mockAdminMetrics.map((m) => (
          <div key={m.label} className="card">
            <p className="muted">{m.label}</p>
            <div className="big">{m.value}</div>
            {m.helper && <p className="muted">{m.helper}</p>}
          </div>
        ))}
      </section>

      <section className="two-cols">
        <div className="card">
          <div className="section-header">
            <h3 style={{ margin: 0 }}>Lotes en preparación</h3>
            <button className="link-btn">Ver todos</button>
          </div>
          <div className="table">
            {mockPendingLots.map((row) => (
              <div key={row.id} className="row">
                <div>
                  <strong>{row.name}</strong>
                  <p className="muted">ID: {row.id}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p className="muted">{row.status}</p>
                  <p className="muted">Actualizado: {row.updatedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-header">
            <h3 style={{ margin: 0 }}>Pedidos pendientes</h3>
            <button className="link-btn">Ir a Orders</button>
          </div>
          <div className="table">
            {mockOpenOrders.map((row) => (
              <div key={row.id} className="row">
                <div>
                  <strong>{row.id}</strong>
                  <p className="muted">{row.status}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p className="muted">{row.name}</p>
                  <p className="muted">{row.updatedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 12 }}>
        <div className="section-header">
          <h3 style={{ margin: 0 }}>Vista previa de cartas</h3>
          <button className="link-btn">Ver catálogo</button>
        </div>
        <div className="gallery">
          {mockPreviewCards.map((card) => (
            <figure key={card.id}>
              <img src={card.imageUrl} alt={card.name} style={{ width: "100%", display: "block" }} />
              <figcaption>{card.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
