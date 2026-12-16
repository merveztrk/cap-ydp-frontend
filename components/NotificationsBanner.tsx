"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, FileWarning, Mail, ShieldAlert } from "lucide-react";
import {
  CourseRecord,
  CourseRequestItem,
  CourseSummary,
  DOCUMENT_TYPE_LABELS,
  DocumentItem,
  METRIC_LABELS,
  Message,
  RuleEvaluationItem,
  RuleVersionItem,
  Student,
} from "@/lib/types";

export type PortalView = "home" | "coordinator" | "courses" | "protocol" | "documents" | "messages" | "rules" | "audit" | "forms";

interface NotificationsBannerProps {
  student: Student | null;
  isCoordinator: boolean;
  isStudent: boolean;
  isChair: boolean;
  records: CourseRecord[];
  courseSummary: CourseSummary | null;
  documents: DocumentItem[];
  courseRequests: CourseRequestItem[];
  messages: Message[];
  ruleVersions: RuleVersionItem[];
  ruleResult: RuleEvaluationItem[];
  onNavigate?: (view: PortalView) => void;
}

export interface AlertItem {
  id: string;
  level: "warning" | "info" | "danger";
  text: string;
  targetView?: PortalView;
  studentId?: number;
}

export interface GlobalAlertSummaryItem {
  studentId: number;
  studentNumber: string;
  studentName: string;
  pendingCourses: number;
  pendingDocuments: number;
  pendingRequests: number;
}

export function buildGlobalPortalAlerts(
  items: GlobalAlertSummaryItem[],
  isCoordinator: boolean,
  isChair: boolean,
): AlertItem[] {
  const alerts: AlertItem[] = [];
  for (const item of items) {
    if (item.pendingCourses > 0) {
      alerts.push({
        id: `global-courses-${item.studentId}`,
        level: "info",
        text: isCoordinator
          ? `${item.studentName} (${item.studentNumber}): ${item.pendingCourses} ders kaydı onayınızı bekliyor.`
          : isChair
            ? `${item.studentName} (${item.studentNumber}): ${item.pendingCourses} ders kaydı koordinatör onayı bekliyor.`
            : `${item.pendingCourses} ders kaydınız koordinatör onayı bekliyor.`,
        targetView: "courses",
        studentId: item.studentId,
      });
    }
    if (item.pendingDocuments > 0) {
      alerts.push({
        id: `global-docs-${item.studentId}`,
        level: "info",
        text: isCoordinator
          ? `${item.studentName} (${item.studentNumber}): ${item.pendingDocuments} belge incelemenizi bekliyor.`
          : `${item.studentName} (${item.studentNumber}): ${item.pendingDocuments} belge koordinatör incelemesi bekliyor.`,
        targetView: "documents",
        studentId: item.studentId,
      });
    }
    if (item.pendingRequests > 0) {
      alerts.push({
        id: `global-req-${item.studentId}`,
        level: "info",
        text: isCoordinator
          ? `${item.studentName} (${item.studentNumber}): ${item.pendingRequests} katalog dışı ders talebi incelemenizi bekliyor.`
          : `${item.studentName} (${item.studentNumber}): ${item.pendingRequests} katalog dışı ders talebi koordinatör incelemesi bekliyor.`,
        targetView: "courses",
        studentId: item.studentId,
      });
    }
  }
  return alerts;
}

