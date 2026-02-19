export default function TotalsBar(props: {
  visible: boolean;
  totalMkd: number;
  totalEur: number;
}) {
  if (!props.visible) return null;

  return (
    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Total MKD</div>
          <div className="text-lg font-bold">{props.totalMkd.toFixed(2)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Euro</div>
          <div className="text-lg font-bold">{props.totalEur.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}