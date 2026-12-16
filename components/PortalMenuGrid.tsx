"use client";

import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileText,
  History,
  Layers,
  MessageSquare,
  Printer,
  Scale,
  Users,
} from "lucide-react";
import { PortalView } from "@/components/NotificationsBanner";

interface PortalMenuGridProps {
  isCoordinator: boolean;
  isStudent: boolean;
  isChair: boolean;
  hasSelectedStudent: boolean;
  pendingCoursesCount: number;
  pendingDocsCount: number;
  reuploadDocsCount: number;
  unreadMessagesCount: number;
  ruleVersionsCount: number;
  auditCount: number;
  onSelectView: (view: PortalView) => void;
  onOpenForms: () => void;
}

interface MenuCardDef {
  id: string;
  title: string;
  description: string;
  badge?: string;
  badgeTone?: "amber" | "blue" | "emerald";
  icon: typeof BookOpen;
  disabled?: boolean;
  onClick: () => void;
}

export function PortalMenuGrid({
  isCoordinator,
  isStudent,
  isChair,
  hasSelectedStudent,
  pendingCoursesCount,
  pendingDocsCount,
  reuploadDocsCount,
  unreadMessagesCount,
  ruleVersionsCount,
  auditCount,
  onSelectView,
  onOpenForms,
}: PortalMenuGridProps) {
  const cards: MenuCardDef[] = [];

  if (isCoordinator) {
    cards.push({
      id: "coordinator",
      title: "Öğrenci, Katalog ve CSV Yönetimi",
      description: "Yeni öğrenci/yetkili hesap açma, ders kataloğu düzenleme ve toplu CSV aktarımı.",
      icon: Users,
      onClick: () => onSelectView("coordinator"),
    });
  }

  cards.push({
    id: "courses",
    title: isStudent ? "Derslerim ve İlerleme Takibi" : "Öğrenci Ders ve İlerleme Takibi",
    description: isStudent
      ? "Ders planı, dönem kaydı, dönem sonu notları ve katalog dışı ders talepleri."
      : isChair
        ? "Öğrencinin aldığı, geçtiği ve onay bekleyen ders kayıtlarını inceleme (salt okunur)."
        : "Öğrencinin aldığı, geçtiği, bekleyen dersleri, düzeltmeler ve ders talepleri.",
    badge: hasSelectedStudent && pendingCoursesCount > 0 ? `${pendingCoursesCount} bekliyor` : undefined,
    badgeTone: "amber",
    icon: BookOpen,
    onClick: () => onSelectView("courses"),
  });

  cards.push({
    id: "protocol",
    title: "Bölüm Protokolü ve Muafiyetler",
    description: isChair
      ? "Öğrencinin bağlı olduğu protokol, zorunlu dersler ve dipnot muafiyetlerini inceleme."
      : "Zorunlu dersler, seçmeli yuvalar, dipnot muafiyetleri ve protokol sürümleri.",
    icon: Layers,
    onClick: () => onSelectView("protocol"),
  });

  cards.push({
    id: "documents",
    title: isStudent ? "Belge ve Transkript Yükleme" : "Belge ve Transkript Arşivi",
    description: isStudent
      ? "İmzalı form, dönem sonu transkripti yükleme ve yüklenen belgeleri takip etme."
      : isChair
        ? "Yüklenen belgeleri, kim tarafından yüklendiğini ve inceleme durumlarını görüntüleme."
        : "Öğrenci belgelerini inceleme, onay/red, ek belge isteme ve PDF indirme.",
    badge: !hasSelectedStudent
      ? undefined
      : isStudent
        ? reuploadDocsCount > 0
          ? `${reuploadDocsCount} talep`
          : undefined
        : pendingDocsCount > 0
          ? `${pendingDocsCount} incelenecek`
          : undefined,
    badgeTone: "amber",
    icon: FileText,
    onClick: () => onSelectView("documents"),
  });

  if (!isChair) {
    cards.push({
      id: "messages",
      title: isStudent ? "Koordinatörle Yazışma" : "Öğrenci Yazışması",
      description: "Kalıcı mesajlaşma ve arşivden belge ekleme.",
      badge: hasSelectedStudent && unreadMessagesCount > 0 ? `${unreadMessagesCount} okunmamış` : undefined,
      badgeTone: "amber",
      icon: MessageSquare,
      onClick: () => onSelectView("messages"),
    });
  }

  cards.push({
    id: "rules",
    title: "Yönerge Kuralları, Uyarılar ve Karar",
    description: isCoordinator
      ? "Yürürlükteki/eski yönerge sürümleri, PDF'ler, GANO girişi ve mezuniyet/sertifika kararı."
      : "Yürürlükteki ve eski yönerge sürümleri, resmi PDF'ler ve kural kontrolü.",
    badge: ruleVersionsCount > 0 ? `${ruleVersionsCount} sürüm` : undefined,
    badgeTone: "blue",
    icon: Scale,
    onClick: () => onSelectView("rules"),
  });

  if (isChair) {
    cards.push({
      id: "audit",
      title: "Değiştirilemez İşlem Geçmişi",
      description: "Kim ne zaman hangi belgeyi yükledi, yönerge veya derslerde ne güncellendi kayıtları.",
      badge: auditCount > 0 ? `${auditCount} kayıt` : undefined,
      badgeTone: "blue",
      icon: History,
      onClick: () => onSelectView("audit"),
    });
  }

  cards.push({
    id: "forms",
    title: "Resmi Form Çıktıları",
    description: "Kabul ve Ders Protokol Formu, Ders Kayıt Formu ve Muafiyet Formu yazdırma.",
    icon: Printer,
    onClick: onOpenForms,
  });

  return (
    <section
      aria-label={isChair ? "Kayıt ve Denetim Menüsü" : "İşlem Menüsü"}
      className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#0d2d5e]">
            {isChair ? "Kayıt ve Denetim Menüsü" : "İşlem Menüsü"}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#64748b]">
          <ClipboardList className="h-3.5 w-3.5 text-[#1c458b]" aria-hidden="true" />
          <span>
            {isChair
              ? "Yapılan kayıt geçmişini görmek için incelemek istediğiniz bölümü seçin"
              : "Yapmak istediğiniz işlemi seçin"}
          </span>
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(card => {
          const Icon = card.icon;
          const badgeStyle =
            card.badgeTone === "amber"
              ? "bg-[#ffc90d] text-[#0a1628]"
              : "bg-[#1c458b]/10 text-[#0d2d5e]";
          return (
            <button
              key={card.id}
              type="button"
              disabled={card.disabled}
              onClick={card.onClick}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-[#f8fafc] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#1c458b] hover:bg-white hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c458b] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1c458b] text-white transition-colors group-hover:bg-[#0d2d5e]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {card.badge && (
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                      {card.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#0d2d5e] group-hover:text-[#1c458b]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {card.description}
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#1c458b]">
                <span>{card.disabled ? "Önce öğrenci seçin" : "Bölümü aç"}</span>
                {!card.disabled && (
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
