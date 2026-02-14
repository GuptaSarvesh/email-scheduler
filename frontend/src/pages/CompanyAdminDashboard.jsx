import { useEffect, useState } from "react";
import api from "../api/axios";

export default function CompanyAdminDashboard() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);

  const loadUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const addEmployee = async () => {
    try {
      await api.post("/users", {
        ...form,
        role: "EMPLOYEE",
      });

      setForm({ name: "", email: "", password: "" });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add employee");
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Company Admin Dashboard</h1>

      {/* ADD EMPLOYEE */}
      <div className="border p-4 rounded mb-6">
        <h2 className="font-semibold mb-3">Add Employee</h2>

        {error && <p className="text-red-500 mb-2">{error}</p>}

        <div className="grid md:grid-cols-3 gap-3">
          <input
            className="border p-2"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="border p-2"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            className="border p-2"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button
          onClick={addEmployee}
          className="mt-3 bg-green-600 text-white px-4 py-2 rounded"
        >
          Add Employee
        </button>
      </div>

      {/* USERS LIST */}
      <h2 className="font-semibold mb-2">Company Users</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-2 border">{u.name}</td>
                <td className="p-2 border">{u.email}</td>
                <td className="p-2 border">{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
