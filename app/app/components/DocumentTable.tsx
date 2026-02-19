"use client";

import { useState } from "react";
import type { DocRow } from "types/kemo";

type Props = {
  rows: DocRow[];
  selectedRowId: string | null;
  onSelectRow: (id: string | null) => void;
  onUpdateRow: (rowId: string, quantity: number, price: number) => Promise<void>;
};

type EditState = {
  rowId: string;
  quantityText: string;
  priceText: string;
};

export default function DocumentTable(props: Props) {
  const [edit, setEdit] = useState<EditState | null>(null);

  async function saveEdit() {
    if (!edit) return;

    const q = Number(edit.quantityText);
    const p = Number(edit.priceText);

    const quantity = Number.isFinite(q) ? q : 0;
    const price = Number.isFinite(p) ? p : 0;

    await props.onUpdateRow(edit.rowId, quantity, price);
    setEdit(null);
  }

  return (
    <div className="h-full overflow-auto rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            <Th>Data</Th>
            <Th>Dergesa</Th>
            <Th>ID</Th>
            <Th>Materiali</Th>
            <Th>Njesia</Th>
            <Th>Sasia</Th>
            <Th>Cmimi</Th>
            <Th>Shuma</Th>
          </tr>
        </thead>

        <tbody>
          {props.rows.map((r) => {
            const isSelected = props.selectedRowId === r.id;
            const isEditing = edit?.rowId === r.id;

            return (
              <tr
                key={r.id}
                className={[
                  "text-center cursor-pointer border-t border-slate-200 dark:border-slate-800",
                  isSelected ? "bg-slate-200/70 dark:bg-slate-800/70" : "hover:bg-slate-50 dark:hover:bg-slate-800/40",
                ].join(" ")}
                onClick={() => {
                  if (isSelected) props.onSelectRow(null);
                  else props.onSelectRow(r.id);
                }}
                onDoubleClick={() => {
                  if (isEditing) return;
                  setEdit({
                    rowId: r.id,
                    quantityText: String(r.quantity),
                    priceText: String(r.price),
                  });
                }}
              >
                <Td>{r.dateText}</Td>
                <Td>{r.delivery ?? ""}</Td>
                <Td>{r.materialId}</Td>
                <Td>{r.materialName}</Td>
                <Td>{r.unit}</Td>

                <Td>
                  {isEditing ? (
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={edit.quantityText}
                      onChange={(e) =>
                        setEdit((prev) => (prev ? { ...prev, quantityText: e.target.value } : prev))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                      }}
                      onBlur={saveEdit}
                      className="w-[90px] rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-sm dark:border-slate-700 dark:bg-slate-950"
                      autoFocus
                    />
                  ) : (
                    r.quantity
                  )}
                </Td>

                <Td>
                  {isEditing ? (
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={edit.priceText}
                      onChange={(e) =>
                        setEdit((prev) => (prev ? { ...prev, priceText: e.target.value } : prev))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                      }}
                      onBlur={saveEdit}
                      className="w-[90px] rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  ) : (
                    r.price
                  )}
                </Td>

                <Td>{r.sum.toFixed(2)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400">
        Tip: double-click a row to edit Sasia/Cmimi.
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-2 py-2 text-xs font-semibold">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-2 py-2 text-xs">{children}</td>;
}