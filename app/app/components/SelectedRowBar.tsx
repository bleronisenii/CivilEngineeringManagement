import Button from "./UI/Button";
import type { DocRow } from "types/kemo";

export default function SelectedRowBar(props: {
  row: DocRow | null;
  onDelete: () => void;
  onClear: () => void;
}) {
  if (!props.row) return null;

  return (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          Selected: #{props.row.materialId} — {props.row.materialName}
        </div>
        <div className="text-[11px] text-slate-600 dark:text-slate-300">
          Sasia: {props.row.quantity} • Cmimi: {props.row.price} • Shuma: {props.row.sum.toFixed(2)}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="destructive" className="h-9 px-3" onClick={props.onDelete}>
          Delete
        </Button>
        <Button variant="secondary" className="h-9 px-3" onClick={props.onClear}>
          Clear
        </Button>
      </div>
    </div>
  );
}