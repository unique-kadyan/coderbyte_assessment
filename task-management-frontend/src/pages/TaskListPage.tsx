import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import taskApi from "../api/taskApi";
import type {
  Task,
  Page,
  TaskSearchParams,
  TaskStatistics,
} from "../types/task";
import TaskCard from "../components/TaskCard";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import styles from "./TaskListPage.module.css";

export default function TaskListPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState<Page<Task> | null>(null);
  const [statistics, setStatistics] = useState<TaskStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [searchTitle, setSearchTitle] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);

  const loadTasks = useCallback(async () => {
    const params: TaskSearchParams = {
      page: currentPage,
      size: pageSize,
      sortBy,
      sortDirection,
    };

    if (searchTitle.trim() || filterStatus !== "all") {
      if (searchTitle.trim()) params.title = searchTitle.trim();
      if (filterStatus !== "all")
        params.isCompleted = filterStatus === "completed";
      return taskApi.search(params);
    }
    return taskApi.getAll(params);
  }, [currentPage, pageSize, sortBy, sortDirection, searchTitle, filterStatus]);

  useEffect(() => {
    let cancelled = false;
    loadTasks()
      .then((result) => {
        if (!cancelled) {
          setTasks(result.content);
          setPage(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load tasks");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadTasks]);

  useEffect(() => {
    let cancelled = false;
    taskApi
      .getStatistics()
      .then((stats) => {
        if (!cancelled) setStatistics(stats);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [result, stats] = await Promise.all([
        loadTasks(),
        taskApi.getStatistics(),
      ]);
      setTasks(result.content);
      setPage(result);
      setStatistics(stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await taskApi.toggleCompletion(id);
      refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await taskApi.delete(deleteId);
      setDeleteId(null);
      refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(0);
  };

  const handleClearFilters = () => {
    setSearchTitle("");
    setFilterStatus("all");
    setSortBy("createdAt");
    setSortDirection("DESC");
    setCurrentPage(0);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>Task Manager</h1>
          {statistics && (
            <div className={styles.stats}>
              <span>{statistics.totalTasks} total</span>
              <span className={styles.statDivider}>|</span>
              <span className={styles.statCompleted}>
                {statistics.completedTasks} completed
              </span>
              <span className={styles.statDivider}>|</span>
              <span className={styles.statPending}>
                {statistics.pendingTasks} pending
              </span>
              {statistics.totalTasks > 0 && (
                <>
                  <span className={styles.statDivider}>|</span>
                  <span>
                    {statistics.completionPercentage.toFixed(0)}% done
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        <Link to="/tasks/new" className={styles.addBtn}>
          + New Task
        </Link>
      </header>

      <form className={styles.filters} onSubmit={handleSearch}>
        <div className={styles.filterRow}>
          <input
            type="text"
            placeholder="Search by title..."
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            className={styles.searchInput}
            aria-label="Search tasks by title"
          />
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(0);
            }}
            className={styles.select}
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(0);
            }}
            className={styles.select}
            aria-label="Sort by"
          >
            <option value="createdAt">Date Created</option>
            <option value="title">Title</option>
            <option value="dueDate">Due Date</option>
            <option value="updatedAt">Last Updated</option>
          </select>
          <select
            value={sortDirection}
            onChange={(e) => {
              setSortDirection(e.target.value as "ASC" | "DESC");
              setCurrentPage(0);
            }}
            className={styles.select}
            aria-label="Sort direction"
          >
            <option value="DESC">Newest First</option>
            <option value="ASC">Oldest First</option>
          </select>
          <button type="submit" className={styles.searchBtn}>
            Search
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            className={styles.clearBtn}
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className={styles.error} role="alert">
          {error}
          <button onClick={() => setError(null)} className={styles.errorClose}>
            &times;
          </button>
        </div>
      )}

      {loading ? (
        <div className={styles.loading}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className={styles.empty}>
          <p>No tasks found.</p>
          <Link to="/tasks/new" className={styles.addBtnSmall}>
            Create your first task
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.taskList}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
          {page && (
            <div className={styles.paginationInfo}>
              <span>
                Showing {page.number * page.size + 1}–
                {Math.min((page.number + 1) * page.size, page.totalElements)} of{" "}
                {page.totalElements} tasks
              </span>
            </div>
          )}
          {page && (
            <Pagination
              currentPage={page.number}
              totalPages={page.totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      {deleteId !== null && (
        <ConfirmDialog
          message="Are you sure you want to delete this task? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
