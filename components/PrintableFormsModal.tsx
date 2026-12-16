"use client";

import { useState } from "react";
import { Printer, X } from "lucide-react";
import {
  CourseRecord,
  PROGRAM_LABELS,
  ProtocolProgressResponse,
  Student,
} from "@/lib/types";

type FormTemplateType = "PROTOCOL" | "COURSE_REG" | "EXEMPTION";

interface PrintableFormsModalProps {
  open: boolean;
  student: Student;
  records: CourseRecord[];
  protocolProgress: ProtocolProgressResponse | null;
  onClose: () => void;
}

export function PrintableFormsModal({
  open,
  student,
  records,
  protocolProgress,
  onClose,
}: PrintableFormsModalProps) {
  const [formType, setFormType] = useState<FormTemplateType>("PROTOCOL");
  const [termFilter, setTermFilter] = useState("");

  if (!open) return null;

  const isCap = student.program === "CAP";
  const programTitle = isCap ? "ÇİFT ANADAL" : "YAN DAL";
  const uniqueTerms = Array.from(new Set(records.map(r => `${r.academicYear} ${r.term}`)));
  const activeTermLabel = termFilter || uniqueTerms[uniqueTerms.length - 1] || "2025-2026 Güz";

  const courseRegRows = records.filter(
    r =>
      r.reviewStatus !== "Reddedildi" &&
      r.reviewStatus !== "İptal" &&
      (!termFilter || `${r.academicYear} ${r.term}` === termFilter),
  );

  const exemptRows = records.filter(r => r.status === "Muaf" && r.reviewStatus !== "Reddedildi");
  const protocolItems = protocolProgress?.items ?? [];
  const footnotes = protocolItems.filter(i => i.footnoteNo && i.footnoteRule);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1628]/70 p-4 print:static print:block print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="printable-form-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Yazdırma dışı üst kontrol çubuğu */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#ffc90d] bg-[#0a193c] px-5 py-3.5 text-white print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="printable-form-title" className="text-sm font-bold">
              Resmi Form Çıktıları
            </h2>
            <select
              value={formType}
              onChange={event => setFormType(event.target.value as FormTemplateType)}
              className="rounded-lg border border-white/25 bg-[#153165] px-2.5 py-1 text-xs font-semibold text-white"
            >
              <option value="PROTOCOL">{programTitle} Kabul ve Ders Protokol Formu</option>
              <option value="COURSE_REG">{programTitle} Ders Kayıt Formu</option>
              <option value="EXEMPTION">Özel Şartlı Derslerin Muafiyeti Formu</option>
            </select>
            {formType === "COURSE_REG" && (
              <select
                value={termFilter}
                onChange={event => setTermFilter(event.target.value)}
                className="rounded-lg border border-white/25 bg-[#153165] px-2.5 py-1 text-xs text-white"
              >
                <option value="">Tüm Dönemler</option>
                {uniqueTerms.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#ffc90d] px-3 py-1.5 text-xs font-bold text-[#0a1628] hover:bg-[#f0b800]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Yazdır / PDF Kaydet</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="cursor-pointer rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Yazdırılabilir Resmi Form Alanı */}
        <div className="overflow-y-auto p-6 text-black print:overflow-visible print:p-4">
          <div className="mx-auto max-w-3xl border border-black p-5 text-xs leading-snug">
            <div className="grid grid-cols-[56px_1fr_56px] items-center gap-3 border-b border-black pb-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/selcuk/logo_tr_small.png"
                alt="Selçuk Üniversitesi Logosu"
                className="h-14 w-14 object-contain"
              />
              <div className="text-center">
                <p className="text-sm font-bold uppercase">T.C. SELÇUK ÜNİVERSİTESİ</p>
                <p className="mt-0.5 text-sm font-bold uppercase">
                  {formType === "PROTOCOL" && `${programTitle} KABUL ve DERS PROTOKOL FORMU`}
                  {formType === "COURSE_REG" && `${programTitle} DERS KAYIT FORMU`}
                  {formType === "EXEMPTION" && "ÖZEL ŞARTLI DERSLERİN MUAFİYETİ FORMU"}
                </p>
              </div>
              <div aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-black py-3">
              <div className="space-y-1">
                <p><strong>Öğrenci No:</strong> {student.studentNumber}</p>
                <p><strong>Adı Soyadı:</strong> {student.fullName}</p>
                <p className="mt-2 font-bold underline">ANADAL</p>
                <p><strong>Bölümü / Anabilim Dalı:</strong> {student.majorDepartment ?? "—"}</p>
              </div>
              <div className="space-y-1">
                <p><strong>Tarih:</strong> {new Date().toLocaleDateString("tr-TR")}</p>
                <p><strong>Program Türü:</strong> {PROGRAM_LABELS[student.program] ?? student.program}</p>
                <p className="mt-2 font-bold underline">{programTitle}</p>
                <p><strong>Fakültesi:</strong> Teknoloji Fakültesi</p>
                <p><strong>Bölümü:</strong> {protocolProgress?.protocol?.targetDepartment ?? "Bilgisayar Mühendisliği"}</p>
                {formType === "COURSE_REG" && (
                  <p><strong>Öğretim Yılı ve Dönemi:</strong> {activeTermLabel}</p>
                )}
              </div>
            </div>

            {formType === "PROTOCOL" && (
              <>
                <p className="border-b border-black py-1.5 text-center font-bold uppercase">
                  ÖĞRENCİNİN {programTitle} PROGRAMINDA ALACAĞI DERSLER
                </p>
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-black bg-slate-100">
                      <th className="border-r border-black p-1.5 text-left">Ders Kodu</th>
                      <th className="border-r border-black p-1.5 text-center">AKTS</th>
                      <th className="p-1.5 text-left">Ders Adı</th>
                    </tr>
                  </thead>
                  <tbody>
                    {protocolItems.map(item => (
                      <tr key={item.id} className="border-b border-black">
                        <td className="border-r border-black p-1.5 font-medium">{item.courseCode ?? ""}</td>
                        <td className="border-r border-black p-1.5 text-center">{item.ects}</td>
                        <td className="p-1.5">
                          {item.courseName}
                          {item.footnoteNo ? <sup>{item.footnoteNo}</sup> : null}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-b border-black font-bold">
                      <td className="border-r border-black p-1.5" />
                      <td className="border-r border-black p-1.5 text-center">{protocolProgress?.summary?.totalEcts ?? 0}</td>
                      <td className="p-1.5">TOPLAM AKTS</td>
                    </tr>
                  </tbody>
                </table>
                {footnotes.length > 0 && (
                  <div className="border-b border-black py-2 text-[10px] space-y-1">
                    {footnotes.map(fn => (
                      <p key={fn.id}>
                        <sup>{fn.footnoteNo}</sup> {fn.footnoteRule}
                      </p>
                    ))}
                  </div>
                )}
              </>
            )}

            {formType === "COURSE_REG" && (
              <table className="w-full border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-black bg-slate-100">
                    <th className="border-r border-black p-1.5 text-left">Ders Kodu</th>
                    <th className="border-r border-black p-1.5 text-center">Kredisi (AKTS)</th>
                    <th className="border-r border-black p-1.5 text-left">Ders Adı</th>
                    <th className="p-1.5 text-left">Dönem / Durum</th>
                  </tr>
                </thead>
                <tbody>
                  {courseRegRows.map(rec => (
                    <tr key={rec.id} className="border-b border-black">
                      <td className="border-r border-black p-1.5">{rec.code}</td>
                      <td className="border-r border-black p-1.5 text-center">{rec.ects}</td>
                      <td className="border-r border-black p-1.5">{rec.name}</td>
                      <td className="p-1.5">{rec.academicYear} {rec.term} · {rec.status}</td>
                    </tr>
                  ))}
                  {courseRegRows.length === 0 && (
                    <tr className="border-b border-black">
                      <td colSpan={4} className="p-3 text-center">Seçili dönem için ders kaydı bulunmamaktadır.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {formType === "EXEMPTION" && (
              <div className="space-y-2 py-3 border-b border-black">
                <p className="font-bold">Özel Şart / Dipnot Kapsamında Muaf Sayılan Dersler:</p>
                <table className="w-full border-collapse border border-black text-[11px]">
                  <thead>
                    <tr className="border-b border-black bg-slate-100">
                      <th className="border-r border-black p-1.5 text-left">Ders Kodu</th>
                      <th className="border-r border-black p-1.5 text-left">Ders Adı</th>
                      <th className="p-1.5 text-left">Muafiyet Dayanağı / Gerekçe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exemptRows.map(rec => (
                      <tr key={rec.id} className="border-b border-black">
                        <td className="border-r border-black p-1.5">{rec.code}</td>
                        <td className="border-r border-black p-1.5">{rec.name}</td>
                        <td className="p-1.5">{rec.reason ?? "Protokol özel şartı"}</td>
                      </tr>
                    ))}
                    {exemptRows.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-3 text-center">Henüz muafiyet kaydı bulunmamaktadır.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* İmza Bloğu */}
            <div className="mt-6 grid grid-cols-3 gap-4 text-center text-[11px]">
              <div>
                <p className="font-bold">Öğrenci</p>
                <p className="mt-8 border-t border-dotted border-black pt-1">İmza</p>
              </div>
              <div>
                <p className="font-bold">Anadal Danışmanı</p>
                <p className="mt-8 border-t border-dotted border-black pt-1">İmza</p>
              </div>
              <div>
                <p className="font-bold">{programTitle} Koordinatörü</p>
                <p className="mt-8 border-t border-dotted border-black pt-1">İmza</p>
              </div>
            </div>

            {formType === "PROTOCOL" && (
              <div className="mt-6 grid grid-cols-2 gap-4 text-center text-[11px]">
                <div>
                  <p className="font-bold">Anadal Bölüm/Anabilim Dalı Başkanı</p>
                  <p className="mt-8 border-t border-dotted border-black pt-1">İmza</p>
                </div>
                <div>
                  <p className="font-bold">{programTitle} Bölüm/Anabilim Dalı Başkanı</p>
                  <p className="mt-8 border-t border-dotted border-black pt-1">İmza</p>
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-black pt-2 text-[10px]">
              {formType === "PROTOCOL" && (
                <p>
                  <strong>Not:</strong> Bu form dört nüsha olarak düzenlenecek; bir tanesi öğrenci, bir tanesi anadal danışmanı, bir tanesi {programTitle.toLocaleLowerCase("tr-TR")} koordinatörü, bir tanesi de {programTitle.toLocaleLowerCase("tr-TR")} bölüm/anabilim dalı başkanlığı tarafından saklanacaktır.
                </p>
              )}
              {formType === "COURSE_REG" && (
                <p>
                  <strong>Not:</strong> Bu form üç nüsha olarak düzenlenecek; bir tanesi öğrenci, bir tanesi {programTitle.toLocaleLowerCase("tr-TR")} programının bulunduğu fakülte öğrenci işleri, bir tanesi de {programTitle.toLocaleLowerCase("tr-TR")} koordinatörlüğü tarafından saklanacaktır.
                </p>
              )}
              {formType === "EXEMPTION" && (
                <p>
                  <strong>Not:</strong> Özel Şartlı Derslerin Muafiyeti Formu 2 nüsha olarak hazırlanır; 1 nüsha öğrencide kalır, 1 nüsha koordinatörlüğe bırakılır.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
