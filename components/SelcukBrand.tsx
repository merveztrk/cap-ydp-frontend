import Image from "next/image";
import { ExternalLink, LogOut } from "lucide-react";

interface SelcukHeaderProps {
  userEmail?: string;
  roleLabel?: string;
  onSignOut?: () => void;
}

export function SelcukHeader({ userEmail, roleLabel, onSignOut }: SelcukHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#ffc90d]/35 bg-[#0a193c] text-white shadow-md">
      {/* Üst kurumsal şerit (selcuk.edu.tr top utility bar uyumu) */}
      <div className="border-b border-white/10 bg-[#0a1628]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] font-medium tracking-wide text-slate-300 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
            <span className="uppercase">T.C. Selçuk Üniversitesi · Öğrenci İşleri ve Akademik Takip</span>
          </div>
          <a
            href="https://www.selcuk.edu.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 text-slate-200 transition-colors hover:text-[#ffc90d] sm:inline-flex"
          >
            <span>selcuk.edu.tr</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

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
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0a1628]/60 px-3 py-1.5 text-xs">
                <span className="max-w-[180px] truncate font-medium text-slate-100 sm:max-w-none">
                  {userEmail}
                </span>
                {roleLabel && (
                  <span className="rounded-full bg-[#ffc90d] px-2.5 py-0.5 text-[11px] font-semibold text-[#0a1628]">
                    {roleLabel}
                  </span>
                )}
              </div>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#ffc90d] hover:bg-[#ffc90d] hover:text-[#0a1628] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc90d]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Güvenli çıkış</span>
                </button>
              )}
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
