import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import taskApi from "../api/taskApi";
import type { Task } from "../types/task";
import ConfirmDialog from "../components/ConfirmDialog";
import styles from "./TaskDetailPage.module.css";

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    taskApi
      .getById(Number(id))
      .then((data) => {
        if (!cancelled) setTask(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load task");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleToggle = async () => {
    if (!task) return;
    try {
      const updated = await taskApi.toggleCompletion(task.id);
      setTask(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    try {
      await taskApi.delete(task.id);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading task...</div>;
  }

  if (error) {
    return (
      <div className={styles.container}>
        <Link to="/" className={styles.backLink}>
          &larr; Back to Tasks
        </Link>
        <div className={styles.error}>{error}</div>
      </div>
    );
  }

  if (!task) return null;

  const isOverdue =
    task.dueDate && !task.isCompleted && new Date(task.dueDate) < new Date();

  return (
    <div className={styles.container}>
      <Link to="/" className={styles.backLink}>
        &larr; Back to Tasks
      </Link>

      <article className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h1
              className={`${styles.title} ${task.isCompleted ? styles.titleDone : ""}`}
            >
              {task.title}
            </h1>
            <span
              className={`${styles.badge} ${task.isCompleted ? styles.badgeDone : styles.badgePending}`}
            >
              {task.isCompleted ? "Completed" : "Pending"}
            </span>
          </div>
          <div className={styles.actions}>
            <button onClick={handleToggle} className={styles.toggleBtn}>
              {task.isCompleted ? "Mark Incomplete" : "Mark Complete"}
            </button>
            <Link to={`/tasks/${task.id}/edit`} className={styles.editBtn}>
              Edit
            </Link>
            <button
              onClick={() => setShowDelete(true)}
              className={styles.deleteBtn}
            >
              Delete
            </button>
          </div>
        </div>

        {task.description && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Description</h2>
            <p className={styles.description}>{task.description}</p>
          </section>
        )}

        <section className={styles.details}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Due Date</span>
            <span
              className={`${styles.detailValue} ${isOverdue ? styles.overdue : ""}`}
            >
              {formatDateTime(task.dueDate)}
              {isOverdue && <span className={styles.overdueTag}>Overdue</span>}
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Created</span>
            <span className={styles.detailValue}>
              {formatDateTime(task.createdAt)}
            </span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Last Updated</span>
            <span className={styles.detailValue}>
              {formatDateTime(task.updatedAt)}
            </span>
          </div>
        </section>
      </article>

      {showDelete && (
        <ConfirmDialog
          message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </div>
  );
}
