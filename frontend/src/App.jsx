import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CompanyAdminDashboard from "./pages/CompanyAdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import Scheduler from "./pages/Scheduler";
import ProfileSettings from "./pages/ProfileSettings";
import Navbar from "./components/Navbar";
import { getUserFromToken } from "./utils/auth";

const PrivateRoute = ({ children }) => {
  const user = getUserFromToken();
  if (!user) return <Navigate to="/" replace />;
  return children;
};

const HomeRouter = () => {
  const user = getUserFromToken();

  if (!user) return <Navigate to="/" replace />;

  if (user.role === "COMPANY_ADMIN") {
    return <CompanyAdminDashboard />;
  }

  if (user.role === "EMPLOYEE") {
    return <EmployeeDashboard />;
  }

  if (user.role === "SUPER_ADMIN") {
    return (
      <div className="p-6 text-xl">Super Admin Dashboard (coming next)</div>
    );
  }

  return <Navigate to="/" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      {/* Navbar only when logged in */}
      {getUserFromToken() && <Navbar />}

      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private */}
        <Route
          path="/home"
          element={
            <PrivateRoute>
              <HomeRouter />
            </PrivateRoute>
          }
        />

        <Route
          path="/scheduler"
          element={
            <PrivateRoute>
              <Scheduler />
            </PrivateRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <ProfileSettings />
            </PrivateRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
