"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "lib/supabaseClient";
import { EURO_RATE } from "lib/constants";
import { normalize } from "lib/normalize";
import type { DocRow, Material } from "types/kemo";
import MaterialForm from "@/components/MaterialForm";
import DocumentHeader from "@/components/DocumentHeader";
import DocumentTable from "@/components/DocumentTable";
import TotalsBar from "@/components/TotalsBar";

type DbMaterial = {
  id: number;
  name: string;
  unit: string;
  image_path: string;
};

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
  // if already absolute or remote, keep; otherwise assume public/assets/
  if (m.imagePath.startsWith("http") || m.imagePath.startsWith("/")) return m.imagePath;
  return `/assets/${m.imagePath}`;
}

export default function TwoPane() {
  const [loading, setLoading] = useState(true);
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

  const totalMkd = useMemo(() => {
    return rows.reduce((acc, r) => acc + r.sum, 0);
  }, [rows]);

  const totalEur = useMemo(() => {
    return totalMkd / EURO_RATE;
  }, [totalMkd]);

  // Load initial data from Supabase
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      const mRes = await supabase.from("materials").select("*").order("id", { ascending: true });
      if (mRes.error) {
        if (!cancelled) {
          setError(`Failed to load materials: ${mRes.error.message}`);
          setLoading(false);
        }
        return;
      }

      const mats: Material[] = (mRes.data as DbMaterial[]).map((m) => ({
        id: m.id,
        name: m.name,
        unit: m.unit,
        imagePath: m.image_path,
      }));

      const rRes = await supabase
        .from("document_rows")
        .select("*")
        .order("created_at", { ascending: true });

      if (rRes.error) {
        if (!cancelled) {
          setError(`Failed to load rows: ${rRes.error.message}`);
          setMaterials(mats);
          setLoading(false);
        }
        return;
      }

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

      if (!cancelled) {
        setMaterials(mats);
        setRows(rs);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function findMaterial(input: string): Material | null {
    const value = normalize(input);

    if (!value) return null;

    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && value !== "") {
      const found = materials.find((m) => m.id === asNumber);
      return found ?? null;
    }

    const found = materials.find((m) => normalize(m.name) === value);
    return found ?? null;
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

  async function addRow() {
    setError("");

    const sasia = Number(sasiaText);
    const cmimi = Number(cmimiText);

    if (sasia < 0) {
      setError("Sasia nuk mund te jete numer negativ!");
      return;
    }
    if (cmimi <= 0) {
      setError("Cmimi nuk mund te jete numer negativ ose 0!");
      return;
    }

    const m = findMaterial(idText) ?? selectedMaterial;

    if (!m) {
      setError("Zgjidh nje material te sakte (ID ose emri).");
      return;
    }

    if (!Number.isFinite(sasia) || !Number.isFinite(cmimi) || !sasia || !cmimi) {
      setError("Ploteso te gjitha fushat (Sasia dhe Cmimi).");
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
  }

  async function deleteSelected() {
    setError("");
    if (!selectedRowId) {
      setError("Zgjidh nje rresht per ta fshire.");
      return;
    }

    const res = await supabase.from("document_rows").delete().eq("id", selectedRowId);
    if (res.error) {
      setError(`Delete failed: ${res.error.message}`);
      return;
    }

    setRows((prev) => prev.filter((r) => r.id !== selectedRowId));
    setSelectedRowId(null);
  }

  async function deleteAll() {
    setError("");
    if (rows.length === 0) return;

    // Danger: deletes everything in table. If you later add auth, scope by user_id.
    const res = await supabase.from("document_rows").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    if (res.error) {
      setError(`Delete all failed: ${res.error.message}`);
      return;
    }

    setRows([]);
    setSelectedRowId(null);
  }

  async function updateRow(rowId: string, quantity: number, price: number) {
    setError("");

    if (quantity < 0) {
      setError("Sasia nuk mund te jete numer negativ!");
      return;
    }
    if (price <= 0) {
      setError("Cmimi nuk mund te jete numer negativ ose 0!");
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
      return;
    }

    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, quantity, price, sum } : r))
    );
  }

  function onPrint() {
    window.print();
  }

  const rightImageSrc = imageSrcFromMaterial(selectedMaterial);

  return (
    <div className="w-full max-w-[1400px] flex gap-8 items-stretch justify-center">
      {/* LEFT */}
      <section className="w-[min(800px,calc((100vw-80px)/2))] h-[min(900px,calc(100vh-20px))] border border-black bg-[rgb(215,212,212)] flex flex-col">
        <div className="h-[18%] flex items-center justify-center shrink-0">
          <img src="/assets/logo.png" alt="logo" className="mt-1 w-[min(170px,22vw)] h-[130px] max-h-[150px] object-contain" />
        </div>

        <MaterialForm
          loading={loading}
          error={error}
          materialsCount={materials.length}
          idText={idText}
          materiali={materiali}
          njesia={njesia}
          sasiaText={sasiaText}
          cmimiText={cmimiText}
          shumaValue={shumaValue}
          imageSrc={rightImageSrc}
          onIdTextChange={setIdText}
          onIdCommit={onIdCommit}
          onSasiaChange={setSasiaText}
          onCmimiChange={setCmimiText}
          onAdd={addRow}
          onDeleteSelected={deleteSelected}
          onDeleteAll={deleteAll}
          onPrint={onPrint}
        />
      </section>

      {/* RIGHT */}
      <section className="print-area w-[min(800px,calc((100vw-80px)/2))] h-[min(900px,calc(100vh-20px))] border border-black bg-[rgb(215,212,212)] flex flex-col overflow-hidden">
        <DocumentHeader dateText={dateNowText} />

        <div className="px-3 pt-2 shrink-0">
          <div className="w-[265px] h-[1px] bg-black scale-y-50" />
        </div>

        <div className="flex-1 min-h-0 px-2 pt-3">
          <DocumentTable
            rows={rows}
            selectedRowId={selectedRowId}
            onSelectRow={setSelectedRowId}
            onUpdateRow={updateRow}
          />
        </div>

        <TotalsBar
          visible={rows.length > 0}
          totalMkd={totalMkd}
          totalEur={totalEur}
        />
      </section>
    </div>
  );
}