export function buildPortalAlerts({
  student,
  isCoordinator,
  isStudent,
  isChair,
  records,
  courseSummary,
  documents,
  courseRequests,
  messages,
  ruleVersions,
  ruleResult,
}: Omit<NotificationsBannerProps, "onNavigate">): AlertItem[] {
  if (!student) return [];

  const alerts: AlertItem[] = [];

  // 0. Öğrenci ikinci e-posta eksikse iletişim bilgisi uyarısı
  if (isStudent && !student.secondaryEmail) {
    alerts.push({
      id: "missing-contact",
      level: "warning",
      text: "İletişim bilgilerinizi (ikinci e-posta) henüz tamamlamadınız.",
    });
  }

  // 1. Okunmamış mesaj bildirimi
  if (!isChair) {
    const unreadCount = messages.filter(m => {
      if (m.isFromCurrentUser) return false;
      return isStudent ? !m.readByStudent : !m.readByCoordinator;
    }).length;
    if (unreadCount > 0) {
      alerts.push({
        id: "unread-messages",
        level: "info",
        text: `${isStudent ? "Koordinatörden" : "Öğrenciden"} ${unreadCount} okunmamış yeni mesajınız var.`,
        targetView: "messages",
      });
    }
  }

  // 2. Belge talepleri ve onay bekleyen belgeler
  const reuploadDocs = documents.filter(d => d.status === "YenidenYukleme");
  if (reuploadDocs.length > 0) {
    const firstLabel = DOCUMENT_TYPE_LABELS[reuploadDocs[0].documentType] ?? reuploadDocs[0].documentType;
      alerts.push({
        id: "reupload-docs",
        level: "warning",
        text: isStudent
          ? `Koordinatör sizden ${reuploadDocs.length} belge istedi (${firstLabel}).`
          : `Öğrenciden beklenen ${reuploadDocs.length} ek/yenileme belge talebi var.`,
        targetView: "documents",
      });
    }

    const pendingDocs = documents.filter(d => d.status === "Bekliyor" && d.hasFile);
    if (isCoordinator && pendingDocs.length > 0) {
      alerts.push({
        id: "pending-docs",
        level: "info",
        text: `${pendingDocs.length} yüklenen belge incelemenizi bekliyor.`,
        targetView: "documents",
      });
    }

    // 3. Onay bekleyen ders kayıtları ve katalog dışı talepler
    const pendingCourses = courseSummary?.pendingRecords ?? records.filter(r => r.reviewStatus === "Bekliyor").length;
    if (pendingCourses > 0) {
      alerts.push({
        id: "pending-courses",
        level: "info",
        text: isCoordinator
          ? `${pendingCourses} ders kaydı onayınızı bekliyor.`
          : isChair
            ? `${pendingCourses} ders kaydı koordinatör onayı bekliyor.`
            : `${pendingCourses} ders kaydınız koordinatör onayı bekliyor.`,
        targetView: "courses",
      });
    }

    const pendingRequests = courseRequests.filter(r => r.status === "Bekliyor");
    if (pendingRequests.length > 0) {
      alerts.push({
        id: "pending-requests",
        level: "info",
        text: isCoordinator
          ? `${pendingRequests.length} katalog dışı ders talebi incelemenizi bekliyor.`
          : isChair
            ? `${pendingRequests.length} katalog dışı ders talebi koordinatör incelemesi bekliyor.`
            : `${pendingRequests.length} katalog dışı ders talebiniz inceleniyor.`,
        targetView: "courses",
      });
    }

    // 4. Canlı yönerge kural uyarıları (yürürlükteki sürüme göre otomatik ön kontrol + son kontrol sonucu)
    const failedEvaluated = ruleResult.filter(r => !r.passed && (r.warning || r.unavailable));
    if (failedEvaluated.length > 0) {
      for (const item of failedEvaluated) {
        alerts.push({
          id: `eval-${item.metric}`,
          level: "danger",
          text: `${METRIC_LABELS[item.metric] ?? item.metric}: ${item.warning ?? item.unavailable}`,
          targetView: "rules",
        });
      }
  } else {
    const activeVersion = [...ruleVersions]
      .filter(v => v.program === student.program && new Date(v.effectiveAt) <= new Date())
      .sort((a, b) => new Date(b.effectiveAt).getTime() - new Date(a.effectiveAt).getTime() || b.version - a.version)[0];

    if (activeVersion) {
      try {
        const parsed = JSON.parse(activeVersion.rules) as Array<{
          Metric?: string;
          metric?: string;
          Operator?: string;
          operator?: string;
          Threshold?: number;
          threshold?: number;
          Warning?: string;
          warning?: string;
        }>;
        const completedEcts = courseSummary?.completedEcts ?? 0;
        const completedCourses = courseSummary?.completedCourses ?? 0;
        const effectiveEmptyTerms = student.isFrozen ? 0 : (student.consecutiveEmptyTerms ?? 0);

        for (const r of parsed) {
          const m = r.Metric ?? r.metric ?? "";
          const op = r.Operator ?? r.operator ?? "Minimum";
          const th = r.Threshold ?? r.threshold;
          const warn = r.Warning ?? r.warning ?? "";
          if (typeof th !== "number") continue;

          let actual: number | null = null;
          if (m === "AnadalGano" && student.gano !== undefined) actual = student.gano;
          else if (m === "ProgramGano" && student.programGano !== undefined) actual = student.programGano;
          else if (m === "TamamlananAkts") actual = completedEcts;
          else if (m === "TamamlananDersSayisi") actual = completedCourses;
          else if (m === "UstUsteBosDonemSayisi") actual = effectiveEmptyTerms;
          else if (m === "AnadalGanoIhlalSayisi" && student.anadalGanoViolations !== undefined) actual = student.anadalGanoViolations;
          else if (m === "ProgramGanoDusukDonemSayisi" && student.programGanoLowTerms !== undefined) actual = student.programGanoLowTerms;
          else if (m === "EkSureDonemSayisi" && student.extraTermsUsed !== undefined) actual = student.extraTermsUsed;
          else if (m === "AnadalMezunOlduMu" && student.isMajorGraduated !== undefined) actual = student.isMajorGraduated ? 1 : 0;

          if (actual !== null) {
            const ok = op === "Minimum" ? actual >= th : actual <= th;
            if (!ok) {
              alerts.push({
                id: `auto-rule-${m}`,
                level: m.includes("Ihlal") || m.includes("Dusuk") || m.includes("BosDonem") ? "danger" : "warning",
                text: `${METRIC_LABELS[m] ?? m} (${actual} / eşik ${op === "Minimum" ? "≥" : "≤"} ${th}): ${warn}`,
                targetView: "rules",
              });
            }
          }
        }
      } catch {
        // ignore malformed JSON
      }
    }
  }

  return alerts;
}

