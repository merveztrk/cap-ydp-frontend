"use client";

import { FormEvent, useState } from "react";
import { GraduationCap, X } from "lucide-react";

interface GpaEntryModalProps {
  open: boolean;
  studentName: string;
  initialGpa: string;
  gpaSource: string | null;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  onClose: () => void;
  onSubmit: (majorGpa: number | null) => Promise<boolean>;
}

export function GpaEntryModal({
  open,
  studentName,
  initialGpa,
  gpaSource,
  submitting,
  inputClass,
  primaryButtonClass,
  onClose,
  onSubmit,
}: GpaEntryModalProps) {
  const [majorGpa, setMajorGpa] = useState(initialGpa);
  const [localError, setLocalError] = useState("");

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = majorGpa.trim();
    if (trimmed === "") {
      setLocalError("Anadal GANO değerinizi girin.");
      return;
    }
    const parsed = Number(trimmed.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 4) {
      setLocalError("Anadal GANO 0 ile 4 arasında olmalıdır.");
      return;
    }
    setLocalError("");
    const ok = await onSubmit(Number(parsed.toFixed(2)));
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1628]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gpa-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#ffc90d] bg-[#0a193c] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#ffc90d]" aria-hidden="true" />
            <h2 id="gpa-modal-title" className="text-sm font-bold">
              Anadal GANO Bilgim
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="cursor-pointer rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-[#334155]">
            <p className="font-bold text-[#0d2d5e]">{studentName}</p>
            <p className="mt-0.5 text-[#64748b]">
              {gpaSource ? `Mevcut kayıt kaynağı: ${gpaSource}` : "Henüz GANO bilgisi kaydedilmemiş."}
            </p>
          </div>

          <label className="block text-sm font-medium text-[#334155]">
            Anadal GANO (0,00 - 4,00) <span className="text-red-600">*</span>
            <input
              type="number"
              min="0"
              max="4"
              step="0.01"
              required
              placeholder="Örn. 3.15"
              value={majorGpa}
              onChange={event => setMajorGpa(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
            <span className="mt-1 block text-[11px] text-[#64748b]">
              Anadal transkriptinizdeki güncel genel not ortalamanızı girin. Bu değer yönerge kontrollerinde
              kullanılır; koordinatör transkriptinizle doğrulayarak güncelleyebilir.
            </span>
          </label>

          {localError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700" role="alert">
              {localError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button disabled={submitting} className={primaryButtonClass}>
              {submitting ? "Kaydediliyor…" : "GANO Bilgimi Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
