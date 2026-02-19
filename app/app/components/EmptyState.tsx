import Button from "./UI/Button";

export default function EmptyState(props: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="text-3xl">{props.icon ?? "📄"}</div>
      <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {props.title}
      </div>
      {props.description ? (
        <div className="mt-1 max-w-[40ch] text-xs text-slate-600 dark:text-slate-300">
          {props.description}
        </div>
      ) : null}
      {props.actionLabel && props.onAction ? (
        <Button variant="secondary" className="mt-4" onClick={props.onAction}>
          {props.actionLabel}
        </Button>
      ) : null}
    </div>
  );
}