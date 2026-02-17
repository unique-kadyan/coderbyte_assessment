import { Link } from "react-router-dom";
import type { Task } from "../types/task";
import styles from "./TaskCard.module.css";

interface TaskCardProps {
  task: Task;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.isCompleted) return false;
  return new Date(task.dueDate) < new Date();
}

export default function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  return (
    <article
      className={`${styles.card} ${task.isCompleted ? styles.completed : ""}`}
    >
      <div className={styles.left}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={task.isCompleted}
            onChange={() => onToggle(task.id)}
            className={styles.checkbox}
            aria-label={`Mark "${task.title}" as ${task.isCompleted ? "incomplete" : "complete"}`}
          />
          <span className={styles.checkmark} />
        </label>
        <div className={styles.info}>
          <Link to={`/tasks/${task.id}`} className={styles.title}>
            {task.title}
          </Link>
          {task.description && (
            <p className={styles.description}>{task.description}</p>
          )}
          <div className={styles.meta}>
            {task.dueDate && (
              <span
                className={`${styles.dueDate} ${isOverdue(task) ? styles.overdue : ""}`}
              >
                Due: {formatDate(task.dueDate)}
              </span>
            )}
            <span className={styles.created}>
              Created: {formatDate(task.createdAt)}
            </span>
          </div>
        </div>
      </div>
      <div className={styles.actions}>
        <span
          className={`${styles.badge} ${task.isCompleted ? styles.badgeDone : styles.badgePending}`}
        >
          {task.isCompleted ? "Completed" : "Pending"}
        </span>
        <Link
          to={`/tasks/${task.id}/edit`}
          className={styles.editBtn}
          aria-label={`Edit "${task.title}"`}
        >
          Edit
        </Link>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
