import React from "react";

type Metric = {
  label: string;
  value: string | number;
  helper?: string;
};

type TableRow = {
  id: string;
  name: string;
  status: string;
  updatedAt: string;
};

const metrics: Metric[] = [
  { label: "Lotes activos", value: 2, helper: "PUBLISHED" },
  { label: "Series totales", value: 20, helper: "10 por lote" },
  { label: "Definiciones de cartas", value: "2,000", helper: "100 por serie" },
  { label: "Pedidos pendientes", value: 14, helper: "Checkout pendiente" },
];

const pendingLots: TableRow[] = [
  { id: "2025-12", name: "Lote Dic 2025", status: "Borrador", updatedAt: "2025-12-01" },
  { id: "2026-01", name: "Lote Ene 2026", status: "Borrador", updatedAt: "2025-12-03" },
];

const openOrders: TableRow[] = [
  { id: "ORD-1042", name: "Usuario 123", status: "Pago pendiente", updatedAt: "2025-12-07" },
  { id: "ORD-1041", name: "Usuario 221", status: "Pago pendiente", updatedAt: "2025-12-07" },
];

export default function AdminDashboardPage() {
  return (
    <div style={pageStyles.wrapper}>
      <header style={pageStyles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Panel de Administración</h1>
          <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
            Visión general de catálogo, lotes y pedidos.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={pageStyles.secondaryButton}>Nuevo lote</button>
          <button style={pageStyles.primaryButton}>Generar cartas</button>
        </div>
      </header>

      <section style={pageStyles.grid}>
        {metrics.map((m) => (
          <div key={m.label} style={cardStyle}>
            <p style={muted}>{m.label}</p>
            <div style={bigNumber}>{m.value}</div>
            {m.helper && <p style={muted}>{m.helper}</p>}
          </div>
        ))}
      </section>

      <section style={pageStyles.twoCols}>
        <div style={cardStyle}>
          <div style={sectionHeader}>
            <h3 style={cardTitle}>Lotes en preparación</h3>
            <button style={linkButton}>Ver todos</button>
          </div>
          <div style={table}>
            {pendingLots.map((row) => (
              <div key={row.id} style={tableRow}>
                <div>
                  <strong>{row.name}</strong>
                  <p style={muted}>ID: {row.id}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={muted}>{row.status}</p>
                  <p style={muted}>Actualizado: {row.updatedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <div style={sectionHeader}>
            <h3 style={cardTitle}>Pedidos pendientes</h3>
            <button style={linkButton}>Ir a Orders</button>
          </div>
          <div style={table}>
            {openOrders.map((row) => (
              <div key={row.id} style={tableRow}>
                <div>
                  <strong>{row.id}</strong>
                  <p style={muted}>{row.status}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={muted}>{row.name}</p>
                  <p style={muted}>{row.updatedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const pageStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    fontFamily: "Segoe UI, sans-serif",
    padding: "24px",
    backgroundColor: "#f9fafb",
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
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px",
    marginBottom: "16px",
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
  secondaryButton: {
    backgroundColor: "#e5e7eb",
    color: "#111827",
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
  fontSize: "26px",
  fontWeight: 700,
  margin: "4px 0",
};

const muted: React.CSSProperties = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px",
};

const sectionHeader: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 8,
};

const table: React.CSSProperties = {
  display: "grid",
  gap: 8,
};

const tableRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px 0",
  borderBottom: "1px solid #e5e7eb",
};

const linkButton: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "#2563eb",
  cursor: "pointer",
  fontWeight: 600,
};
