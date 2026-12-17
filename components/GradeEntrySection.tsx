"use client";

import { FormEvent, useMemo, useState } from "react";
import { ClipboardList, Info, RefreshCw } from "lucide-react";
import { CourseRecord, CourseSummary, GradeScale } from "@/lib/types";

interface GradeEntrySectionProps {
  records: CourseRecord[];
  summary: CourseSummary | null;
  scale: GradeScale | null;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  onSave: (entries: GradeDraftPayload[], reason: string) => Promise<boolean>;
}

export interface GradeDraftPayload {
  recordId: number;
  midtermScore: number | null;
  finalScore: number | null;
}

interface Draft {
  midterm: string;
  final: string;
}

/** Bir notun 0-100 aralığında geçerli bir sayı olup olmadığını söyler. */
function parseScore(raw: string): { value: number | null; invalid: boolean } {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return { value: null, invalid: false };
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return { value: null, invalid: true };
  return { value: parsed, invalid: false };
}

/**
 * Vize ve final birlikte girildiğinde harf notunu önizler. Hesabın kaynağı backend'dir;
 * buradaki önizleme aynı ölçeği (grade-scale ucundan gelen tabloyu) kullanır.
 */
function previewGrade(scale: GradeScale | null, midterm: number | null, final: number | null) {
  if (!scale || midterm === null || final === null) return null;
  const score = Math.round((midterm * scale.midtermWeight + final * scale.finalWeight) * 100) / 100;
  const rounded = Math.min(100, Math.max(0, Math.round(score)));
  const band = scale.bands.find(item => rounded >= item.minScore && rounded <= item.maxScore);
  if (!band) return null;
  return { score, letter: band.letter, points: band.points, description: band.description };
}

