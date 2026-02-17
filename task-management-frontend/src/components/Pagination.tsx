import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  const start = Math.max(0, currentPage - 2);
  const end = Math.min(totalPages - 1, currentPage + 2);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <button
        className={styles.pageBtn}
        onClick={() => onPageChange(0)}
        disabled={currentPage === 0}
        aria-label="First page"
      >
        &laquo;
      </button>
      <button
        className={styles.pageBtn}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        aria-label="Previous page"
      >
        &lsaquo;
      </button>
      {start > 0 && <span className={styles.ellipsis}>...</span>}
      {pages.map((page) => (
        <button
          key={page}
          className={`${styles.pageBtn} ${page === currentPage ? styles.active : ""}`}
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page + 1}
        </button>
      ))}
      {end < totalPages - 1 && <span className={styles.ellipsis}>...</span>}
      <button
        className={styles.pageBtn}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages - 1}
        aria-label="Next page"
      >
        &rsaquo;
      </button>
      <button
        className={styles.pageBtn}
        onClick={() => onPageChange(totalPages - 1)}
        disabled={currentPage === totalPages - 1}
        aria-label="Last page"
      >
        &raquo;
      </button>
    </nav>
  );
}
