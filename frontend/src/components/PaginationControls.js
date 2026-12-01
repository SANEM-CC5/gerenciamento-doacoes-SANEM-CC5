"use client";

import styles from "./PaginationControls.module.css";

const getVisiblePages = (page, totalPages) => {
  const start = Math.max(0, page - 2);
  const end = Math.min(totalPages - 1, page + 2);
  const pages = [];

  for (let index = start; index <= end; index += 1) {
    pages.push(index);
  }

  return { pages, start, end };
};

export default function PaginationControls({
  page,
  pageSize,
  totalPages,
  totalElements,
  onPageChange,
  onPageSizeChange,
  disabled = false,
}) {
  const pageCount = Math.max(1, totalPages);
  const currentPage = Math.min(page, pageCount - 1);
  const { pages, start, end } = getVisiblePages(currentPage, pageCount);
  const firstItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const lastItem = Math.min((currentPage + 1) * pageSize, totalElements);

  return (
    <nav className={styles.pagination} aria-label="Paginação da tabela">
      <span className={styles.summary}>
        {totalElements === 0
          ? "Nenhum registro"
          : `Mostrando ${firstItem}–${lastItem} de ${totalElements}`}
      </span>

      <div className={styles.controls}>
        <label className={styles.pageSize}>
          Itens por página
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            disabled={disabled}
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.pageButtons}>
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={disabled || currentPage === 0}
            aria-label="Página anterior"
          >
            Anterior
          </button>
          {start > 0 && (
            <>
              <button type="button" onClick={() => onPageChange(0)} disabled={disabled}>
                1
              </button>
              {start > 1 && <span aria-hidden="true">…</span>}
            </>
          )}
          {pages.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              onClick={() => onPageChange(pageNumber)}
              disabled={disabled || pageNumber === currentPage}
              aria-current={pageNumber === currentPage ? "page" : undefined}
              aria-label={`Página ${pageNumber + 1}`}
            >
              {pageNumber + 1}
            </button>
          ))}
          {end < pageCount - 1 && (
            <>
              {end < pageCount - 2 && <span aria-hidden="true">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(pageCount - 1)}
                disabled={disabled}
              >
                {pageCount}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={disabled || currentPage >= pageCount - 1}
            aria-label="Próxima página"
          >
            Próxima
          </button>
        </div>
      </div>
    </nav>
  );
}
