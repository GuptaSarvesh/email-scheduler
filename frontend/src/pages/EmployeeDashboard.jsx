import { useEffect, useState } from "react";
import api from "../api/axios";

export default function EmployeeDashboard() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get("/users").then((res) => setUsers(res.data));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Employee Dashboard</h1>

      <h2 className="font-bold mb-2">Company Employees</h2>

      <ul className="space-y-2">
        {users.map((u) => (
          <li key={u.id} className="border p-2 rounded flex justify-between">
            <span>{u.name}</span>
            <span className="text-sm text-gray-600">{u.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