export function GradeEntrySection({
  records,
  summary,
  scale,
  submitting,
  inputClass,
  primaryButtonClass,
  onSave,
}: GradeEntrySectionProps) {
  const [termChoice, setTermChoice] = useState<string | null>(null);
  // Taslaklar hangi döneme aitse onunla birlikte tutulur; dönem değişince kendiliğinden sıfırlanır.
  const [draftState, setDraftState] = useState<{ term: string; values: Record<number, Draft> }>({ term: "", values: {} });
  const [reason, setReason] = useState("");
  const [showScale, setShowScale] = useState(false);

  // Muaf ve çıkarılmış dersler sınav notu taşımaz; iptal/ret edilenler de girişe kapalıdır.
  const gradableRecords = useMemo(
    () => records.filter(record =>
      record.status !== "Muaf"
      && record.status !== "Çıkarıldı"
      && record.reviewStatus !== "Reddedildi"
      && record.reviewStatus !== "İptal"),
    [records],
  );

  const terms = useMemo(() => {
    const unique = new Set(gradableRecords.map(record => `${record.academicYear} ${record.term}`));
    return [...unique].sort((a, b) => b.localeCompare(a, "tr-TR"));
  }, [gradableRecords]);

  // Seçili dönem listede yoksa en yeni döneme düşülür; ayrı bir state senkronizasyonu gerekmez.
  const selectedTerm = termChoice !== null && terms.includes(termChoice) ? termChoice : (terms[0] ?? "");

  const termRecords = useMemo(
    () => gradableRecords.filter(record => `${record.academicYear} ${record.term}` === selectedTerm),
    [gradableRecords, selectedTerm],
  );

  // Kullanıcının o dönemde değiştirdiği alanlar; dokunulmayanlar kayıtlı nottan okunur.
  const overrides = draftState.term === selectedTerm ? draftState.values : {};

  const updateDraft = (recordId: number, patch: Partial<Draft>, saved: Draft) => {
    setDraftState(current => {
      const base = current.term === selectedTerm ? current.values : {};
      return {
        term: selectedTerm,
        values: { ...base, [recordId]: { ...(base[recordId] ?? saved), ...patch } },
      };
    });
  };

  const rows = termRecords.map(record => {
    const saved: Draft = {
      midterm: record.midtermScore === null ? "" : String(record.midtermScore),
      final: record.finalScore === null ? "" : String(record.finalScore),
    };
    const draft = overrides[record.id] ?? saved;
    const midterm = parseScore(draft.midterm);
    const final = parseScore(draft.final);
    const preview = previewGrade(scale, midterm.value, final.value);
    const changed =
      midterm.value !== record.midtermScore || final.value !== record.finalScore;
    return { record, draft, saved, midterm, final, preview, changed };
  });

  const invalidCount = rows.filter(row => row.midterm.invalid || row.final.invalid).length;
  const changedRows = rows.filter(row => row.changed && !row.midterm.invalid && !row.final.invalid);
  const ongoingCount = rows.filter(row => row.preview === null && (row.midterm.value !== null || row.final.value !== null)).length;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (changedRows.length === 0 || invalidCount > 0) return;
    const saved = await onSave(
      changedRows.map(row => ({
        recordId: row.record.id,
        midtermScore: row.midterm.value,
        finalScore: row.final.value,
      })),
      reason,
    );
    if (saved) {
      setReason("");
      setDraftState({ term: "", values: {} });
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0d2d5e]">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Dönem Not Girişi (Vize / Final)
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-[#64748b]">
            Vize ve final birlikte girildiğinde harf notu Selçuk Üniversitesi mutlak değerlendirme
            tablosuna göre otomatik oluşur. Yalnızca vize girilen ders &quot;devam ediyor&quot; sayılır,
            harf notu hesaplanmaz.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowScale(value => !value)}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          {showScale ? "Not tablosunu gizle" : "Not tablosunu göster"}
        </button>
      </div>

      {showScale && scale && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-xs">
            <caption className="bg-[#1c458b]/5 px-3 py-2 text-left text-xs font-semibold text-[#0d2d5e]">
              Başarı notu = vize × {scale.midtermWeight.toLocaleString("tr-TR")} + final × {scale.finalWeight.toLocaleString("tr-TR")}
              {" "}(en yakın tam sayıya yuvarlanır)
            </caption>
            <thead className="border-y border-slate-200 bg-slate-50 font-bold uppercase tracking-wider text-[#0d2d5e]">
              <tr>
                <th className="p-2.5">Başarı notu aralığı</th>
                <th className="p-2.5">Harf</th>
                <th className="p-2.5">4&apos;lük karşılığı</th>
                <th className="p-2.5">Açıklama</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-[#334155]">
              {scale.bands.map(band => (
                <tr key={band.letter}>
                  <td className="p-2.5">{band.minScore}-{band.maxScore}</td>
                  <td className="p-2.5 font-bold text-[#0d2d5e]">{band.letter}</td>
                  <td className="p-2.5">{band.points?.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) ?? "—"}</td>
                  <td className="p-2.5">{band.description}</td>
                </tr>
              ))}
              {scale.manualMarks.map(mark => (
                <tr key={mark.letter} className="bg-slate-50/60">
                  <td className="p-2.5 italic text-[#64748b]">elle verilir</td>
                  <td className="p-2.5 font-bold text-[#0d2d5e]">{mark.letter}</td>
                  <td className="p-2.5">{mark.points?.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) ?? "—"}</td>
                  <td className="p-2.5">{mark.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {terms.length === 0 ? (
        <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-[#64748b]">
          Bu öğrenci için not girilebilecek ders kaydı yok. Önce yukarıdaki bölümden ders ekleyin.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-medium text-[#334155]">
              Dönem
              <select value={selectedTerm} onChange={event => setTermChoice(event.target.value)} className={`mt-1 ${inputClass}`}>
                {terms.map(term => <option key={term} value={term}>{term}</option>)}
              </select>
            </label>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-[#334155]">
              <span className="block text-[#64748b]">Bu dönemde</span>
              <strong>{termRecords.length} ders</strong>
              {ongoingCount > 0 && <span className="text-amber-700"> · {ongoingCount} devam ediyor</span>}
            </div>
            {summary?.programScore !== null && summary !== null && (
              <div className={`rounded-lg border px-3.5 py-2 text-xs ${summary.meetsDoubleMajorGraduationScore ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                <span className="block opacity-80">Program ortalaması</span>
                <strong>
                  {summary.programScore?.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} / 100
                  {summary.programGpa !== null && ` · ${summary.programGpa.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} / 4,00`}
                </strong>
                <span className="mt-0.5 block">
                  ÇAP mezuniyet alt sınırı {summary.graduationScoreThreshold.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#1c458b]/5 text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">
                <tr>
                  <th className="p-3">Ders</th>
                  <th className="w-28 p-3">Vize</th>
                  <th className="w-28 p-3">Final</th>
                  <th className="p-3">Başarı notu</th>
                  <th className="p-3">Harf notu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {rows.map(({ record, draft, saved, midterm, final, preview, changed }) => (
                  <tr key={record.id} className={changed ? "bg-[#1c458b]/5" : undefined}>
                    <td className="p-3">
                      <span className="font-medium text-[#1e293b]">{record.code} · {record.name}</span>
                      <span className="mt-0.5 block text-xs font-normal text-[#64748b]">
                        {record.ects} AKTS · {record.attempt}. deneme
                        {record.gradeEntryMode === "HarfNotu" && " · harf notu transkriptten girilmiş"}
                      </span>
                    </td>
                    <td className="p-3">
                      <input
                        type="number" min="0" max="100" step="0.01" inputMode="decimal"
                        aria-label={`${record.code} vize notu`}
                        value={draft.midterm}
                        onChange={event => updateDraft(record.id, { midterm: event.target.value }, saved)}
                        className={`${inputClass} ${midterm.invalid ? "border-red-400" : ""}`}
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number" min="0" max="100" step="0.01" inputMode="decimal"
                        aria-label={`${record.code} final notu`}
                        value={draft.final}
                        onChange={event => updateDraft(record.id, { final: event.target.value }, saved)}
                        className={`${inputClass} ${final.invalid ? "border-red-400" : ""}`}
                      />
                    </td>
                    <td className="p-3 text-[#334155]">
                      {preview ? preview.score.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) : "—"}
                    </td>
                    <td className="p-3">
                      {preview ? (
                        <span className="inline-block rounded-full border border-[#1c458b]/25 bg-[#1c458b]/5 px-2.5 py-0.5 text-xs font-bold text-[#0d2d5e]">
                          {preview.letter}
                          <span className="ml-1 font-normal text-[#475569]">{preview.description}</span>
                        </span>
                      ) : midterm.value !== null || final.value !== null ? (
                        <span className="text-xs text-amber-700">Devam ediyor — iki not da girilince hesaplanır</span>
                      ) : (
                        <span className="text-xs text-[#94a3b8]">Not girilmedi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="min-w-64 flex-1 text-sm font-medium text-[#334155]">
              Gerekçe / kaynak (isteğe bağlı)
              <input
                maxLength={1000}
                placeholder="Ör. 2025-2026 Güz sınav sonuç listesi"
                value={reason}
                onChange={event => setReason(event.target.value)}
                className={`mt-1 ${inputClass}`}
              />
            </label>
            <button
              disabled={submitting || changedRows.length === 0 || invalidCount > 0}
              className={primaryButtonClass}
            >
              <RefreshCw className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
              {changedRows.length > 0 ? `${changedRows.length} dersin notunu kaydet` : "Değişiklik yok"}
            </button>
          </div>

          {invalidCount > 0 && (
            <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {invalidCount} alanda geçersiz değer var. Notlar 0 ile 100 arasında olmalıdır.
            </p>
          )}
        </form>
      )}
    </section>
  );
}
