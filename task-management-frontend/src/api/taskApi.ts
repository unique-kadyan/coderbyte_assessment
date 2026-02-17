import axiosClient from "./axiosClient";
import type {
  Task,
  TaskFormData,
  Page,
  TaskStatistics,
  TaskSearchParams,
} from "../types/task";

const taskApi = {
  getAll(params: TaskSearchParams = {}): Promise<Page<Task>> {
    return axiosClient
      .get("/tasks", {
        params: {
          page: params.page ?? 0,
          size: params.size ?? 10,
          sortBy: params.sortBy ?? "createdAt",
          sortDirection: params.sortDirection ?? "DESC",
        },
      })
      .then((res) => res.data);
  },

  search(params: TaskSearchParams = {}): Promise<Page<Task>> {
    const queryParams: Record<string, string | number | boolean> = {
      page: params.page ?? 0,
      size: params.size ?? 10,
      sortBy: params.sortBy ?? "createdAt",
      sortDirection: params.sortDirection ?? "DESC",
    };
    if (params.title) queryParams.title = params.title;
    if (params.isCompleted !== null && params.isCompleted !== undefined) {
      queryParams.isCompleted = params.isCompleted;
    }
    return axiosClient
      .get("/tasks/search", { params: queryParams })
      .then((res) => res.data);
  },

  getById(id: number): Promise<Task> {
    return axiosClient.get(`/tasks/${id}`).then((res) => res.data);
  },

  create(data: TaskFormData): Promise<Task> {
    const payload = {
      title: data.title,
      description: data.description || null,
      isCompleted: data.isCompleted,
      dueDate: data.dueDate || null,
    };
    return axiosClient.post("/tasks", payload).then((res) => res.data);
  },

  update(id: number, data: TaskFormData): Promise<Task> {
    const payload = {
      title: data.title,
      description: data.description || null,
      isCompleted: data.isCompleted,
      dueDate: data.dueDate || null,
    };
    return axiosClient.put(`/tasks/${id}`, payload).then((res) => res.data);
  },

  toggleCompletion(id: number): Promise<Task> {
    return axiosClient.patch(`/tasks/${id}/toggle`).then((res) => res.data);
  },

  delete(id: number): Promise<void> {
    return axiosClient.delete(`/tasks/${id}`);
  },

  getStatistics(): Promise<TaskStatistics> {
    return axiosClient.get("/tasks/statistics").then((res) => res.data);
  },
};

export default taskApi;
