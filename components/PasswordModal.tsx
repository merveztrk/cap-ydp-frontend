"use client";

import { FormEvent, useState } from "react";
import { KeyRound, X } from "lucide-react";

interface PasswordModalProps {
  open: boolean;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  onClose: () => void;
  onSubmit: (currentPassword: string, newPassword: string) => Promise<boolean>;
}

export function PasswordModal({
  open,
  submitting,
  inputClass,
  primaryButtonClass,
  onClose,
  onSubmit,
}: PasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError("");
    if (newPassword !== confirmPassword) {
      setLocalError("Yeni parola ve tekrarı eşleşmiyor.");
      return;
    }
    const ok = await onSubmit(currentPassword, newPassword);
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1628]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="password-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b-2 border-[#ffc90d] bg-[#0a193c] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#ffc90d]" aria-hidden="true" />
            <h2 id="password-modal-title" className="text-sm font-bold">
              Parola Değiştir
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="cursor-pointer rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-[#475569]">
            İlk girişte verilen geçici parolanızı kendi güvenli parolanızla değiştirin. En az 12 karakter, büyük/küçük harf, rakam ve özel karakter içermelidir.
          </p>
          {localError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800" role="alert">
              {localError}
            </p>
          )}
          <label className="block text-sm font-medium text-[#334155]">
            Mevcut parola
            <input
              required
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={event => setCurrentPassword(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
          </label>
          <label className="block text-sm font-medium text-[#334155]">
            Yeni parola (min. 12 karakter)
            <input
              required
              minLength={12}
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={event => setNewPassword(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
          </label>
          <label className="block text-sm font-medium text-[#334155]">
            Yeni parola (tekrar)
            <input
              required
              minLength={12}
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.target.value)}
              className={`mt-1 ${inputClass}`}
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-[#334155] hover:bg-slate-50"
            >
              Vazgeç
            </button>
            <button disabled={submitting} className={primaryButtonClass}>
              {submitting ? "Kaydediliyor…" : "Parolayı güncelle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
