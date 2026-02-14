import { useNavigate } from "react-router-dom";
import { getUserFromToken } from "../utils/auth";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getUserFromToken();

  if (!user) return null;

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      <button onClick={() => navigate("/home")} className="font-bold text-lg">
        {user.company_name || "Email Scheduler"}
        <span className="ml-2 text-sm opacity-75">({user.role})</span>
      </button>

      <div className="flex gap-4">
        <button onClick={() => navigate("/home")}>Home</button>
        <button onClick={() => navigate("/scheduler")}>Email Scheduless</button>
        <button onClick={() => navigate("/profile")}>Profile</button>

        <button onClick={logout} className="bg-red-600 px-3 py-1 rounded">
          Logout
        </button>
      </div>
    </nav>
  );
}
