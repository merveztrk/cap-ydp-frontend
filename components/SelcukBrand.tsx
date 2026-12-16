"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, ExternalLink, KeyRound, LogOut, Mail, User } from "lucide-react";

interface SelcukHeaderProps {
  userEmail?: string;
  displayName?: string;
  roleLabel?: string;
  showRoleInMenu?: boolean;
  isReadOnly?: boolean;
  notificationsSlot?: ReactNode;
  onEditContact?: () => void;
  onChangePassword?: () => void;
  onSignOut?: () => void;
}

export function SelcukHeader({
  userEmail,
  displayName,
  roleLabel,
  showRoleInMenu = false,
  isReadOnly = false,
  notificationsSlot,
  onEditContact,
  onChangePassword,
  onSignOut,
}: SelcukHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const buttonLabel = displayName || roleLabel || userEmail || "Hesabım";

  return (
    <header className="sticky top-0 z-30 border-b border-[#ffc90d]/35 bg-[#0a193c] text-white shadow-md">
      {/* Ana üst başlık (su-navbar kurumsal lacivert ve sarı vurgu) */}
      <div className="bg-gradient-to-r from-[#0e1d3f] via-[#153165] to-[#1c458b]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <a
              href="https://www.selcuk.edu.tr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Selçuk Üniversitesi Resmi Web Sitesi"
              className="flex shrink-0 items-center transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Image
                src="/selcuk/logo_tr_small.png"
                alt="Selçuk Üniversitesi Amblemi"
                width={44}
                height={44}
                priority
                className="h-10 w-10 rounded-full bg-white p-0.5 shadow-sm sm:hidden"
              />
              <Image
                src="/selcuk/logo_tr_desktop.png"
                alt="T.C. Selçuk Üniversitesi Logosu"
                width={154}
                height={48}
                priority
                className="hidden h-11 w-auto object-contain sm:block"
              />
            </a>

            <div className="h-9 w-px bg-white/20" aria-hidden="true" />

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#ffc90d]">
                ÇAP · YDP Portalı
              </p>
              <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
                Çift Anadal ve Yandal Akademik Takip
              </h1>
            </div>
          </div>

          {userEmail && (
            <div className="flex items-center gap-2.5 sm:gap-3">
              {notificationsSlot}
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(prev => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#ffc90d] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc90d]"
                >
                  <User className="h-3.5 w-3.5 text-[#ffc90d]" aria-hidden="true" />
                  <span className="max-w-[160px] truncate">{buttonLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white text-[#1e293b] shadow-xl"
                  >
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                      <p className="truncate text-xs font-bold text-[#0d2d5e]">{buttonLabel}</p>
                      <p className="mt-0.5 truncate text-[11px] text-[#64748b]">{userEmail}</p>
                      {showRoleInMenu && roleLabel && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#1c458b] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            {roleLabel}
                          </span>
                          {isReadOnly && (
                            <span className="rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                              Salt okunur
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-1.5">
                      {onEditContact && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onEditContact();
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#334155] transition-colors hover:bg-slate-100 hover:text-[#0d2d5e]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#1c458b]" aria-hidden="true" />
                          <span>İletişim Bilgilerim</span>
                        </button>
                      )}
                      {onChangePassword && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onChangePassword();
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#334155] transition-colors hover:bg-slate-100 hover:text-[#0d2d5e]"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-[#1c458b]" aria-hidden="true" />
                          <span>Parola Değiştir</span>
                        </button>
                      )}
                      {onSignOut && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            onSignOut();
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Güvenli Çıkış</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

interface SelcukFooterProps {
  disclaimer?: string;
}

export function SelcukFooter({ disclaimer }: SelcukFooterProps) {
  return (
    <footer className="mt-auto border-t-2 border-[#ffc90d]/50 bg-gradient-to-b from-[#0f172a] to-[#0a1120] text-[#a3aec9]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Image
              src="/selcuk/logo_tr_small.png"
              alt="Selçuk Üniversitesi Arması"
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-full bg-white p-0.5"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#ffc90d]">
                T.C. Selçuk Üniversitesi
              </p>
              <p className="text-sm font-medium text-white">
                Çift Anadal (ÇAP) ve Yandal (YDP) Akademik Yönetim Sistemi
              </p>
              <p className="text-xs text-[#838eb3]">
                Alaeddin Keykubat Kampüsü, Selçuklu / KONYA · 1908
              </p>
            </div>
          </div>

          <a
            href="https://www.selcuk.edu.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#ffc90d] transition-colors hover:border-[#ffc90d] hover:bg-[#ffc90d] hover:text-[#0a1628]"
          >
            <span>Üniversite Ana Sayfası</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-4 flex flex-col gap-2 text-xs leading-relaxed text-[#838eb3] sm:flex-row sm:items-center sm:justify-between">
          {disclaimer && <p className="max-w-4xl">{disclaimer}</p>}
          <p className="shrink-0 text-[#a3aec9]">© T.C. Selçuk Üniversitesi</p>
        </div>
      </div>
    </footer>
  );
}
