"use client";

import { FormEvent, useState } from "react";
import { BookOpenCheck, History, Layers, PlusCircle } from "lucide-react";
import {
  EEM_BM_PROTOCOL_PRESET,
  PROGRAM_LABELS,
  PROTOCOL_ITEM_TYPE_LABELS,
  PROTOCOL_PROGRESS_LABELS,
  ProtocolProgressResponse,
  ProtocolVersionItem,
  Student,
  getStatusBadgeClass,
} from "@/lib/types";

interface ProtocolSectionProps {
  student: Student;
  progress: ProtocolProgressResponse | null;
  protocols: ProtocolVersionItem[];
  isCoordinator: boolean;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  onAssignProtocol: (protocolId: number) => Promise<void>;
  onCreateProtocol: (payload: {
    program: string;
    majorDepartment: string;
    targetDepartment: string;
    title: string;
    authority: string;
    effectiveAt: string;
    makeActive: boolean;
    items: Array<{
      order: number;
      itemType: string;
      courseCode: string;
      courseName: string;
      ects: number;
      semester: number | null;
      footnoteNo?: number | null;
      footnoteRule?: string | null;
      exemptMajorCourseCode?: string | null;
      exemptTargetCourseCode?: string | null;
    }>;
  }) => Promise<boolean>;
}