export function NotificationsBell({
  alerts,
  onNavigate,
}: {
  alerts: AlertItem[];
  onNavigate?: (view: PortalView, studentId?: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label={`Bildirimler (${alerts.length})`}
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:border-[#ffc90d] hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc90d]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {alerts.length > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white shadow-sm ring-2 ring-[#0e1d3f]">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Bildirimler ve Sistem Uyarıları"
          className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white text-[#1e293b] shadow-xl sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <span className="text-xs font-bold text-[#0d2d5e]">
              Bildirimler ve Uyarılar ({alerts.length})
            </span>
            <span className="text-[11px] text-[#64748b]">
              Nihai karar koordinatördedir
            </span>
          </div>

          <div className="max-h-96 overflow-y-auto p-3">
            {alerts.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Bekleyen bildirim veya acil sistem uyarısı bulunmuyor.</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {alerts.map(alert => {
                  const style =
                    alert.level === "danger"
                      ? "border-red-200 bg-red-50 text-red-900"
                      : alert.level === "warning"
                        ? "border-amber-200 bg-amber-50 text-amber-950"
                        : "border-[#1c458b]/20 bg-[#1c458b]/5 text-[#0d2d5e]";
                  const Icon =
                    alert.id === "unread-messages"
                      ? Mail
                      : alert.level === "danger"
                        ? ShieldAlert
                        : alert.level === "warning"
                          ? AlertTriangle
                          : FileWarning;

                  return (
                    <li key={alert.id} className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${style}`}>
                      <div className="flex items-start gap-2">
                        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="font-medium leading-relaxed">{alert.text}</span>
                      </div>
                      {alert.targetView && onNavigate && (
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(alert.targetView!, alert.studentId);
                            setOpen(false);
                          }}
                          className="shrink-0 cursor-pointer font-bold underline underline-offset-2 hover:opacity-80"
                        >
                          Aç
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function NotificationsBanner(props: NotificationsBannerProps) {
  const { onNavigate } = props;
  if (!props.student) return null;
  const alerts = buildPortalAlerts(props);

  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-medium text-emerald-900">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>Bekleyen bildirim veya acil sistem uyarısı bulunmuyor.</span>
      </div>
    );
  }

  return (
    <section
      aria-label="Bildirimler ve Sistem Uyarıları"
      className="rounded-xl border border-[#ffc90d]/70 bg-white p-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#1c458b]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-[#0d2d5e]">
            Bildirimler ve Sistem Uyarıları ({alerts.length})
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[#64748b]">
          Sistem uyarır, nihai kararı koordinatör verir.
        </span>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {alerts.map(alert => {
          const style =
            alert.level === "danger"
              ? "border-red-200 bg-red-50 text-red-900"
              : alert.level === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-[#1c458b]/20 bg-[#1c458b]/5 text-[#0d2d5e]";
          const Icon =
            alert.id === "unread-messages"
              ? Mail
              : alert.level === "danger"
                ? ShieldAlert
                : alert.level === "warning"
                  ? AlertTriangle
                  : FileWarning;

          return (
            <li key={alert.id} className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${style}`}>
              <div className="flex items-start gap-2">
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-medium leading-relaxed">{alert.text}</span>
              </div>
              {alert.targetView && onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(alert.targetView!)}
                  className="shrink-0 cursor-pointer font-bold underline underline-offset-2 hover:opacity-80"
                >
                  Aç
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
