"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "lib/supabaseClient";
import { EURO_RATE } from "lib/constants";
import { normalize } from "lib/normalize";
import type { DocRow, Material } from "types/kemo";

import MaterialForm from "./MaterialForm";
import DocumentHeader from "./DocumentHeader";
import DocumentTable from "./DocumentTable";
import TotalsBar from "./TotalsBar";
import EmptyState from "./EmptyState";
import SelectedRowBar from "./SelectedRowBar";
import Skeleton from "./UI/Skeleton";
import { useToast } from "./UI/ToastProvider";

type DbMaterial = { id: number; name: string; unit: string; image_path: string };
type DbDocRow = {
  id: string;
  created_at: string;
  date_text: string;
  delivery: string | null;
  material_id: number;
  material_name: string;
  unit: string;
  quantity: string | number;
  price: string | number;
  sum: string | number;
};

function toNumber(n: string | number): number {
  const v = typeof n === "string" ? Number(n) : n;
  return Number.isFinite(v) ? v : 0;
}

function imageSrcFromMaterial(m: Material | null): string {
  if (!m) return "";
  if (m.imagePath.startsWith("http") || m.imagePath.startsWith("/")) return m.imagePath;
  return `/assets/${m.imagePath}`;
}

export default function TwoPane() {
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [rowsLoading, setRowsLoading] = useState(true);

  const [error, setError] = useState<string>("");

  const [materials, setMaterials] = useState<Material[]>([]);
  const [rows, setRows] = useState<DocRow[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  // form state
  const [idText, setIdText] = useState("");
  const [materiali, setMateriali] = useState("");
  const [njesia, setNjesia] = useState("");
  const [sasiaText, setSasiaText] = useState("");
  const [cmimiText, setCmimiText] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  const dateNowText = useMemo(() => new Date().toLocaleString("en-GB"), []);

  const shumaValue = useMemo(() => {
    const sasia = Number(sasiaText);
    const cmimi = Number(cmimiText);
    if (!Number.isFinite(sasia) || !Number.isFinite(cmimi)) return "";
    if (!sasia || !cmimi) return "";
    return (sasia * cmimi).toFixed(2);
  }, [sasiaText, cmimiText]);

  const totalMkd = useMemo(() => rows.reduce((acc, r) => acc + r.sum, 0), [rows]);
  const totalEur = useMemo(() => totalMkd / EURO_RATE, [totalMkd]);

  const selectedRow = useMemo(
    () => (selectedRowId ? rows.find((r) => r.id === selectedRowId) ?? null : null),
    [rows, selectedRowId]
  );

  function findMaterial(input: string): Material | null {
    const value = normalize(input);
    if (!value) return null;

    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && value !== "") {
      return materials.find((m) => m.id === asNumber) ?? null;
    }
    return materials.find((m) => normalize(m.name) === value) ?? null;
  }

  function applyMaterial(m: Material) {
    setSelectedMaterial(m);
    setIdText(String(m.id));
    setMateriali(m.name);
    setNjesia(m.unit);
  }

  function onIdCommit() {
    const m = findMaterial(idText);
    if (!m) return;
    applyMaterial(m);
  }

  // Inline validation
  const idError = useMemo(() => {
    if (!idText.trim()) return null;
    if (materials.length === 0) return "No materials loaded.";
    const m = findMaterial(idText);
    return m ? null : "Material not found (try ID or exact name).";
  }, [idText, materials.length]);

  const sasiaError = useMemo(() => {
    if (!sasiaText.trim()) return null;
    const v = Number(sasiaText);
    if (!Number.isFinite(v)) return "Sasia must be a number.";
    if (v < 0) return "Sasia cannot be negative.";
    return null;
  }, [sasiaText]);

  const cmimiError = useMemo(() => {
    if (!cmimiText.trim()) return null;
    const v = Number(cmimiText);
    if (!Number.isFinite(v)) return "Cmimi must be a number.";
    if (v <= 0) return "Cmimi must be > 0.";
    return null;
  }, [cmimiText]);

  const canAdd = useMemo(() => {
    const s = Number(sasiaText);
    const c = Number(cmimiText);
    const m = findMaterial(idText) ?? selectedMaterial;
    return (
      !!m &&
      Number.isFinite(s) &&
      Number.isFinite(c) &&
      s > 0 &&
      c > 0 &&
      !idError &&
      !sasiaError &&
      !cmimiError
    );
  }, [idText, sasiaText, cmimiText, selectedMaterial, idError, sasiaError, cmimiError]);

  async function reloadAll() {
    setError("");
    setLoading(true);
    setMaterialsLoading(true);
    setRowsLoading(true);
    await load();
  }

  async function load() {
    // materials
    const mRes = await supabase.from("materials").select("*").order("id", { ascending: true });
    if (mRes.error) {
      setError(`Failed to load materials: ${mRes.error.message}`);
      setMaterials([]);
      setMaterialsLoading(false);
    } else {
      const mats: Material[] = (mRes.data as DbMaterial[]).map((m) => ({
        id: m.id,
        name: m.name,
        unit: m.unit,
        imagePath: m.image_path,
      }));
      setMaterials(mats);
      setMaterialsLoading(false);
    }

    // rows
    const rRes = await supabase.from("document_rows").select("*").order("created_at", { ascending: true });
    if (rRes.error) {
      setError((prev) => prev || `Failed to load rows: ${rRes.error.message}`);
      setRows([]);
      setRowsLoading(false);
    } else {
      const rs: DocRow[] = (rRes.data as DbDocRow[]).map((r) => ({
        id: r.id,
        createdAt: r.created_at,
        dateText: r.date_text,
        delivery: r.delivery ?? null,
        materialId: r.material_id,
        materialName: r.material_name,
        unit: r.unit,
        quantity: toNumber(r.quantity),
        price: toNumber(r.price),
        sum: toNumber(r.sum),
      }));
      setRows(rs);
      setRowsLoading(false);
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addRow() {
    setError("");

    const m = findMaterial(idText) ?? selectedMaterial;
    const sasia = Number(sasiaText);
    const cmimi = Number(cmimiText);

    if (!m) {
      setError("Zgjidh nje material te sakte (ID ose emri).");
      addToast({ type: "error", title: "Add failed", message: "Material not selected." });
      return;
    }
    if (!Number.isFinite(sasia) || sasia <= 0) {
      setError("Sasia must be > 0.");
      addToast({ type: "error", title: "Add failed", message: "Invalid quantity." });
      return;
    }
    if (!Number.isFinite(cmimi) || cmimi <= 0) {
      setError("Cmimi must be > 0.");
      addToast({ type: "error", title: "Add failed", message: "Invalid price." });
      return;
    }

    const sum = Number((sasia * cmimi).toFixed(2));

    const payload = {
      date_text: new Date().toLocaleString("en-GB"),
      delivery: null as string | null,
      material_id: m.id,
      material_name: m.name,
      unit: m.unit,
      quantity: sasia,
      price: cmimi,
      sum,
    };

    const res = await supabase.from("document_rows").insert(payload).select("*").single();
    if (res.error) {
      setError(`Add failed: ${res.error.message}`);
      addToast({ type: "error", title: "Add failed", message: res.error.message });
      return;
    }

    const r = res.data as DbDocRow;
    const newRow: DocRow = {
      id: r.id,
      createdAt: r.created_at,
      dateText: r.date_text,
      delivery: r.delivery ?? null,
      materialId: r.material_id,
      materialName: r.material_name,
      unit: r.unit,
      quantity: toNumber(r.quantity),
      price: toNumber(r.price),
      sum: toNumber(r.sum),
    };

    setRows((prev) => [...prev, newRow]);

    // reset form
    setSelectedMaterial(null);
    setIdText("");
    setMateriali("");
    setNjesia("");
    setSasiaText("");
    setCmimiText("");

    addToast({ type: "success", title: "Added", message: `${m.name} • ${sum.toFixed(2)} MKD` });
  }

  async function deleteSelected() {
    setError("");
    if (!selectedRowId) {
      setError("Zgjidh nje rresht per ta fshire.");
      addToast({ type: "error", title: "Delete failed", message: "No row selected." });
      return;
    }

    const res = await supabase.from("document_rows").delete().eq("id", selectedRowId);
    if (res.error) {
      setError(`Delete failed: ${res.error.message}`);
      addToast({ type: "error", title: "Delete failed", message: res.error.message });
      return;
    }

    setRows((prev) => prev.filter((r) => r.id !== selectedRowId));
    setSelectedRowId(null);
    addToast({ type: "info", title: "Deleted", message: "Row removed." });
  }

  async function deleteAll() {
    setError("");
    if (rows.length === 0) return;

    const ok = window.confirm("Delete ALL rows? This cannot be undone.");
    if (!ok) return;

    const res = await supabase
      .from("document_rows")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");

    if (res.error) {
      setError(`Delete all failed: ${res.error.message}`);
      addToast({ type: "error", title: "Delete all failed", message: res.error.message });
      return;
    }

    setRows([]);
    setSelectedRowId(null);
    addToast({ type: "info", title: "Cleared", message: "All rows deleted." });
  }

  async function updateRow(rowId: string, quantity: number, price: number) {
    setError("");

    if (quantity < 0) {
      setError("Sasia nuk mund te jete numer negativ!");
      addToast({ type: "error", title: "Update failed", message: "Quantity cannot be negative." });
      return;
    }
    if (price <= 0) {
      setError("Cmimi nuk mund te jete numer negativ ose 0!");
      addToast({ type: "error", title: "Update failed", message: "Price must be > 0." });
      return;
    }

    const sum = Number((quantity * price).toFixed(2));

    const res = await supabase
      .from("document_rows")
      .update({ quantity, price, sum })
      .eq("id", rowId)
      .select("*")
      .single();

    if (res.error) {
      setError(`Update failed: ${res.error.message}`);
      addToast({ type: "error", title: "Update failed", message: res.error.message });
      return;
    }

    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, quantity, price, sum } : r)));
    addToast({ type: "success", title: "Updated", message: `New sum: ${sum.toFixed(2)} MKD` });
  }

  function onPrint() {
    addToast({ type: "info", title: "Print", message: "Opening print dialog…" });
    window.print();
  }

  const previewSrc = imageSrcFromMaterial(selectedMaterial);

  return (
    <div className="w-full max-w-[1400px] flex gap-6 items-stretch justify-center">
      {/* LEFT */}
      <section className="w-[min(760px,calc((100vw-80px)/2))] h-[min(900px,calc(100vh-20px))] rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900 overflow-hidden flex flex-col">
        <div className="px-4 pt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <img src="/assets/logo.png" alt="logo" className="h-10 w-10 rounded-xl object-contain bg-slate-50 dark:bg-slate-950" /> */}
            <div>
              <div className="text-sm font-bold">Kemo Mateç</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Form • Materials • Calculations</div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {materials.length} materials
          </div>
        </div>

        {materialsLoading && (
          <div className="px-4 pb-4">
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
            <Skeleton className="mt-4 h-56" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
            </div>
          </div>
        )}

        {!materialsLoading && materials.length === 0 ? (
          <div className="p-4 flex-1">
            <EmptyState
              icon="🧱"
              title="No materials loaded"
              description="Your materials table is empty or failed to load. Seed materials in Supabase or fix connection."
              actionLabel="Reload"
              onAction={reloadAll}
            />
            {error ? (
              <div className="mt-3 text-xs text-rose-600">{error}</div>
            ) : null}
          </div>
        ) : (
          <MaterialForm
            loading={loading}
            materialsCount={materials.length}
            idText={idText}
            materiali={materiali}
            njesia={njesia}
            sasiaText={sasiaText}
            cmimiText={cmimiText}
            shumaValue={shumaValue}
            idError={idError}
            sasiaError={sasiaError}
            cmimiError={cmimiError}
            formError={error}
            imageSrc={previewSrc}
            onIdTextChange={setIdText}
            onIdCommit={onIdCommit}
            onSasiaChange={setSasiaText}
            onCmimiChange={setCmimiText}
            onAdd={addRow}
            onDeleteSelected={deleteSelected}
            onDeleteAll={deleteAll}
            onPrint={onPrint}
            canAdd={canAdd}
          />
        )}
      </section>

      {/* RIGHT */}
      <section className="print-area w-[min(760px,calc((100vw-80px)/2))] h-[min(900px,calc(100vh-20px))] rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900 overflow-hidden flex flex-col">
        <div className="px-4 pt-4">
          <DocumentHeader/>
        </div>

        <div className="px-4 pt-2">
          <SelectedRowBar
            row={selectedRow}
            onDelete={deleteSelected}
            onClear={() => setSelectedRowId(null)}
          />
        </div>

        <div className="flex-1 min-h-0 px-4 pb-4">
          {rowsLoading ? (
            <div className="h-full space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              icon="🧾"
              title="No rows yet"
              description="Add your first row from the left form. Totals will appear here."
            />
          ) : (
            <>
              <DocumentTable
                rows={rows}
                selectedRowId={selectedRowId}
                onSelectRow={setSelectedRowId}
                onUpdateRow={updateRow}
              />
              <TotalsBar visible={rows.length > 0} totalMkd={totalMkd} totalEur={totalEur} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}