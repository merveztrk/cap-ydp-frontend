"use client";

import { FormEvent, useRef, useState } from "react";
import { BookMarked, ChevronDown, ChevronUp, Download, ExternalLink, History, Plus, Trash2, Upload } from "lucide-react";
import {
  METRIC_LABELS,
  PROGRAM_LABELS,
  RuleVersionItem,
} from "@/lib/types";

interface RuleRowInput {
  metric: string;
  operator: string;
  threshold: string;
  warning: string;
}

interface DirectiveVersionsPanelProps {
  program: string;
  versions: RuleVersionItem[];
  isCoordinator: boolean;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  onCreateVersion: (payload: {
    program: string;
    authority: string;
    effectiveAt: string;
    rules: Array<{ metric: string; operator: string; threshold: number; warning: string }>;
  }) => Promise<boolean>;
  onUploadPdf: (versionId: number, file: File) => Promise<void>;
  onDownloadPdf: (versionId: number, fileName: string) => Promise<void>;
}

interface StoredRule {
  Metric?: string;
  metric?: string;
  Operator?: string;
  operator?: string;
  Threshold?: number;
  threshold?: number;
  Warning?: string;
  warning?: string;
}

function parseRules(json: string): StoredRule[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as StoredRule[]) : [];
  } catch {
    return [];
  }
}

