import { useEffect, useState } from "react";
import api from "../api/axios";
import { getUserFromToken } from "../utils/auth";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

export default function AddSchedule({ mode, schedule, onClose, onSaved }) {
  const user = getUserFromToken();

  const [form, setForm] = useState({
    to_emails: "",
    cc_emails: "",
    bcc_emails: "",
    subject: "",
    attachment_path: "",
    weekday: 1,
    send_time: "09:00",
    status: "ACTIVE",
  });

  /* ---------------- RICH TEXT EDITOR ---------------- */
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Write your email content here…",
      }),
    ],
    content: "",
    autofocus: true,
    editable: true,
    editorProps: {
      attributes: {
        class: "prose max-w-none min-h-[140px] focus:outline-none",
      },
    },
  });

  /* ---------------- EDIT MODE DATA LOAD ---------------- */
  useEffect(() => {
    if (!editor) return;

    if (mode === "edit" && schedule) {
      setForm({
        to_emails: schedule.to_emails.join(", "),
        cc_emails: schedule.cc_emails?.join(", ") || "",
        bcc_emails: schedule.bcc_emails?.join(", ") || "",
        subject: schedule.subject,
        attachment_path: schedule.attachment_path || "",
        weekday: schedule.weekday,
        send_time: schedule.send_time,
        status: schedule.status,
      });

      // Only set content once
      if (editor.isEmpty) {
        editor.commands.setContent(schedule.message || "");
      }
    }

    if (mode === "create") {
      editor.commands.clearContent();
    }
  }, [mode, schedule, editor]);

  /* ---------------- SUBMIT ---------------- */
  const submit = async () => {
    const payload = {
      toEmails: form.to_emails.split(",").map((e) => e.trim()),
      ccEmails: form.cc_emails
        ? form.cc_emails.split(",").map((e) => e.trim())
        : [],
      bccEmails: form.bcc_emails
        ? form.bcc_emails.split(",").map((e) => e.trim())
        : [],
      subject: form.subject,
      message: editor.getHTML(), // ✅ HTML email
      weekday: form.weekday,
      send_time: form.send_time,
      status: form.status,
      attachment_path: form.attachment_path,
    };

    if (mode === "edit") {
      await api.put(`/schedules/${schedule.id}`, payload);
    } else {
      await api.post("/schedules", payload);
    }

    onSaved();
  };

  if (!editor || !user) return null;

  /* ---------------- UI ---------------- */
  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white max-w-2xl w-full p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">
          {mode === "edit" ? "Update Schedule" : "Create Schedule"}
        </h2>

        {/* FROM */}
        <input
          className="w-full p-2 border mb-2 bg-gray-100"
          value={user.email}
          disabled
        />

        <input
          className="w-full p-2 border mb-2"
          placeholder="To Emails"
          value={form.to_emails}
          onChange={(e) => setForm({ ...form, to_emails: e.target.value })}
        />

        <input
          className="w-full p-2 border mb-2"
          placeholder="CC Emails"
          value={form.cc_emails}
          onChange={(e) => setForm({ ...form, cc_emails: e.target.value })}
        />

        <input
          className="w-full p-2 border mb-2"
          placeholder="BCC Emails"
          value={form.bcc_emails}
          onChange={(e) => setForm({ ...form, bcc_emails: e.target.value })}
        />

        <input
          className="w-full p-2 border mb-2"
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
        />

        {/* -------- RICH TEXT EDITOR -------- */}
        <div className="border rounded p-2 min-h-[150px] mb-4 bg-white cursor-text">
          <EditorContent editor={editor} />
        </div>

        <input
          className="w-full p-2 border mb-3"
          placeholder="Attachment folder path"
          value={form.attachment_path}
          onChange={(e) =>
            setForm({
              ...form,
              attachment_path: e.target.value,
            })
          }
        />

        <div className="grid grid-cols-2 gap-2 mb-4">
          <select
            className="border p-2"
            value={form.weekday}
            onChange={(e) =>
              setForm({
                ...form,
                weekday: Number(e.target.value),
              })
            }
          >
            <option value={0}>Sunday</option>
            <option value={1}>Monday</option>
            <option value={2}>Tuesday</option>
            <option value={3}>Wednesday</option>
            <option value={4}>Thursday</option>
            <option value={5}>Friday</option>
            <option value={6}>Saturday</option>
          </select>

          <input
            type="time"
            className="border p-2"
            value={form.send_time}
            onChange={(e) => setForm({ ...form, send_time: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="border px-4 py-2">
            Cancel
          </button>
          <button
            onClick={submit}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            {mode === "edit" ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
