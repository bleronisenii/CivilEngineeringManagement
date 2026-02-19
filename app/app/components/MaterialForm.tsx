"use client";

import Button from "./UI/Button";
import Input from "./UI/Input";
import Skeleton from "./UI/Skeleton";
import ThemeToggle from "./ThemeToggle";

type Props = {
  loading: boolean;
  materialsCount: number;

  // values
  idText: string;
  materiali: string;
  njesia: string;
  sasiaText: string;
  cmimiText: string;
  shumaValue: string;

  // errors
  idError?: string | null;
  sasiaError?: string | null;
  cmimiError?: string | null;
  formError?: string | null;

  imageSrc: string;

  // handlers
  onIdTextChange: (v: string) => void;
  onIdCommit: () => void;

  onSasiaChange: (v: string) => void;
  onCmimiChange: (v: string) => void;

  onPrint: () => void;
  onAdd: () => void;
  onDeleteSelected: () => void;
  onDeleteAll: () => void;

  // state
  canAdd: boolean;
};

export default function MaterialForm(props: Props) {
  return (
    <div className="flex flex-col flex-1 px-4 pb-4">
      {/* Top mini toolbar */}
      <div className="mt-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Input
        </div>
        <ThemeToggle />
      </div>

      {/* Form grid */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            ID (or name)
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              value={props.idText}
              onChange={(e) => props.onIdTextChange(e.target.value)}
              onBlur={props.onIdCommit}
              onKeyDown={(e) => {
                if (e.key === "Enter") props.onIdCommit();
              }}
              placeholder={props.materialsCount ? "10 or Armature 8" : "No materials"}
              error={props.idError}
              className="mt-1 h-10"
            />
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Materiali
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              value={props.materiali}
              readOnly
              className="mt-1 h-10 bg-slate-50 dark:bg-slate-950"
            />
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Njesia
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              value={props.njesia}
              readOnly
              className="mt-1 h-10 bg-slate-50 dark:bg-slate-950"
            />
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Shuma
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              value={props.shumaValue}
              readOnly
              className="mt-1 h-10 bg-slate-50 dark:bg-slate-950"
            />
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sasia
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              type="number"
              value={props.sasiaText}
              onChange={(e) => props.onSasiaChange(e.target.value)}
              error={props.sasiaError}
              className="mt-1 h-10"
            />
          )}
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cmimi
          </label>
          {props.loading ? (
            <Skeleton className="mt-1 h-10" />
          ) : (
            <Input
              type="number"
              value={props.cmimiText}
              onChange={(e) => props.onCmimiChange(e.target.value)}
              error={props.cmimiError}
              className="mt-1 h-10"
            />
          )}
        </div>
      </div>

      {/* Image */}
      <div className="mt-4 flex-1 min-h-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Preview
        </div>
        <div className="mt-3 h-[calc(100%-28px)] w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 flex items-center justify-center overflow-hidden">
          {props.imageSrc ? (
            <img src={props.imageSrc} alt="material" className="h-full w-full object-contain" />
          ) : (
            <span className="text-xs text-slate-500">No image</span>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={props.onPrint} className="h-11">
          Print
        </Button>

        <Button variant="primary" onClick={props.onAdd} className="h-11" disabled={!props.canAdd}>
          Add
        </Button>

        <Button variant="destructive" onClick={props.onDeleteSelected} className="h-11">
          Delete
        </Button>

        <Button variant="destructive" onClick={props.onDeleteAll} className="h-11">
          Delete All
        </Button>
      </div>

      {/* Form-level error */}
      {props.formError ? (
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100">
          {props.formError}
        </div>
      ) : null}
    </div>
  );
}