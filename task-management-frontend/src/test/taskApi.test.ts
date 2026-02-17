import { describe, it, expect, vi, beforeEach } from 'vitest';
import taskApi from '../api/taskApi';
import axiosClient from '../api/axiosClient';

vi.mock('../api/axiosClient');

const mockedAxios = vi.mocked(axiosClient);

describe('taskApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll sends correct default params', async () => {
    const mockData = { content: [], totalPages: 0, totalElements: 0 };
    mockedAxios.get.mockResolvedValue({ data: mockData });

    const result = await taskApi.getAll();

    expect(mockedAxios.get).toHaveBeenCalledWith('/tasks', {
      params: { page: 0, size: 10, sortBy: 'createdAt', sortDirection: 'DESC' },
    });
    expect(result).toEqual(mockData);
  });

  it('getAll sends custom params', async () => {
    mockedAxios.get.mockResolvedValue({ data: { content: [] } });

    await taskApi.getAll({ page: 2, size: 5, sortBy: 'title', sortDirection: 'ASC' });

    expect(mockedAxios.get).toHaveBeenCalledWith('/tasks', {
      params: { page: 2, size: 5, sortBy: 'title', sortDirection: 'ASC' },
    });
  });

  it('getById fetches a single task', async () => {
    const task = { id: 1, title: 'Test' };
    mockedAxios.get.mockResolvedValue({ data: task });

    const result = await taskApi.getById(1);

    expect(mockedAxios.get).toHaveBeenCalledWith('/tasks/1');
    expect(result).toEqual(task);
  });

  it('create sends task data', async () => {
    const newTask = { id: 1, title: 'New Task' };
    mockedAxios.post.mockResolvedValue({ data: newTask });

    const result = await taskApi.create({
      title: 'New Task',
      description: '',
      isCompleted: false,
      dueDate: '',
    });

    expect(mockedAxios.post).toHaveBeenCalledWith('/tasks', {
      title: 'New Task',
      description: null,
      isCompleted: false,
      dueDate: null,
    });
    expect(result).toEqual(newTask);
  });

  it('update sends updated data', async () => {
    const updated = { id: 1, title: 'Updated' };
    mockedAxios.put.mockResolvedValue({ data: updated });

    const result = await taskApi.update(1, {
      title: 'Updated',
      description: 'Desc',
      isCompleted: true,
      dueDate: '2024-12-31T23:59:00',
    });

    expect(mockedAxios.put).toHaveBeenCalledWith('/tasks/1', {
      title: 'Updated',
      description: 'Desc',
      isCompleted: true,
      dueDate: '2024-12-31T23:59:00',
    });
    expect(result).toEqual(updated);
  });

  it('toggleCompletion calls PATCH', async () => {
    const toggled = { id: 1, isCompleted: true };
    mockedAxios.patch.mockResolvedValue({ data: toggled });

    const result = await taskApi.toggleCompletion(1);

    expect(mockedAxios.patch).toHaveBeenCalledWith('/tasks/1/toggle');
    expect(result).toEqual(toggled);
  });

  it('delete calls DELETE', async () => {
    mockedAxios.delete.mockResolvedValue({});

    await taskApi.delete(1);

    expect(mockedAxios.delete).toHaveBeenCalledWith('/tasks/1');
  });

  it('search sends filter params', async () => {
    mockedAxios.get.mockResolvedValue({ data: { content: [] } });

    await taskApi.search({ title: 'test', isCompleted: true, page: 1 });

    expect(mockedAxios.get).toHaveBeenCalledWith('/tasks/search', {
      params: expect.objectContaining({
        title: 'test',
        isCompleted: true,
        page: 1,
      }),
    });
  });
});
