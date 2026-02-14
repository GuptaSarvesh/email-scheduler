import { useEffect, useState } from "react";
import api from "../api/axios";
import { getUserFromToken } from "../utils/auth";
import AddSchedule from "./AddSchedule";

export default function Scheduler() {
  const user = getUserFromToken();

  const [schedules, setSchedules] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const load = async () => {
    const res = await api.get("/schedules");
    setSchedules(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingSchedule(null);
    setShowModal(true);
  };

  const openEdit = (schedule) => {
    setEditingSchedule(schedule);
    setShowModal(true);
  };

  const remove = async (id) => {
    await api.delete(`/schedules/${id}`);
    load();
  };

  if (!user) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Email Schedules</h1>
        <button
          onClick={openCreate}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Create Schedule
        </button>
      </div>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2 border">Subject</th>
            <th className="p-2 border">Weekday</th>
            <th className="p-2 border">Time</th>
            {user.role === "COMPANY_ADMIN" && (
              <th className="p-2 border">Created By</th>
            )}
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>

        <tbody>
          {schedules.map((s) => (
            <tr key={s.id}>
              <td className="p-2 border">{s.subject}</td>
              <td className="p-2 border">{s.weekday}</td>
              <td className="p-2 border">{s.send_time}</td>

              {user.role === "COMPANY_ADMIN" && (
                <td className="p-2 border">{s.created_by}</td>
              )}

              <td className="p-2 border space-x-2">
                {(user.role === "COMPANY_ADMIN" || s.user_id === user.id) && (
                  <>
                    <button
                      onClick={() => openEdit(s)}
                      className="text-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(s.id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <AddSchedule
          mode={editingSchedule ? "edit" : "create"}
          schedule={editingSchedule}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
          }}
        />
      )}
    </div>
  );
}
