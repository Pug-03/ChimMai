import { HashRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { ToastProvider } from "./context/ToastContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import RegisterMiddleman from "./pages/RegisterMiddleman";
import RegisterConsumer from "./pages/RegisterConsumer";
import PackageSelect from "./pages/PackageSelect";
import Payment from "./pages/Payment";
import Analyze from "./pages/Analyze";
import AnalysisChat from "./pages/AnalysisChat";
import History from "./pages/History";
import Profile from "./pages/Profile";
import TopUp from "./pages/TopUp";
import Upgrade from "./pages/Upgrade";
import Cancel from "./pages/Cancel";

/** /app/* requires a registered user. */
function RequireUser() {
  const { user } = useApp();
  return user ? <Outlet /> : <Navigate to="/" replace />;
}

/** Registration pages bounce already-registered users into the app. */
function RequireGuest() {
  const { user } = useApp();
  return user ? <Navigate to="/app" replace /> : <Outlet />;
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
          <Route element={<RequireGuest />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register/middleman" element={<RegisterMiddleman />} />
            <Route path="/register/middleman/package" element={<PackageSelect />} />
            <Route path="/register/middleman/payment" element={<Payment />} />
            <Route path="/register/consumer" element={<RegisterConsumer />} />
          </Route>
          <Route element={<RequireUser />}>
            <Route path="/app" element={<Analyze />} />
            <Route path="/app/analysis/:id" element={<AnalysisChat />} />
            <Route path="/app/history" element={<History />} />
            <Route path="/app/profile" element={<Profile />} />
            <Route path="/app/topup" element={<TopUp />} />
            <Route path="/app/upgrade" element={<Upgrade />} />
            <Route path="/app/cancel" element={<Cancel />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AppProvider>
  );
}
