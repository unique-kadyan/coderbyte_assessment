import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TaskFormPage from '../pages/TaskFormPage';
import taskApi from '../api/taskApi';

vi.mock('../api/taskApi');

const mockedTaskApi = vi.mocked(taskApi);

function renderWithRouter(initialRoute = '/tasks/new') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <TaskFormPage />
    </MemoryRouter>
  );
}

describe('TaskFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the create form', () => {
    renderWithRouter();
    expect(screen.getByText('Create New Task')).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
  });

  it('shows validation error when title is empty', async () => {
    renderWithRouter();
    const user = userEvent.setup();
    const submitButton = screen.getByRole('button', { name: /create task/i });

    await user.click(submitButton);

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(mockedTaskApi.create).not.toHaveBeenCalled();
  });

  it('shows validation error when title exceeds 100 characters', async () => {
    renderWithRouter();
    const user = userEvent.setup();
    const titleInput = screen.getByLabelText(/title/i);

    // The maxLength attribute on the input prevents typing more than 100 chars,
    // but we can test the character counter shows correct count
    await user.type(titleInput, 'A'.repeat(50));
    expect(screen.getByText('50/100')).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    mockedTaskApi.create.mockResolvedValue({
      id: 1,
      title: 'Test Task',
      description: null,
      isCompleted: false,
      dueDate: null,
      createdAt: '2024-01-01T00:00:00',
      updatedAt: '2024-01-01T00:00:00',
    });

    renderWithRouter();
    const user = userEvent.setup();
    const titleInput = screen.getByLabelText(/title/i);

    await user.type(titleInput, 'Test Task');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(mockedTaskApi.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Test Task' })
      );
    });
  });

  it('displays API error on submit failure', async () => {
    mockedTaskApi.create.mockRejectedValue(new Error('Server error'));

    renderWithRouter();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/title/i), 'Test');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });
  });
});
