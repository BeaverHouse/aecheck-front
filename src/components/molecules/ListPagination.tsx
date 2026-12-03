import type { Dispatch, SetStateAction } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ListPaginationProps {
  page: number;
  setPage: Dispatch<SetStateAction<number>>;
  totalPages: number;
}

// Sits below the list: phones get arrows around "page / total", wider screens the page numbers.
export default function ListPagination({
  page,
  setPage,
  totalPages,
}: ListPaginationProps) {
  const firstPage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstPage + index,
  );
  const goTo = (target: number) => {
    setPage(target);
    window.scrollTo({ top: 0 });
  };

  return (
    <nav className="ae-pager" aria-label="pagination">
      <button
        type="button"
        className="ae-key"
        aria-label="Go to previous page"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
      >
        <ChevronLeft />
        <span className="ae-pager-word">Previous</span>
      </button>
      <span className="ae-pager-count">
        {page} / {totalPages}
      </span>
      <span className="ae-pager ae-pager-numbers">
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className="ae-key ae-key-square"
            data-lit={page === pageNumber ? "" : undefined}
            aria-current={page === pageNumber ? "page" : undefined}
            onClick={() => goTo(pageNumber)}
          >
            {pageNumber}
          </button>
        ))}
      </span>
      <button
        type="button"
        className="ae-key"
        aria-label="Go to next page"
        disabled={page >= totalPages}
        onClick={() => goTo(page + 1)}
      >
        <span className="ae-pager-word">Next</span>
        <ChevronRight />
      </button>
    </nav>
  );
}
