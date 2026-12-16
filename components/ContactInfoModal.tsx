"use client";

import { FormEvent, useState } from "react";
import { Mail, Phone, X } from "lucide-react";

interface ContactInfoModalProps {
  open: boolean;
  isCoordinator: boolean;
  studentName: string;
  schoolEmail: string;
  initialSecondaryEmail: string;
  initialPhone: string;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  onClose: () => void;
  onSubmit: (secondaryEmail: string, phone: string) => Promise<boolean>;
}

export function ContactInfoModal({
  open,
  isCoordinator,
  studentName,
  schoolEmail,
  initialSecondaryEmail,
  initialPhone,
  submitting,
  inputClass,
  primaryButtonClass,
  onClose,
  onSubmit,
}: ContactInfoModalProps) {
  const [secondaryEmail, setSecondaryEmail] = useState(initialSecondaryEmail);
  const [phone, setPhone] = useState(initialPhone);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onSubmit(secondaryEmail.trim(), phone.trim());
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1628]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#ffc90d] bg-[#0a193c] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#ffc90d]" aria-hidden="true" />
            <h2 id="contact-modal-title" className="text-sm font-bold">
              {isCoordinator ? "Öğrenci İletişim Bilgilerini Düzenle" : "İletişim Bilgilerim (Profilim)"}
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
            <p className="mt-0.5 text-[#64748b]">Okul E-postası: {schoolEmail}</p>
          </div>

          <label className="block text-sm font-medium text-[#334155]">
            İkinci E-posta Adresi <span className="text-red-600">*</span>
            <input
              type="email"
              required
              maxLength={100}
              placeholder="ornek.kisisel@gmail.com"
              value={secondaryEmail}
              onChange={event => setSecondaryEmail(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
            <span className="mt-1 block text-[11px] text-[#64748b]">
              Size acil akademik duyurularda ulaşılabilmesi için zorunludur.
            </span>
          </label>

          <label className="block text-sm font-medium text-[#334155]">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#1c458b]" aria-hidden="true" />
              <span>Telefon Numarası (İsteğe Bağlı)</span>
            </span>
            <input
              type="tel"
              maxLength={20}
              placeholder="05XX XXX XX XX"
              value={phone}
              onChange={event => setPhone(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button disabled={submitting} className={primaryButtonClass}>
              {submitting ? "Kaydediliyor…" : "Bilgileri Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
