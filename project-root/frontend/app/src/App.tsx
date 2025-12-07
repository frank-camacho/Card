import React from "react";
import DashboardPage from "./routes/DashboardPage";
import AppShell from "./components/layout/AppShell";

export default function App() {
  return (
    <AppShell>
      <DashboardPage />
    </AppShell>
  );
}
