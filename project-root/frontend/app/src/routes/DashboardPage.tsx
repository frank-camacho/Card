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
    <div style={pageStyles.wrapper}>
      <header style={pageStyles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Hola, {mockUser.name}</h1>
          <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
            Resumen rápido de tu avance, pedidos y desbloqueos.
          </p>
        </div>
        <button style={pageStyles.primaryButton}>Comprar cartas</button>
      </header>

      <section style={pageStyles.grid}>
        <div style={cardStyle}>
          <h3 style={cardTitle}>Inventario</h3>
          <p style={muted}>Total cartas</p>
          <div style={bigNumber}>{mockInventory.totalCards}</div>
          <p style={muted}>Definiciones únicas: {mockInventory.uniqueDefinitions}</p>
        </div>

        <div style={cardStyle}>
          <h3 style={cardTitle}>Pedidos</h3>
          <p style={muted}>Último pedido</p>
          <div style={bigNumber}>{mockInventory.lastOrderId}</div>
          <p style={muted}>Estado: {mockInventory.lastOrderStatus}</p>
        </div>

        <div style={cardStyle}>
          <h3 style={cardTitle}>Próximo desbloqueo</h3>
          <p style={bigNumberSmall}>{mockInventory.nextUnlock.missingFragments} fragmentos faltantes</p>
          <p style={muted}>
            Tier {mockInventory.nextUnlock.tier} · Lote {mockInventory.nextUnlock.lot}
          </p>
        </div>
      </section>

      <section style={pageStyles.twoCols}>
        <div style={cardStyle}>
          <h3 style={cardTitle}>Progreso por tier</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {mockTiers.map((t) => (
              <div key={t.label} style={rowStyle}>
                <div>
                  <strong>{t.label}</strong>
                  <p style={muted}>{t.owned} obtenidas</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={muted}>{t.remaining} restantes</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={cardTitle}>Desbloqueos</h3>
          <div style={{ display: "grid", gap: 8 }}>
            {mockUnlocks.map((u) => (
              <div key={u.title} style={rowStyle}>
                <div>
                  <strong>{u.title}</strong>
                  <p style={muted}>{u.detail}</p>
                </div>
                <span style={{ ...badgeStyle, ...statusColors[u.status] }}>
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
      <section style={{ ...cardStyle, marginTop: 12 }}>
        <h3 style={cardTitle}>Arte desbloqueado</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
          {mockGallery.map((art) => (
            <figure key={art.id} style={{ margin: 0, background: "#f9fafb", borderRadius: 8, overflow: "hidden" }}>
              <img src={art.imageUrl} alt={art.title} style={{ width: "100%", display: "block" }} />
              <figcaption style={{ padding: "8px 10px", fontSize: 14 }}>{art.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}

const pageStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    fontFamily: "Segoe UI, sans-serif",
    padding: "24px",
    backgroundColor: "#f3f4f6",
    color: "#111827",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
    marginBottom: "12px",
  },
  twoCols: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "12px",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    color: "white",
    padding: "10px 14px",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
  },
};

const cardStyle: React.CSSProperties = {
  background: "white",
  padding: "14px",
  borderRadius: 12,
  boxShadow: "0 4px 8px rgba(0,0,0,0.04)",
};

const cardTitle: React.CSSProperties = {
  margin: "0 0 8px",
};

const bigNumber: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 700,
  margin: "4px 0",
};

const bigNumberSmall: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  margin: "4px 0",
};

const muted: React.CSSProperties = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px",
};

const rowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "8px 0",
  borderBottom: "1px solid #e5e7eb",
};

const badgeStyle: React.CSSProperties = {
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: "12px",
  fontWeight: 600,
};

const statusColors: Record<UnlockSummary["status"], React.CSSProperties> = {
  locked: { backgroundColor: "#fee2e2", color: "#b91c1c" },
  "in-progress": { backgroundColor: "#fef3c7", color: "#92400e" },
  unlocked: { backgroundColor: "#dcfce7", color: "#166534" },
};
