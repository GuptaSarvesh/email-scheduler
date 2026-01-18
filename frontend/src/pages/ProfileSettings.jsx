import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProfileSettings() {
  const [form, setForm] = useState({
    email_provider: "GMAIL",
    smtp_user: "",
    smtp_pass: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/users/me").then((res) => {
      setForm({
        email_provider: res.data.email_provider || "GMAIL",
        smtp_user: res.data.smtp_user || "",
        smtp_pass: "",
      });
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.put("/users/email-settings", form);
    setMessage("Email settings updated successfully");
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Profile Settings</h1>

      {message && <p className="mb-3 text-green-600">{message}</p>}

      <form onSubmit={submit} className="space-y-3">
        <select
          className="w-full border p-2"
          value={form.email_provider}
          onChange={(e) => setForm({ ...form, email_provider: e.target.value })}
        >
          <option value="GMAIL">Gmail</option>
          <option value="ZOHO">Zoho</option>
        </select>

        <input
          className="w-full border p-2"
          placeholder="SMTP Email (your email)"
          value={form.smtp_user}
          onChange={(e) => setForm({ ...form, smtp_user: e.target.value })}
        />

        <input
          type="password"
          className="w-full border p-2"
          placeholder="SMTP App Password"
          value={form.smtp_pass}
          onChange={(e) => setForm({ ...form, smtp_pass: e.target.value })}
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Save Settings
        </button>
      </form>
    </div>
  );
}
