import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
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

export default function App() {
  const user = getUserFromToken();

  return (
    <BrowserRouter>
      {user && <Navbar />}

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/home"
          element={
            <PrivateRoute>
              {user?.role === "ADMIN" ? (
                <AdminDashboard />
              ) : (
                <EmployeeDashboard />
              )}
            </PrivateRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <AdminDashboard />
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
      </Routes>
    </BrowserRouter>
  );
}