export function DirectiveVersionsPanel({
  program,
  versions,
  isCoordinator,
  submitting,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  onCreateVersion,
  onUploadPdf,
  onDownloadPdf,
}: DirectiveVersionsPanelProps) {
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const [expandedVersionId, setExpandedVersionId] = useState<number | null>(null);
  const [uploadTargetVersionId, setUploadTargetVersionId] = useState<number | null>(null);
  const [showAllVersions, setShowAllVersions] = useState(false);
  const [ruleProgram, setRuleProgram] = useState(program || "CAP");
  const [authority, setAuthority] = useState("");
  const [effectiveAt, setEffectiveAt] = useState("");
  const [rows, setRows] = useState<RuleRowInput[]>([
    { metric: "AnadalGano", operator: "Minimum", threshold: "", warning: "" },
  ]);

  const sortedVersions = [...versions].sort((a, b) => {
    const dateDiff = new Date(b.effectiveAt).getTime() - new Date(a.effectiveAt).getTime();
    return dateDiff !== 0 ? dateDiff : b.version - a.version;
  });

  const activeVersions = (["CAP", "YDP"] as const)
    .map(prog =>
      sortedVersions.find(v => v.program === prog && new Date(v.effectiveAt) <= new Date()),
    )
    .filter((v): v is RuleVersionItem => Boolean(v));
  const visibleVersions = showAllVersions
    ? sortedVersions
    : activeVersions.length > 0
      ? activeVersions
      : sortedVersions.slice(0, 2);
  const pdfVersions = sortedVersions.filter(v => v.hasPdf);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onCreateVersion({
      program: ruleProgram,
      authority,
      effectiveAt: new Date(effectiveAt).toISOString(),
      rules: rows.map(r => ({
        metric: r.metric,
        operator: r.operator,
        threshold: Number(r.threshold),
        warning: r.warning,
      })),
    });
    if (ok) {
      setAuthority("");
      setEffectiveAt("");
      setRows([{ metric: "AnadalGano", operator: "Minimum", threshold: "", warning: "" }]);
    }
  };

  return (
    <div className="mt-5 space-y-4">
      {/* Yürürlükteki ve Eski Yönerge Sürümlerine Hızlı Erişim */}
      <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0d2d5e]">
            <BookMarked className="h-4 w-4 text-[#1c458b]" aria-hidden="true" />
            <span>Yürürlükteki ve Eski Yönerge Sürümleri ({sortedVersions.length})</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://selcuk.edu.tr/birim/icerik/0/mevzuat-75136"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] shadow-xs transition-colors hover:border-[#1c458b] hover:text-[#1c458b]"
            >
              <span>Selçuk Üni. Mevzuat ve Yönergeler</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {sortedVersions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllVersions(!showAllVersions)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1c458b]/30 bg-[#1c458b]/5 px-3 py-1.5 text-xs font-semibold text-[#0d2d5e] shadow-xs transition-colors hover:bg-[#1c458b] hover:text-white"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showAllVersions ? "Sürüm listesini daralt" : "Eski sürümleri hızlıca incele"}</span>
              </button>
            )}
          </div>
        </div>

        {sortedVersions.length === 0 ? (
          <p className="mt-2 text-xs text-[#64748b]">
            {isCoordinator
              ? "Henüz yönerge sürümü tanımlanmamış. Aşağıdaki alandan güncel yönerge kurallarını kaydedebilirsiniz."
              : "Henüz bu program için yönerge sürümü tanımlanmamış."}
          </p>
        ) : (
          <>
            {isCoordinator && (
              <input
                ref={pdfInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={event => {
                  const f = event.target.files?.[0];
                  if (f && uploadTargetVersionId !== null) {
                    void onUploadPdf(uploadTargetVersionId, f);
                    event.target.value = "";
                  }
                }}
              />
            )}

            {pdfVersions.length > 0 && (
              <div className="mt-3 rounded-xl border border-[#1c458b]/20 bg-white p-3.5 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1c458b]">
                  Resmi Yönerge PDF Belgeleri
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {pdfVersions.map(v => {
                    const progLabel = PROGRAM_LABELS[v.program] ?? v.program;
                    const dateLabel = new Date(v.effectiveAt).toLocaleDateString("tr-TR");
                    const isActive = activeVersions.some(a => a.id === v.id);
                    return (
                      <button
                        key={`pdf-${v.id}`}
                        type="button"
                        onClick={() => void onDownloadPdf(v.id, v.pdfFileName ?? `yonerge-${v.program}-v${v.version}.pdf`)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1c458b] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0d2d5e]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {progLabel} · Sürüm #{v.version} ({dateLabel}){isActive ? " · Yürürlükte" : ""} PDF İndir
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-3 space-y-2.5">
              {visibleVersions.map(v => {
                const isCurrentActive = activeVersions.some(a => a.id === v.id);
                const isExpanded = expandedVersionId === v.id;
                const parsedRules = parseRules(v.rules);
                return (
                  <div
                    key={v.id}
                    className={`rounded-xl border bg-white transition-shadow ${
                      isExpanded ? "border-[#1c458b]/40 shadow-sm" : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#0d2d5e] px-2 py-0.5 text-[11px] font-bold text-white">
                            {PROGRAM_LABELS[v.program] ?? v.program} · Sürüm #{v.version}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              isCurrentActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {isCurrentActive ? "Yürürlükteki Sürüm" : "Eski / Arşiv Sürümü"}
                          </span>
                          <span className="text-xs font-medium text-[#64748b]">
                            Yürürlük: {new Date(v.effectiveAt).toLocaleDateString("tr-TR")}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#334155]">{v.authority}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isCoordinator && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => {
                              setUploadTargetVersionId(v.id);
                              pdfInputRef.current?.click();
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#1c458b] hover:bg-white hover:text-[#1c458b]"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{v.hasPdf ? "PDF Değiştir" : "PDF Ekle"}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedVersionId(isExpanded ? null : v.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                            isExpanded
                              ? "border-[#1c458b] bg-[#1c458b] text-white"
                              : "border-[#ffc90d] bg-[#ffc90d]/25 text-[#0a1628] hover:bg-[#ffc90d]/45"
                          }`}
                        >
                          <span>{isExpanded ? "Kuralları Gizle" : `Kuralları İncele (${parsedRules.length})`}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-[#f8fafc] p-3.5">
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {parsedRules.map((r, i) => {
                            const metric = r.Metric ?? r.metric ?? "";
                            const op = r.Operator ?? r.operator ?? "Minimum";
                            const threshold = r.Threshold ?? r.threshold ?? 0;
                            const warning = r.Warning ?? r.warning ?? "";
                            return (
                              <div
                                key={i}
                                className="rounded-lg border border-slate-200 border-l-4 border-l-[#1c458b] bg-white p-3 text-xs shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <strong className="text-[#0d2d5e]">{METRIC_LABELS[metric] ?? metric}</strong>
                                  <span className="shrink-0 rounded-full bg-[#1c458b]/10 px-2 py-0.5 text-[11px] font-bold text-[#1c458b]">
                                    {op === "Minimum" ? "En az ≥" : "En fazla ≤"} {threshold}
                                  </span>
                                </div>
                                {warning && (
                                  <p className="mt-1.5 leading-relaxed text-[#475569]">{warning}</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {isCoordinator && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <h3 className="text-sm font-bold text-[#0d2d5e]">Yeni Yönerge Sürümü Tanımla</h3>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <select value={ruleProgram} onChange={e => setRuleProgram(e.target.value)} className={inputClass}>
              <option value="CAP">ÇAP</option>
              <option value="YDP">YDP</option>
            </select>
            <input required placeholder="Yönerge dayanağı / Senato karar no" value={authority} onChange={e => setAuthority(e.target.value)} className={`sm:col-span-2 ${inputClass}`} />
            <input required type="date" value={effectiveAt} onChange={e => setEffectiveAt(e.target.value)} className={inputClass} />
          </div>

          <div className="space-y-2">
            {rows.map((row, index) => (
              <div key={index} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-12">
                <select
                  value={row.metric}
                  onChange={e => {
                    const next = [...rows];
                    next[index] = { ...row, metric: e.target.value };
                    setRows(next);
                  }}
                  className={`sm:col-span-4 ${inputClass}`}
                >
                  {Object.entries(METRIC_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
                <select
                  value={row.operator}
                  onChange={e => {
                    const next = [...rows];
                    next[index] = { ...row, operator: e.target.value };
                    setRows(next);
                  }}
                  className={`sm:col-span-2 ${inputClass}`}
                >
                  <option value="Minimum">En az (≥)</option>
                  <option value="Maksimum">En fazla (≤)</option>
                </select>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Eşik"
                  value={row.threshold}
                  onChange={e => {
                    const next = [...rows];
                    next[index] = { ...row, threshold: e.target.value };
                    setRows(next);
                  }}
                  className={`sm:col-span-2 ${inputClass}`}
                />
                <input
                  required
                  placeholder="Uyarı metni"
                  value={row.warning}
                  onChange={e => {
                    const next = [...rows];
                    next[index] = { ...row, warning: e.target.value };
                    setRows(next);
                  }}
                  className={`sm:col-span-3 ${inputClass}`}
                />
                <button
                  type="button"
                  disabled={rows.length === 1}
                  onClick={() => setRows(rows.filter((_, idx) => idx !== index))}
                  aria-label="Kural satırını kaldır"
                  className="flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 disabled:opacity-40 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setRows([...rows, { metric: "TamamlananAkts", operator: "Minimum", threshold: "", warning: "" }])}
              className={`inline-flex items-center gap-1 ${secondaryButtonClass}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kural Satırı Ekle</span>
            </button>
            <button disabled={submitting} className={primaryButtonClass}>Yönerge Sürümünü Kaydet</button>
          </div>
        </form>
      )}
    </div>
  );
}
