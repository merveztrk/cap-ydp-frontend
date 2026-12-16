"use client";

import { FormEvent, useRef, useState } from "react";
import { AlertTriangle, Download, FileText, ShieldCheck, Upload } from "lucide-react";
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  DocumentItem,
  formatBytes,
  getStatusBadgeClass,
} from "@/lib/types";

interface DocumentArchiveSectionProps {
  documents: DocumentItem[];
  isCoordinator: boolean;
  isStudent: boolean;
  isChair: boolean;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  secondaryButtonClass: string;
  onUpload: (formData: FormData) => Promise<boolean>;
  onRequestDocument: (payload: {
    documentType: string;
    academicYear: string;
    term: string;
    reason: string;
  }) => Promise<boolean>;
  onReviewDocument: (documentId: number, status: "Onaylandı" | "Reddedildi" | "YenidenYukleme") => Promise<void>;
  onDownloadDocument: (documentId: number, fileName: string) => Promise<void>;
  onClientError: (message: string) => void;
}

const MAX_PDF_BYTES = 25 * 1024 * 1024;

export function DocumentArchiveSection({
  documents,
  isCoordinator,
  isStudent,
  isChair,
  submitting,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  onUpload,
  onRequestDocument,
  onReviewDocument,
  onDownloadDocument,
  onClientError,
}: DocumentArchiveSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadForm, setUploadForm] = useState({
    documentType: "",
    academicYear: "",
    term: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [requestForm, setRequestForm] = useState({
    documentType: "",
    academicYear: "",
    term: "",
    reason: "",
  });

  const pendingRequests = documents.filter(item => item.status === "YenidenYukleme");
  const isTranscript = uploadForm.documentType === "DonemSonuTranskript";

  const handleUploadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!uploadForm.documentType) {
      onClientError("Lütfen yükleyeceğiniz belgenin türünü seçin.");
      return;
    }
    if (!selectedFile) {
      onClientError("Lütfen yüklenecek belge dosyasını seçin.");
      return;
    }
    const lowerName = selectedFile.name.toLowerCase();
    if (![".pdf", ".png", ".jpg", ".jpeg"].some(ext => lowerName.endsWith(ext))) {
      onClientError("Yalnızca .pdf, .png, .jpg veya .jpeg uzantılı belgeler yüklenebilir.");
      return;
    }
    if (selectedFile.size > MAX_PDF_BYTES) {
      onClientError("Dosya boyutu 25 MB sınırını aşamaz.");
      return;
    }
    if ((uploadForm.academicYear.trim() !== "") !== (uploadForm.term.trim() !== "")) {
      onClientError("Dönem seçildiğinde akademik yıl ve dönem birlikte girilmelidir.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("documentType", uploadForm.documentType);
    if (uploadForm.academicYear.trim()) {
      formData.append("academicYear", uploadForm.academicYear.trim());
      formData.append("term", uploadForm.term.trim());
    }

    const ok = await onUpload(formData);
    if (ok) {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRequestSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onRequestDocument({
      documentType: requestForm.documentType,
      academicYear: requestForm.academicYear.trim(),
      term: requestForm.term.trim(),
      reason: requestForm.reason.trim(),
    });
    if (ok) {
      setRequestForm({ documentType: "", academicYear: "", term: "", reason: "" });
    }
  };

  return (
    <section
      id="belge-arsivi"
      className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0d2d5e]">Belge ve Transkript Arşivi</h2>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#475569]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1c458b]" aria-hidden="true" />
            <span>
              Tüm belgeler (PDF, PNG, JPG) virüs taramasından (ClamAV) geçirilerek özel depoda sürüm geçmişiyle saklanır; eski sürümler silinmez.
            </span>
          </p>
        </div>
        <span className="rounded-full border border-[#1c458b]/20 bg-[#1c458b]/5 px-3 py-1 text-xs font-semibold text-[#0d2d5e]">
          {documents.length} kayıt
        </span>
      </div>

      {pendingRequests.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="status">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Koordinatör Tarafından İstenen / Yeniden Yüklenmesi Gereken Belgeler ({pendingRequests.length})</span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
            {pendingRequests.map(req => (
              <li key={req.id}>
                <strong>{DOCUMENT_TYPE_LABELS[req.documentType] ?? req.documentType}</strong>
                {req.academicYear ? ` (${req.academicYear} ${req.term})` : ""}: {req.reviewReason ?? "Yeni belge yüklenmesi istendi."}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isChair && (isStudent || isCoordinator) && (
        <form onSubmit={handleUploadSubmit} className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0d2d5e]">
              <Upload className="h-4 w-4 text-[#1c458b]" aria-hidden="true" />
              <span>{isCoordinator ? "Öğrenci kartına belge yükle (otomatik onaylı)" : "Belge / Transkript Yükle"}</span>
            </h3>
            <span className="text-xs text-[#64748b]">PDF, PNG, JPG/JPEG · Maks. 25 MB</span>
          </div>

          <label className="text-sm font-medium text-[#334155]">
            Belge türü
            <select
              required
              value={uploadForm.documentType}
              onChange={event => {
                const nextType = event.target.value;
                setUploadForm({
                  ...uploadForm,
                  documentType: nextType,
                  term: nextType === "DonemSonuTranskript" && !uploadForm.term ? "Güz" : uploadForm.term,
                });
              }}
              className={`mt-1 ${inputClass}`}
            >
              <option value="">Belge türünü seçin…</option>
              {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-[#334155]">
            Akademik yıl {isTranscript ? "(zorunlu)" : "(isteğe bağlı)"}
            <input
              required={isTranscript}
              pattern="\d{4}-\d{4}"
              placeholder="2025-2026"
              value={uploadForm.academicYear}
              onChange={event => setUploadForm({ ...uploadForm, academicYear: event.target.value })}
              className={`mt-1 ${inputClass}`}
            />
          </label>

          <label className="text-sm font-medium text-[#334155]">
            Dönem {isTranscript ? "(zorunlu)" : "(isteğe bağlı)"}
            <select
              required={isTranscript || uploadForm.academicYear.trim() !== ""}
              value={uploadForm.term}
              onChange={event => setUploadForm({ ...uploadForm, term: event.target.value })}
              className={`mt-1 ${inputClass}`}
            >
              {!isTranscript && <option value="">Dönemsiz belge</option>}
              <option value="Güz">Güz</option>
              <option value="Bahar">Bahar</option>
              <option value="Yaz">Yaz</option>
            </select>
          </label>

          <label className="text-sm font-medium text-[#334155]">
            Belge dosyası (PDF / PNG / JPG)
            <input
              ref={fileInputRef}
              required
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
              onChange={event => setSelectedFile(event.target.files?.[0] ?? null)}
              className="mt-1 block w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#334155] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#1c458b] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0d2d5e]"
            />
          </label>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#475569]">
              {selectedFile
                ? `Seçili dosya: ${selectedFile.name} (${formatBytes(selectedFile.size)})`
                : "Dönem sonu ders notu gönderebilmek için ilgili dönemin ÇAP/YDP Dönem Sonu Transkriptini yüklemelisiniz."}
            </p>
            <button disabled={submitting} className={primaryButtonClass}>
              {submitting ? "Taranıyor ve yükleniyor…" : "Belgeyi yükle"}
            </button>
          </div>
        </form>
      )}

      {isCoordinator && (
        <form onSubmit={handleRequestSubmit} className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:grid-cols-2 lg:grid-cols-5">
          <h3 className="text-sm font-bold text-[#0d2d5e] sm:col-span-2 lg:col-span-5">Öğrenciden ek belge / yenileme iste</h3>
          <select
            required
            value={requestForm.documentType}
            onChange={event => setRequestForm({ ...requestForm, documentType: event.target.value })}
            className={inputClass}
          >
            <option value="">Belge türünü seçin…</option>
            {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <input
            pattern="\d{4}-\d{4}"
            placeholder="Akademik yıl (isteğe bağlı)"
            value={requestForm.academicYear}
            onChange={event => setRequestForm({ ...requestForm, academicYear: event.target.value })}
            className={inputClass}
          />
          <select
            value={requestForm.term}
            onChange={event => setRequestForm({ ...requestForm, term: event.target.value })}
            className={inputClass}
          >
            <option value="">Dönem (isteğe bağlı)</option>
            <option value="Güz">Güz</option>
            <option value="Bahar">Bahar</option>
            <option value="Yaz">Yaz</option>
          </select>
          <input
            required
            maxLength={1000}
            placeholder="Talep gerekçesi (öğrenciye görünür)"
            value={requestForm.reason}
            onChange={event => setRequestForm({ ...requestForm, reason: event.target.value })}
            className={inputClass}
          />
          <button disabled={submitting} className={secondaryButtonClass}>Ek belge iste</button>
        </form>
      )}

      <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-[#1c458b]/5 text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">
            <tr>
              <th className="p-3">Belge Türü</th>
              <th className="p-3">Dönem</th>
              <th className="p-3">Dosya</th>
              <th className="p-3">Yüklenme</th>
              <th className="p-3">Durum</th>
              <th className="p-3">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {documents.map(doc => (
              <tr key={doc.id} className="transition-colors hover:bg-slate-50/80">
                <td className="p-3 font-medium text-[#1e293b]">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-[#1c458b]" aria-hidden="true" />
                    <span>{DOCUMENT_TYPE_LABELS[doc.documentType] ?? doc.documentType}</span>
                  </div>
                  {doc.previousVersionId && (
                    <span className="mt-0.5 block text-xs font-normal text-[#64748b]">
                      Önceki sürüm #{doc.previousVersionId} üzerine yüklendi
                    </span>
                  )}
                </td>
                <td className="p-3 text-[#334155]">
                  {doc.academicYear ? `${doc.academicYear} ${doc.term ?? ""}` : "Genel"}
                </td>
                <td className="p-3 text-[#334155]">
                  <span className="block max-w-[220px] truncate font-medium text-[#1e293b]" title={doc.fileName}>
                    {doc.fileName}
                  </span>
                  <span className="text-xs text-[#64748b]">{formatBytes(doc.sizeBytes)}</span>
                </td>
                <td className="p-3 text-xs text-[#475569]">
                  {new Date(doc.uploadedAt).toLocaleString("tr-TR")}
                </td>
                <td className="p-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(doc.status)}`}>
                    {DOCUMENT_STATUS_LABELS[doc.status] ?? doc.status}
                  </span>
                  {doc.reviewReason && (
                    <span className="mt-1 block max-w-[240px] text-xs text-[#64748b]">{doc.reviewReason}</span>
                  )}
                </td>
                <td className="space-x-2.5 p-3">
                  {doc.hasFile && (
                    <button
                      type="button"
                      onClick={() => void onDownloadDocument(doc.id, doc.fileName)}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1c458b] underline underline-offset-2 hover:text-[#0d2d5e]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>İndir</span>
                    </button>
                  )}
                  {isCoordinator && doc.status === "Bekliyor" && doc.hasFile && (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void onReviewDocument(doc.id, "Onaylandı")}
                        className="cursor-pointer font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void onReviewDocument(doc.id, "Reddedildi")}
                        className="cursor-pointer font-semibold text-red-700 underline underline-offset-2 hover:text-red-900"
                      >
                        Reddet
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void onReviewDocument(doc.id, "YenidenYukleme")}
                        className="cursor-pointer font-semibold text-amber-700 underline underline-offset-2 hover:text-amber-900"
                      >
                        Yeniden İste
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {documents.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-[#64748b]">
                  Bu öğrenci için henüz belge kaydı yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
