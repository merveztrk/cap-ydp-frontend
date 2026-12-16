"use client";

import { FormEvent, useState } from "react";
import { Pencil, Search, Sparkles } from "lucide-react";
import { CatalogCourse } from "@/lib/types";

interface CatalogManagerProps {
  catalog: CatalogCourse[];
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  onUpdateCourse: (
    courseId: number,
    payload: {
      code: string;
      name: string;
      ects: number;
      credits: number | null;
      curriculumYear: number | null;
      reason: string;
    },
  ) => Promise<boolean>;
  onDeactivateCourse: (courseId: number, reason: string) => Promise<void>;
  onSeedBmCatalog?: () => Promise<void>;
}

export function CatalogManager({
  catalog,
  submitting,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  onUpdateCourse,
  onDeactivateCourse,
  onSeedBmCatalog,
}: CatalogManagerProps) {
  const [query, setQuery] = useState("");
  const [showList, setShowList] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    code: "",
    name: "",
    ects: "5",
    credits: "",
    curriculumYear: "",
    reason: "",
  });

  const filtered = catalog.filter(course => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return course.code.toLowerCase().includes(q) || course.name.toLowerCase().includes(q);
  });

  const startEdit = (course: CatalogCourse) => {
    setEditingId(course.id);
    setEditForm({
      code: course.code,
      name: course.name,
      ects: String(course.ects),
      credits: course.credits !== null ? String(course.credits) : "",
      curriculumYear: course.curriculumYear ? String(course.curriculumYear) : "",
      reason: "",
    });
  };

  const submitEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingId === null) return;
    const ok = await onUpdateCourse(editingId, {
      code: editForm.code,
      name: editForm.name,
      ects: Number(editForm.ects),
      credits: editForm.credits ? Number(editForm.credits) : null,
      curriculumYear: editForm.curriculumYear ? Number(editForm.curriculumYear) : null,
      reason: editForm.reason,
    });
    if (ok) {
      setEditingId(null);
    }
  };

  return (
    <div className="mt-4 border-t border-slate-200 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowList(!showList)}
            className={secondaryButtonClass}
          >
            {showList ? `Ders kataloğunu gizle (${catalog.length})` : `Mevcut ders kataloğunu düzenle / yönet (${catalog.length})`}
          </button>
          {onSeedBmCatalog && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void onSeedBmCatalog()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#ffc90d] bg-[#ffc90d]/20 px-3 py-2 text-xs font-bold text-[#0a1628] transition-colors hover:bg-[#ffc90d]/40 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bilgisayar Müh. Örnek Derslerini Toplu Ekle</span>
            </button>
          )}
        </div>
        {showList && (
          <div className="relative min-w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Katalogda kod veya ad ara…"
              value={query}
              onChange={event => setQuery(event.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>
        )}
      </div>

      {showList && (
        <div className="mt-3 space-y-3">
          {editingId !== null && (
            <form onSubmit={submitEdit} className="grid gap-3 rounded-xl border border-[#1c458b]/25 bg-[#1c458b]/5 p-4 sm:grid-cols-2 lg:grid-cols-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0d2d5e] sm:col-span-2 lg:col-span-6">
                Katalog Dersini Güncelle (#{editingId})
              </p>
              <input required maxLength={20} placeholder="Ders kodu" value={editForm.code} onChange={event => setEditForm({ ...editForm, code: event.target.value })} className={inputClass} />
              <input required maxLength={100} placeholder="Ders adı" value={editForm.name} onChange={event => setEditForm({ ...editForm, name: event.target.value })} className={`lg:col-span-2 ${inputClass}`} />
              <input required type="number" min="1" max="60" placeholder="AKTS" value={editForm.ects} onChange={event => setEditForm({ ...editForm, ects: event.target.value })} className={inputClass} />
              <input type="number" min="0" max="30" placeholder="Kredi" value={editForm.credits} onChange={event => setEditForm({ ...editForm, credits: event.target.value })} className={inputClass} />
              <input type="number" min="1900" max="2200" placeholder="Müfredat yılı" value={editForm.curriculumYear} onChange={event => setEditForm({ ...editForm, curriculumYear: event.target.value })} className={inputClass} />
              <input required maxLength={1000} placeholder="Güncelleme gerekçesi" value={editForm.reason} onChange={event => setEditForm({ ...editForm, reason: event.target.value })} className={`sm:col-span-2 lg:col-span-4 ${inputClass}`} />
              <div className="flex gap-2 sm:col-span-2 lg:col-span-2">
                <button disabled={submitting} className={`flex-1 ${primaryButtonClass}`}>Kaydet</button>
                <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#334155]">İptal</button>
              </div>
            </form>
          )}

          <div className="max-h-72 overflow-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="sticky top-0 border-b border-slate-200 bg-[#f1f5f9] font-bold uppercase text-[#0d2d5e]">
                <tr>
                  <th className="p-2.5">Kod</th>
                  <th className="p-2.5">Ders Adı</th>
                  <th className="p-2.5">AKTS / Kredi</th>
                  <th className="p-2.5">Durum</th>
                  <th className="p-2.5">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filtered.map(course => (
                  <tr key={course.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-[#0d2d5e]">{course.code}</td>
                    <td className="p-2.5 text-[#1e293b]">
                      {course.name}
                      {course.curriculumYear && <span className="ml-1.5 text-slate-500">({course.curriculumYear})</span>}
                    </td>
                    <td className="p-2.5 text-[#334155]">{course.ects} AKTS{course.credits !== null ? ` · ${course.credits} Kr` : ""}</td>
                    <td className="p-2.5">
                      <span className={`inline-block rounded-full border px-2 py-0.5 font-semibold ${course.active ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                        {course.active ? "Etkin" : "Pasif"}
                      </span>
                    </td>
                    <td className="space-x-2.5 p-2.5">
                      <button
                        type="button"
                        onClick={() => startEdit(course)}
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1c458b] underline underline-offset-2"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Düzenle</span>
                      </button>
                      {course.active && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void onDeactivateCourse(course.id, course.code)}
                          className="cursor-pointer font-semibold text-red-700 underline underline-offset-2"
                        >
                          Pasife Al
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-500">
                      Aramaya uygun katalog dersi bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
