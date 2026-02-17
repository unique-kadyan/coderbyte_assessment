import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import taskApi from "../api/taskApi";
import type { TaskFormData } from "../types/task";
import styles from "./TaskFormPage.module.css";

interface FormErrors {
  title?: string;
  dueDate?: string;
}

export default function TaskFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    isCompleted: false,
    dueDate: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    taskApi
      .getById(Number(id))
      .then((task) => {
        if (!cancelled) {
          setFormData({
            title: task.title,
            description: task.description || "",
            isCompleted: task.isCompleted,
            dueDate: task.dueDate ? task.dueDate.slice(0, 16) : "",
          });
        }
      })
      .catch((err) => {
        if (!cancelled)
          setSubmitError(
            err instanceof Error ? err.message : "Failed to load task",
          );
      })
      .finally(() => {
        if (!cancelled) setFetchLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length > 100) {
      newErrors.title = "Title cannot exceed 100 characters";
    }
    if (formData.dueDate) {
      const due = new Date(formData.dueDate);
      if (isNaN(due.getTime())) {
        newErrors.dueDate = "Invalid date format";
      }
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    setSubmitError(null);

    try {
      const payload: TaskFormData = {
        ...formData,
        dueDate: formData.dueDate ? `${formData.dueDate}:00` : "",
      };

      if (isEditing && id) {
        await taskApi.update(Number(id), payload);
      } else {
        await taskApi.create(payload);
      }
      navigate("/");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save task",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const checked =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  if (fetchLoading) {
    return <div className={styles.loading}>Loading task...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link to="/" className={styles.backLink}>
          &larr; Back to Tasks
        </Link>
        <h1 className={styles.heading}>
          {isEditing ? "Edit Task" : "Create New Task"}
        </h1>
      </div>

      {submitError && (
        <div className={styles.error} role="alert">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.field}>
          <label htmlFor="title" className={styles.label}>
            Title <span className={styles.required}>*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
            placeholder="Enter task title"
            maxLength={100}
            autoFocus
          />
          {errors.title && (
            <span className={styles.fieldError}>{errors.title}</span>
          )}
          <span className={styles.charCount}>{formData.title.length}/100</span>
        </div>

        <div className={styles.field}>
          <label htmlFor="description" className={styles.label}>
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={styles.textarea}
            placeholder="Enter task description (optional)"
            rows={4}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="dueDate" className={styles.label}>
            Due Date
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="datetime-local"
            value={formData.dueDate}
            onChange={handleChange}
            className={`${styles.input} ${errors.dueDate ? styles.inputError : ""}`}
          />
          {errors.dueDate && (
            <span className={styles.fieldError}>{errors.dueDate}</span>
          )}
        </div>

        {isEditing && (
          <div className={styles.checkboxField}>
            <label className={styles.checkboxLabel}>
              <input
                name="isCompleted"
                type="checkbox"
                checked={formData.isCompleted}
                onChange={handleChange}
                className={styles.checkbox}
              />
              <span>Mark as completed</span>
            </label>
          </div>
        )}

        <div className={styles.actions}>
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Saving..." : isEditing ? "Update Task" : "Create Task"}
          </button>
          <Link to="/" className={styles.cancelBtn}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
