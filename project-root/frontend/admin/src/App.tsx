import React from "react";
import AdminDashboardPage from "./routes/AdminDashboardPage";
import AdminShell from "./components/layout/AdminShell";

export default function App() {
  return (
    <AdminShell>
      <AdminDashboardPage />
    </AdminShell>
  );
}