export function ProtocolSection({
  student,
  progress,
  protocols,
  isCoordinator,
  submitting,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  onAssignProtocol,
  onCreateProtocol,
}: ProtocolSectionProps) {
  const [showArchive, setShowArchive] = useState(false);
  const [inspectedVersionId, setInspectedVersionId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedProtocolId, setSelectedProtocolId] = useState(
    student.protocolId ? String(student.protocolId) : "",
  );
  const [createForm, setCreateForm] = useState({
    program: student.program,
    majorDepartment: student.majorDepartment ?? "Elektrik-Elektronik Mühendisliği",
    targetDepartment: "Bilgisayar Mühendisliği",
    title: "",
    authority: "",
    effectiveAt: new Date().toISOString().slice(0, 10),
    makeActive: true,
    itemsJson: JSON.stringify(EEM_BM_PROTOCOL_PRESET.items, null, 2),
  });

  const programProtocols = protocols.filter(p => p.program === student.program);
  const inspectedProtocol = programProtocols.find(p => p.id === inspectedVersionId) ?? null;

  const activeProtocol = progress?.protocol;
  const rows = progress?.items ?? [];
  const summary = progress?.summary;
  const footnotes = rows.filter(r => r.footnoteNo && r.footnoteRule);

  const loadOfficialPreset = async () => {
    await onCreateProtocol({
      ...EEM_BM_PROTOCOL_PRESET,
      makeActive: true,
    });
  };

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    let parsedItems;
    try {
      parsedItems = JSON.parse(createForm.itemsJson);
      if (!Array.isArray(parsedItems) || parsedItems.length === 0) return;
    } catch {
      return;
    }
    const ok = await onCreateProtocol({
      program: createForm.program,
      majorDepartment: createForm.majorDepartment,
      targetDepartment: createForm.targetDepartment,
      title: createForm.title,
      authority: createForm.authority,
      effectiveAt: new Date(createForm.effectiveAt).toISOString(),
      makeActive: createForm.makeActive,
      items: parsedItems,
    });
    if (ok) setShowCreateForm(false);
  };

  return (
    <section
      id="protokol-takibi"
      className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0d2d5e]">
              Bölüm Protokolü, Seçmeli Yuvalar ve Dipnot Muafiyetleri
            </h2>
          </div>
          <p className="mt-2 text-sm text-[#334155]">
            <strong className="text-[#0d2d5e]">{student.fullName}</strong> · {student.studentNumber} ·{" "}
            {PROGRAM_LABELS[student.program] ?? student.program} · Kabul: {student.admissionTerm}
          </p>
          {activeProtocol ? (
            <p className="mt-1 text-xs text-[#475569]">
              {activeProtocol.title} · <strong>Sürüm #{activeProtocol.version}</strong> ({activeProtocol.isActive ? "Yürürlükteki Sürüm" : "Arşiv Sürümü"}) · {activeProtocol.authority}
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#64748b]">
              Bu program için henüz protokol sürümü tanımlanmamış.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {programProtocols.length > 0 && (
            <button
              type="button"
              onClick={() => setShowArchive(!showArchive)}
              className={`inline-flex items-center gap-1.5 ${secondaryButtonClass}`}
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showArchive ? "Sürüm Geçmişini Gizle" : `Protokol Sürümleri (${programProtocols.length})`}</span>
            </button>
          )}
          {isCoordinator && (
            <button
              type="button"
              onClick={() => setShowCreateForm(!showCreateForm)}
              className={`inline-flex items-center gap-1.5 ${secondaryButtonClass}`}
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Yeni Protokol Sürümü</span>
            </button>
          )}
        </div>
      </div>

      {isCoordinator && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Öğrenciye protokol sürümü ata"
              value={selectedProtocolId}
              onChange={event => setSelectedProtocolId(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1e293b]"
            >
              <option value="">Otomatik (en güncel aktif sürüm)</option>
              {programProtocols.map(p => (
                <option key={p.id} value={p.id}>
                  v{p.version} · {p.title}{p.title.includes("AKTS") ? "" : ` (${p.totalEcts} AKTS)`}{p.isActive ? " [Aktif]" : " [Eski]"}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={submitting || !selectedProtocolId}
              onClick={() => selectedProtocolId && void onAssignProtocol(Number(selectedProtocolId))}
              className={secondaryButtonClass}
            >
              Öğrenciye Ata
            </button>
          </div>

          {student.program === "CAP" && programProtocols.length === 0 && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void loadOfficialPreset()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#ffc90d] bg-[#ffc90d]/20 px-3 py-1.5 text-xs font-bold text-[#0a1628] transition-colors hover:bg-[#ffc90d]/40 disabled:opacity-60"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resmi EEM → Bilgisayar Müh. Protokolünü (135 AKTS) Sürüm Olarak Yükle</span>
            </button>
          )}
        </div>
      )}

      {showCreateForm && isCoordinator && (
        <form onSubmit={handleCreateSubmit} className="mt-4 grid gap-3 rounded-xl border border-[#1c458b]/25 bg-[#1c458b]/5 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <h3 className="text-sm font-bold text-[#0d2d5e] sm:col-span-2 lg:col-span-3">
            Yeni Protokol Sürümü Oluştur (Önceki Sürümler Arşivde Saklanır)
          </h3>
          <select value={createForm.program} onChange={e => setCreateForm({ ...createForm, program: e.target.value })} className={inputClass}>
            <option value="CAP">ÇAP</option>
            <option value="YDP">YDP</option>
          </select>
          <input required placeholder="Anadal bölümü" value={createForm.majorDepartment} onChange={e => setCreateForm({ ...createForm, majorDepartment: e.target.value })} className={inputClass} />
          <input required placeholder="Hedef (ÇAP/YDP) bölümü" value={createForm.targetDepartment} onChange={e => setCreateForm({ ...createForm, targetDepartment: e.target.value })} className={inputClass} />
          <input required placeholder="Protokol başlığı" value={createForm.title} onChange={e => setCreateForm({ ...createForm, title: e.target.value })} className={inputClass} />
          <input required placeholder="Dayanak / kurul kararı" value={createForm.authority} onChange={e => setCreateForm({ ...createForm, authority: e.target.value })} className={inputClass} />
          <input required type="date" value={createForm.effectiveAt} onChange={e => setCreateForm({ ...createForm, effectiveAt: e.target.value })} className={inputClass} />
          <label className="text-xs font-medium text-[#334155] sm:col-span-2 lg:col-span-3">
            Protokol Dersleri ve Dipnotlar (JSON listesi)
            <textarea
              required
              rows={6}
              value={createForm.itemsJson}
              onChange={e => setCreateForm({ ...createForm, itemsJson: e.target.value })}
              className={`mt-1 font-mono text-xs ${inputClass}`}
            />
          </label>
          <div className="flex items-center justify-between sm:col-span-2 lg:col-span-3">
            <label className="flex items-center gap-2 text-xs font-medium text-[#334155]">
              <input type="checkbox" checked={createForm.makeActive} onChange={e => setCreateForm({ ...createForm, makeActive: e.target.checked })} className="h-4 w-4 accent-[#1c458b]" />
              Yürürlükteki aktif sürüm olarak işaretle
            </label>
            <button disabled={submitting} className={primaryButtonClass}>Protokol Sürümünü Kaydet</button>
          </div>
        </form>
      )}

      {showArchive && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">
            Tüm Protokol Sürümleri ({PROGRAM_LABELS[student.program] ?? student.program})
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {programProtocols.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setInspectedVersionId(inspectedVersionId === p.id ? null : p.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inspectedVersionId === p.id
                    ? "border-[#1c458b] bg-[#1c458b] text-white"
                    : "border-slate-300 bg-white text-[#1e293b] hover:border-[#1c458b]"
                }`}
              >
                Sürüm #{p.version} · {p.title} ({p.totalEcts} AKTS) {p.isActive ? "· Aktif" : "· Eski Sürüm"}
              </button>
            ))}
          </div>

          {inspectedProtocol && (
            <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className="font-bold text-[#0d2d5e]">
                Sürüm #{inspectedProtocol.version}: {inspectedProtocol.title} — {inspectedProtocol.majorDepartment} → {inspectedProtocol.targetDepartment}
              </p>
              <p className="mt-0.5 text-[#475569]">
                Dayanak: {inspectedProtocol.authority} · Yürürlük: {new Date(inspectedProtocol.effectiveAt).toLocaleDateString("tr-TR")} · Toplam {inspectedProtocol.totalEcts} AKTS ({inspectedProtocol.items.length} satır)
              </p>
              <div className="mt-2 max-h-48 overflow-y-auto border-t border-slate-200 pt-2">
                <ul className="space-y-1">
                  {inspectedProtocol.items.map(item => (
                    <li key={item.id} className="flex items-center justify-between gap-2 text-[#334155]">
                      <span>
                        <strong>{item.courseCode ?? "Seçmeli Yuva"}</strong> · {item.courseName}
                        {item.footnoteNo ? ` [Dipnot ${item.footnoteNo}]` : ""}
                      </span>
                      <span className="shrink-0 font-semibold">{item.ects} AKTS</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {summary && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[#1c458b]/20 bg-[#1c458b]/5 px-3.5 py-2.5 text-xs text-[#0d2d5e]">
            <span className="block text-[#475569]">Protokol Toplamı</span>
            <strong className="text-base font-bold">{summary.totalEcts} AKTS</strong>
            <span className="ml-1.5">({summary.totalItems} kalem)</span>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
            <span className="block text-emerald-700">Tamamlanan / Muaf</span>
            <strong className="text-base font-bold">{summary.completedEcts} AKTS</strong>
            <span className="ml-1.5">({summary.completedItems} kalem)</span>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <span className="block text-amber-700">Kalan Protokol Yükü</span>
            <strong className="text-base font-bold">{summary.remainingEcts} AKTS</strong>
            <span className="ml-1.5">({summary.remainingItems} kalem)</span>
          </div>
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#1c458b]/5 font-bold uppercase tracking-wider text-[#0d2d5e]">
              <tr>
                <th className="p-2.5">#</th>
                <th className="p-2.5">Kod / Tür</th>
                <th className="p-2.5">Protokol Dersi / Seçmeli Yuva</th>
                <th className="p-2.5">AKTS</th>
                <th className="p-2.5">Eşleşen Öğrenci Kaydı</th>
                <th className="p-2.5">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {rows.map(row => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="p-2.5 text-[#64748b]">{row.order}</td>
                  <td className="p-2.5">
                    <span className="block font-bold text-[#0d2d5e]">{row.courseCode ?? "—"}</span>
                    <span className="text-[11px] text-[#64748b]">{PROTOCOL_ITEM_TYPE_LABELS[row.itemType] ?? row.itemType}</span>
                  </td>
                  <td className="p-2.5 font-medium text-[#1e293b]">
                    {row.courseName}
                    {row.footnoteNo && (
                      <span className="ml-1.5 inline-block rounded bg-[#ffc90d]/30 px-1.5 py-0.5 text-[10px] font-bold text-[#0a1628]">
                        Dipnot {row.footnoteNo}
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 font-semibold text-[#334155]">{row.ects}</td>
                  <td className="p-2.5 text-[#334155]">
                    {row.matchedRecord ? (
                      <span>
                        <strong>{row.matchedRecord.code}</strong> · {row.matchedRecord.name} ({row.matchedRecord.academicYear} {row.matchedRecord.term}
                        {row.matchedRecord.grade ? `, ${row.matchedRecord.grade}` : ""})
                      </span>
                    ) : (
                      <span className="text-[#64748b]">Henüz eşleşen ders yok</span>
                    )}
                  </td>
                  <td className="p-2.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 font-semibold ${getStatusBadgeClass(row.progressState)}`}>
                      {PROTOCOL_PROGRESS_LABELS[row.progressState] ?? row.progressState}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {footnotes.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">
            <BookOpenCheck className="h-4 w-4 text-[#1c458b]" aria-hidden="true" />
            <span>Protokol Dipnot Muafiyet Kuralları ({footnotes.length})</span>
          </h3>
          <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#334155]">
            {footnotes.map(fn => (
              <li key={fn.id}>
                <strong className="text-[#0d2d5e]">Dipnot {fn.footnoteNo}:</strong> {fn.footnoteRule}
                {fn.exemptMajorCourseCode && fn.exemptTargetCourseCode && (
                  <span className="ml-1.5 text-[#475569]">
                    ({fn.exemptMajorCourseCode} → {fn.exemptTargetCourseCode})
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
