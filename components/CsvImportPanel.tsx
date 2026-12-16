"use client";

import { useRef, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { CsvImportResult } from "@/lib/types";

interface CsvImportPanelProps {
  submitting: boolean;
  secondaryButtonClass: string;
  onImportCsv: (kind: "catalog" | "students" | "records", file: File) => Promise<CsvImportResult | null>;
}

const TEMPLATES: Record<"catalog" | "students" | "records", { fileName: string; content: string; label: string }> = {
  catalog: {
    fileName: "ornek-ders-katalog.csv",
    label: "Ders Kataloğu (code,name,ects,credits,curriculumYear)",
    content: "code,name,ects,credits,curriculumYear\n3301156,BİLGİSAYAR MÜHENDİSLİĞİNE GİRİŞ,4,3,2025\n3301351,NESNEYE YÖNELİK PROG. DİLİ,4,3,2025\n",
  },
  students: {
    fileName: "ornek-ogrenciler.csv",
    label: "Mevcut Öğrenciler (studentNumber,firstName,lastName,email,majorDepartment,program,admissionTerm,temporaryPassword)",
    content: "studentNumber,firstName,lastName,email,majorDepartment,program,admissionTerm,temporaryPassword\n240100001,Örnek,Öğrenci,ornek.ogrenci@selcuk.edu.tr,Elektrik-Elektronik Mühendisliği,CAP,2024-2025 Güz,GeciciSifre123!\n",
  },
  records: {
    fileName: "ornek-gecmis-ders-kayitlari.csv",
    label: "Geçmiş Ders/Not Kayıtları (studentNumber,courseCode,academicYear,term,status,grade,attempt,reason)",
    content: "studentNumber,courseCode,academicYear,term,status,grade,attempt,reason\n240100001,3301156,2024-2025,Güz,Geçti,AA,1,İlk kurulum geçmiş aktarımı\n",
  },
};

export function CsvImportPanel({ submitting, secondaryButtonClass, onImportCsv }: CsvImportPanelProps) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"catalog" | "students" | "records">("catalog");
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const downloadTemplate = () => {
    const template = TEMPLATES[kind];
    const blob = new Blob(["\uFEFF" + template.content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = template.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    const res = await onImportCsv(kind, file);
    if (res) {
      setResult(res);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="mt-4 border-t border-slate-200 pt-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-1.5 ${secondaryButtonClass}`}
      >
        <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
        <span>{open ? "Toplu CSV Aktarımını Gizle" : "Toplu Aktarım (CSV — Mevcut Öğrenciler, Katalog ve Geçmiş Notlar)"}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={kind}
              onChange={event => {
                setKind(event.target.value as "catalog" | "students" | "records");
                setResult(null);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#1e293b]"
            >
              <option value="catalog">Ders Kataloğu CSV Aktarımı</option>
              <option value="students">Mevcut Öğrenciler CSV Aktarımı</option>
              <option value="records">Geçmiş Dönem Ders / Not Kayıtları CSV Aktarımı</option>
            </select>

            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1c458b] underline underline-offset-2"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Örnek CSV Şablonu İndir</span>
            </button>
          </div>

          <p className="text-[#475569]">Beklenen sütunlar: <code className="rounded bg-white px-1.5 py-0.5">{TEMPLATES[kind].label}</code></p>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="block flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#1c458b] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
            />
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleUpload()}
              className="cursor-pointer rounded-lg bg-[#1c458b] px-4 py-2 font-semibold text-white hover:bg-[#0d2d5e] disabled:opacity-60"
            >
              CSV İçe Aktar
            </button>
          </div>

          {result && (
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="font-semibold text-[#0d2d5e]">
                Aktarım Özeti: {result.added} eklendi · {result.skipped} mevcut olduğu için atlandı · {result.errors.length} hata
              </p>
              {result.errors.length > 0 && (
                <ul className="mt-1.5 max-h-24 list-disc overflow-y-auto pl-5 text-red-700">
                  {result.errors.map((err, idx) => <li key={idx}>{err}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
