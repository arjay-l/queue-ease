import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import DashboardPending from "./pages/DashboardPending";
import TicketGenerator from "./pages/TicketGenerator";
import QueueService from "./pages/QueueService";
import UnauthorizeAcess from "./pages/UnauthorizeAccess";

import "./App.css";
import QueueDisplayRegistrar from "./pages/QueueDisplayRegistrar";
import QueueDisplayFinance from "./pages/QueueDisplayFinance";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/ticketgenerator"
          element={
            <ProtectedRoute roles={["ticket_generator"]}>
              <TicketGenerator />
            </ProtectedRoute>
          }
        />
        <Route
          path="/queueservice"
          element={
            <ProtectedRoute roles={["registrar", "finance"]}>
              <QueueService />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboardpending"
          element={
            <ProtectedRoute>
              <DashboardPending />
            </ProtectedRoute>
          }
        />

        <Route
          path="/unauthorize"
          element={
            <ProtectedRoute>
              <UnauthorizeAcess />
            </ProtectedRoute>
          }
        />
        <Route path="/queuedisplay/registrar" element={<QueueDisplayRegistrar />} />
        <Route path="/queuedisplay/finance" element={<QueueDisplayFinance />} />

        <Route path="*" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}
