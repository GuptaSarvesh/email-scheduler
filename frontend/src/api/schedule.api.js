import api from "./axios";

export const createSchedule = (data) => api.post("/schedules", data);

export const getSchedules = () => api.get("/schedules");

export const updateScheduleStatus = (id, status) =>
  api.patch(`/schedules/${id}/status`, { status });
