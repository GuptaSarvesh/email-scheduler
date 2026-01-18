import { useState, useEffect } from "react";
import { createSchedule, getSchedules } from "../api/schedule.api";
import { updateScheduleStatus } from "../api/schedule.api";

const WEEKDAYS = [
  { label: "Sunday", value: 0 },
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
];

export default function Scheduler() {
  const [form, setForm] = useState({
    fromEmail: "",
    toEmails: "",
    subject: "",
    message: "",
    attachmentPath: "",
    weekday: 5,
    sendTime: "10:00",
    status: "ACTIVE",
    emailProvider: "ZOHO",
  });

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const res = await getSchedules();
    setList(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async () => {
    if (!form.fromEmail || !form.toEmails || !form.subject) {
      alert("From Email, To Emails and Subject are required");
      return;
    }

    setLoading(true);

    await createSchedule({
      ...form,
      toEmails: form.toEmails
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean),
    });

    setLoading(false);
    load();
  };

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-xl font-bold mb-4">Email Scheduler</h1>

      {/* FROM EMAIL */}
      <input
        className="border p-2 mb-2 w-full"
        placeholder="From Email"
        value={form.fromEmail}
        onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
      />

      {/* TO EMAILS */}
      <input
        className="border p-2 mb-2 w-full"
        placeholder="To Emails (comma separated)"
        value={form.toEmails}
        onChange={(e) => setForm({ ...form, toEmails: e.target.value })}
      />

      {/* SUBJECT */}
      <input
        className="border p-2 mb-2 w-full"
        placeholder="Subject"
        value={form.subject}
        onChange={(e) => setForm({ ...form, subject: e.target.value })}
      />

      {/* MESSAGE */}
      <textarea
        className="border p-2 mb-2 w-full"
        placeholder="Message"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
      />

      {/* ATTACHMENT PATH */}
      <input
        className="border p-2 mb-2 w-full"
        placeholder="Attachment path (optional)"
        value={form.attachmentPath}
        onChange={(e) => setForm({ ...form, attachmentPath: e.target.value })}
      />

      {/* EMAIL PROVIDER */}
      <select
        className="border p-2 mb-2 w-full"
        value={form.emailProvider}
        onChange={(e) => setForm({ ...form, emailProvider: e.target.value })}
      >
        <option value="ZOHO">Zoho Mail</option>
        <option value="GMAIL">Gmail</option>
      </select>

      {/* WEEKDAY */}
      <select
        className="border p-2 mb-2 w-full"
        value={form.weekday}
        onChange={(e) => setForm({ ...form, weekday: Number(e.target.value) })}
      >
        {WEEKDAYS.map((d) => (
          <option key={d.value} value={d.value}>
            {d.label}
          </option>
        ))}
      </select>

      {/* SEND TIME */}
      <input
        type="time"
        className="border p-2 mb-2 w-full"
        value={form.sendTime}
        onChange={(e) => setForm({ ...form, sendTime: e.target.value })}
      />

      {/* STATUS */}
      <select
        className="border p-2 mb-4 w-full"
        value={form.status}
        onChange={(e) => setForm({ ...form, status: e.target.value })}
      >
        <option value="ACTIVE">ACTIVE</option>
        <option value="INACTIVE">INACTIVE</option>
      </select>

      {/* SUBMIT */}
      <button
        disabled={loading}
        onClick={submit}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save Schedule"}
      </button>

      {/* LIST */}
      <h2 className="mt-8 font-bold">Your Schedules</h2>
      <ul className="mt-2 space-y-2">
        {list.map((s) => (
          <li
            key={s.id}
            className="flex items-center justify-between border p-2 rounded"
          >
            <div>
              <b>{s.subject}</b>
              <div className="text-xs text-gray-600">
                {s.email_provider} • {s.status}
              </div>
            </div>

            <button
              onClick={async () => {
                const newStatus = s.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
                await updateScheduleStatus(s.id, newStatus);
                load();
              }}
              className={`px-3 py-1 rounded text-white text-sm ${
                s.status === "ACTIVE" ? "bg-red-600" : "bg-green-600"
              }`}
            >
              {s.status === "ACTIVE" ? "Disable" : "Enable"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
