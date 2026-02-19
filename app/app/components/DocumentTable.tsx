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

  const visible = props.rows.length > 0;

  async function saveEdit() {
    if (!edit) return;

    const q = Number(edit.quantityText);
    const p = Number(edit.priceText);

    const quantity = Number.isFinite(q) ? q : 0;
    const price = Number.isFinite(p) ? p : 0;

    await props.onUpdateRow(edit.rowId, quantity, price);
    setEdit(null);
  }

  if (!visible) {
    return (
      <div className="h-full flex items-center justify-center text-gray-600">
        No rows yet
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto">
      <table className="w-full border-collapse font-serif text-[14px]">
        <thead className="sticky top-0 bg-[rgb(210,210,210)]">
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
                  "border border-black text-center cursor-pointer",
                  isSelected ? "bg-[#bcdcff]" : "bg-transparent",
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
                        setEdit((prev) =>
                          prev ? { ...prev, quantityText: e.target.value } : prev
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                      }}
                      onBlur={() => {
                        // blur-save like your old JS
                        saveEdit();
                      }}
                      className="w-[80px] border border-black bg-white text-center"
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
                        setEdit((prev) =>
                          prev ? { ...prev, priceText: e.target.value } : prev
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit();
                      }}
                      onBlur={() => {
                        saveEdit();
                      }}
                      className="w-[80px] border border-black bg-white text-center"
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
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="border border-black p-1 text-[clamp(12px,1.2vw,18px)]">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return (
    <td className="border border-black p-1 text-[clamp(12px,1.2vw,18px)]">
      {children}
    </td>
  );
}