"use client";

import { FormEvent, useState } from "react";
import { BellRing, Download, Paperclip, RefreshCw } from "lucide-react";
import { DOCUMENT_TYPE_LABELS, DocumentItem, Message } from "@/lib/types";

interface MessagingSectionProps {
  messages: Message[];
  documents: DocumentItem[];
  isStudent: boolean;
  submitting: boolean;
  inputClass: string;
  primaryButtonClass: string;
  onRefresh: () => Promise<void>;
  onSendMessage: (content: string, attachmentDocumentId: number | null) => Promise<boolean>;
  onMarkRead: (messageId: number) => Promise<void>;
  onDownloadDocument: (documentId: number, fileName: string) => Promise<void>;
}

export function MessagingSection({
  messages,
  documents,
  isStudent,
  submitting,
  inputClass,
  primaryButtonClass,
  onRefresh,
  onSendMessage,
  onMarkRead,
  onDownloadDocument,
}: MessagingSectionProps) {
  const [messageText, setMessageText] = useState("");
  const [attachmentId, setAttachmentId] = useState("");

  const attachableDocuments = documents.filter(item => item.hasFile);
  const unreadIncoming = messages.filter(message => {
    if (message.isFromCurrentUser) return false;
    return isStudent ? !message.readByStudent : !message.readByCoordinator;
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onSendMessage(messageText, attachmentId ? Number(attachmentId) : null);
    if (ok) {
      setMessageText("");
      setAttachmentId("");
    }
  };

  return (
    <section
      id="yazisma"
      className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#0d2d5e]">Koordinatör–Öğrenci Yazışması</h2>
          {unreadIncoming.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ffc90d] px-2.5 py-0.5 text-xs font-bold text-[#0a1628]">
              <BellRing className="h-3 w-3" aria-hidden="true" />
              {unreadIncoming.length} okunmamış
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void onRefresh()}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#1c458b] underline underline-offset-2 hover:text-[#0d2d5e]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mesajları yenile</span>
        </button>
      </div>

      <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
        {messages.map(message => {
          const isIncomingUnread = !message.isFromCurrentUser && (isStudent ? !message.readByStudent : !message.readByCoordinator);
          return (
            <article
              key={message.id}
              className={`rounded-xl border p-3.5 text-sm ${
                message.isFromCurrentUser
                  ? "ml-8 border-[#1c458b]/20 bg-[#1c458b]/5"
                  : isIncomingUnread
                    ? "mr-8 border-[#ffc90d] bg-amber-50/70"
                    : "mr-8 border-slate-200 bg-slate-50"
              }`}
            >
              <p className="whitespace-pre-wrap text-[#1e293b]">{message.content}</p>
              {message.attachmentDocumentId && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                  <Paperclip className="h-3.5 w-3.5 text-[#1c458b]" aria-hidden="true" />
                  <span className="font-semibold text-[#0d2d5e]">
                    {DOCUMENT_TYPE_LABELS[message.attachmentDocumentType ?? ""] ?? "Ekli Belge"}:
                  </span>
                  <span className="text-[#334155]">{message.attachmentFileName ?? `Belge #${message.attachmentDocumentId}`}</span>
                  {message.attachmentHasFile && (
                    <button
                      type="button"
                      onClick={() =>
                        void onDownloadDocument(
                          message.attachmentDocumentId!,
                          message.attachmentFileName ?? `belge-${message.attachmentDocumentId}.pdf`,
                        )
                      }
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1c458b] underline underline-offset-2 hover:text-[#0d2d5e]"
                    >
                      <Download className="h-3 w-3" aria-hidden="true" />
                      <span>İndir</span>
                    </button>
                  )}
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
                <time>{new Date(message.sentAt).toLocaleString("tr-TR")}</time>
                <span>
                  {message.isFromCurrentUser ? "Siz gönderdiniz" : "Karşı taraf"} ·{" "}
                  {message.isFromCurrentUser
                    ? isStudent
                      ? message.readByCoordinator ? "Okundu" : "Okunmadı"
                      : message.readByStudent ? "Okundu" : "Okunmadı"
                    : isIncomingUnread ? "Okunmadı" : "Okundu"}
                </span>
                {isIncomingUnread && (
                  <button
                    type="button"
                    onClick={() => void onMarkRead(message.id)}
                    className="cursor-pointer font-semibold text-[#1c458b] underline underline-offset-2"
                  >
                    Okundu olarak işaretle
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {messages.length === 0 && <p className="text-sm text-[#64748b]">Henüz mesaj yok.</p>}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-slate-200 pt-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <textarea
            required
            maxLength={10000}
            value={messageText}
            onChange={event => setMessageText(event.target.value)}
            placeholder="Mesajınızı yazın…"
            className={`min-h-20 flex-1 ${inputClass}`}
          />
          <button disabled={submitting} className={`self-end ${primaryButtonClass}`}>
            Gönder
          </button>
        </div>
        <label className="block text-xs font-medium text-[#475569]">
          Arşivden belge ekle (isteğe bağlı)
          <select
            value={attachmentId}
            onChange={event => setAttachmentId(event.target.value)}
            className={`mt-1 ${inputClass}`}
          >
            <option value="">Belge eki yok</option>
            {attachableDocuments.map(doc => (
              <option key={doc.id} value={doc.id}>
                #{doc.id} · {DOCUMENT_TYPE_LABELS[doc.documentType] ?? doc.documentType} ({doc.fileName})
              </option>
            ))}
          </select>
        </label>
      </form>
      <p className="mt-2 text-xs text-[#64748b]">
        Mesajlar ve ekli belge referansları kalıcıdır, silinemez. Önce Belge Arşivi bölümüne yüklediğiniz PDF dosyalarını buradan mesaja ekleyebilirsiniz.
      </p>
    </section>
  );
}
