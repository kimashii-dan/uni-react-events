import Button from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
      <Button variant="outline" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        ← Prev
      </Button>
      <span className="text-sm font-medium text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Button variant="outline" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Next →
      </Button>
    </nav>
  );
}
