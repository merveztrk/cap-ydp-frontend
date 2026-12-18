"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, Printer, Search, X } from "lucide-react";
import { CatalogManager } from "@/components/CatalogManager";
import { ContactInfoModal } from "@/components/ContactInfoModal";
import { GpaEntryModal } from "@/components/GpaEntryModal";
import { CsvImportPanel } from "@/components/CsvImportPanel";
import { DirectiveVersionsPanel } from "@/components/DirectiveVersionsPanel";
import { DocumentArchiveSection } from "@/components/DocumentArchiveSection";
import { GradeDraftPayload, GradeEntrySection } from "@/components/GradeEntrySection";
import { MessagingSection } from "@/components/MessagingSection";
import {
  GlobalAlertSummaryItem,
  NotificationsBell,
  PortalView,
  buildGlobalPortalAlerts,
  buildPortalAlerts,
} from "@/components/NotificationsBanner";
import { PasswordModal } from "@/components/PasswordModal";
import { PortalMenuGrid } from "@/components/PortalMenuGrid";
import { PrintableFormsModal } from "@/components/PrintableFormsModal";
import { ProtocolSection } from "@/components/ProtocolSection";
import { SelcukFooter, SelcukHeader } from "@/components/SelcukBrand";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_RECORD_TYPE_LABELS,
  AuditEntry,
  CatalogCourse,
  CourseRecord,
  CourseRequestItem,
  CourseSummary,
  CsvImportResult,
  DOCUMENT_STATUS_LABELS,
  GradeScale,
  DocumentItem,
  EEM_BM_PROTOCOL_PRESET,
  METRIC_LABELS,
  Message,
  PROGRAM_LABELS,
  ProtocolProgressResponse,
  ProtocolVersionItem,
  RuleEvaluationItem,
  RuleHistoryItem,
  RuleVersionItem,
  STUDENT_STATUS_LABELS,
  SessionUser,
  Student,
  getStatusBadgeClass,
} from "@/lib/types";

const API_BASE = "";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1e293b] placeholder:text-slate-400 transition-colors focus:border-[#1c458b] focus:outline-none focus:ring-2 focus:ring-[#1c458b]/20";

const primaryButtonClass =
  "cursor-pointer rounded-lg bg-[#1c458b] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0d2d5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c458b] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "cursor-pointer rounded-lg border border-[#1c458b]/30 bg-white px-4 py-2 text-sm font-semibold text-[#1c458b] transition-colors hover:border-[#1c458b] hover:bg-[#1c458b]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c458b] disabled:cursor-not-allowed disabled:opacity-60";

const PORTAL_DISCLAIMER =
  "T.C. Selçuk Üniversitesi ÇAP & YDP Akademik Takip Portalı. Belgeler özel depoda sürüm geçmişiyle saklanır; tüm akademik işlemler değiştirilemez denetim kaydına yazılır.";

async function readMessage(response: Response): Promise<string> {
  const fallbackError =
    response.status === 401
      ? "Oturum süreniz doldu. Lütfen sayfayı yenileyip tekrar giriş yapın."
      : response.status === 403
        ? "Bu işlem için yetkiniz bulunmuyor."
        : `İstek başarısız (HTTP ${response.status}).`;
  const text = await response.text();
  if (!text) return response.ok ? "" : fallbackError;
  try {
    const body: unknown = JSON.parse(text);
    if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
      return body.message;
    }
  } catch {
    return text;
  }
  return response.ok ? "" : fallbackError;
}

export default function AcademicPortal() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [systemInitialized, setSystemInitialized] = useState<boolean>(true);
  const [student, setStudent] = useState<Student | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [catalog, setCatalog] = useState<CatalogCourse[]>([]);
  const [records, setRecords] = useState<CourseRecord[]>([]);
  const [courseSummary, setCourseSummary] = useState<CourseSummary | null>(null);
  const [protocols, setProtocols] = useState<ProtocolVersionItem[]>([]);
  const [protocolProgress, setProtocolProgress] = useState<ProtocolProgressResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [courseRequests, setCourseRequests] = useState<CourseRequestItem[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [ruleVersions, setRuleVersions] = useState<RuleVersionItem[]>([]);
  const [ruleHistory, setRuleHistory] = useState<RuleHistoryItem[]>([]);
  const [ruleResult, setRuleResult] = useState<RuleEvaluationItem[]>([]);
  const [globalAlertsSummary, setGlobalAlertsSummary] = useState<GlobalAlertSummaryItem[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [activeView, setActiveView] = useState<PortalView>("home");
  const [busy, setBusy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showSetup, setShowSetup] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [printableFormOpen, setPrintableFormOpen] = useState(false);
  const [gpaModalOpen, setGpaModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentProgramFilter, setStudentProgramFilter] = useState<"ALL" | "CAP" | "YDP">("ALL");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!error) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setError("");
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [error]);

  const [studentForm, setStudentForm] = useState({
    studentNumber: "", firstName: "", lastName: "", email: "", majorDepartment: "",
    program: "CAP", admissionTerm: "", majorGpa: "", temporaryPassword: ""
  });
  const [staffForm, setStaffForm] = useState({ email: "", temporaryPassword: "", role: "BOLUM_BASKANI" });
  const [courseForm, setCourseForm] = useState({
    courseId: "", protocolItemId: "", academicYear: "", term: "Güz", status: "Planlandı", grade: "",
    midtermScore: "", finalScore: "", gradeMode: "scores" as "scores" | "letter",
    attempt: "1", reason: "", historicalEntry: false
  });
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);
  const [editRecordForm, setEditRecordForm] = useState({
    academicYear: "", term: "Güz", status: "Planlandı", grade: "",
    midtermScore: "", finalScore: "", reviewStatus: "Onaylandı", reason: ""
  });
  const [gradeScale, setGradeScale] = useState<GradeScale | null>(null);
  const [courseRequestForm, setCourseRequestForm] = useState({ courseCode: "", description: "" });
  const [advisingForm, setAdvisingForm] = useState({
    majorGpa: "",
    programGpa: "",
    gpaSource: "",
    privateNote: "",
    consecutiveEmptyTerms: "0",
    anadalGanoViolations: "0",
    programGanoLowTerms: "0",
    extraTermsUsed: "0",
    isFrozen: false,
    isMajorGraduated: false,
    reason: ""
  });
  const [decisionForm, setDecisionForm] = useState({ decision: "Mezun", reason: "" });
  const [catalogForm, setCatalogForm] = useState({ code: "", name: "", ects: "5", credits: "", curriculumYear: "" });

  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers);
    if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (init.method && init.method !== "GET") {
      const csrfResponse = await fetch(`${API_BASE}/api/auth/csrf`, { credentials: "include" });
      if (!csrfResponse.ok) throw new Error(await readMessage(csrfResponse));
      const csrfBody = await csrfResponse.json() as { token: string };
      headers.set("X-CSRF-TOKEN", csrfBody.token);
    }
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: "include"
    });
    if (!response.ok) throw new Error(await readMessage(response));
    return response;
  }, []);

  const refreshCatalog = useCallback(async (includeInactive: boolean) => {
    const response = await request(`/api/academic/catalog?includeInactive=${includeInactive ? "true" : "false"}`);
    setCatalog(await response.json() as CatalogCourse[]);
  }, [request]);

  const refreshStudentBundle = useCallback(async (studentId: number, activeUser: SessionUser) => {
    const isCoord = activeUser.roles.includes("KOORDINATOR");
    const isChairUser = activeUser.roles.includes("BOLUM_BASKANI");

    const [coursesRes, docsRes, reqsRes, historyRes, protoProgressRes] = await Promise.all([
      request(`/api/academic/students/${studentId}/courses`),
      request(`/api/academic/documents?studentId=${studentId}`),
      request(`/api/academic/students/${studentId}/course-requests`),
      request(`/api/academic/students/${studentId}/rules/history`),
      request(`/api/academic/students/${studentId}/protocol-progress`)
    ]);

    const coursesBody = await coursesRes.json() as { records: CourseRecord[]; summary: CourseSummary };
    setRecords(coursesBody.records);
    setCourseSummary(coursesBody.summary);
    setDocuments(await docsRes.json() as DocumentItem[]);
    setCourseRequests(await reqsRes.json() as CourseRequestItem[]);
    setRuleHistory(await historyRes.json() as RuleHistoryItem[]);
    setProtocolProgress(await protoProgressRes.json() as ProtocolProgressResponse);
    setRuleResult([]);

    if (!isChairUser) {
      const msgRes = await request(`/api/academic/students/${studentId}/messages`);
      setMessages(await msgRes.json() as Message[]);
    }

    if (isCoord) {
      const advRes = await request(`/api/academic/students/${studentId}/advising-data`);
      const adv = await advRes.json() as {
        majorGpa: number | null;
        programGpa: number | null;
        gpaSource: string | null;
        privateNote: string | null;
        consecutiveEmptyTerms: number;
        anadalGanoViolations: number;
        programGanoLowTerms: number;
        isFrozen: boolean;
        isMajorGraduated: boolean;
        extraTermsUsed: number;
      };
      setAdvisingForm({
        majorGpa: adv.majorGpa !== null ? String(adv.majorGpa) : "",
        programGpa: adv.programGpa !== null ? String(adv.programGpa) : "",
        gpaSource: adv.gpaSource ?? "",
        privateNote: adv.privateNote ?? "",
        consecutiveEmptyTerms: String(adv.consecutiveEmptyTerms ?? 0),
        anadalGanoViolations: String(adv.anadalGanoViolations ?? 0),
        programGanoLowTerms: String(adv.programGanoLowTerms ?? 0),
        extraTermsUsed: String(adv.extraTermsUsed ?? 0),
        isFrozen: Boolean(adv.isFrozen),
        isMajorGraduated: Boolean(adv.isMajorGraduated),
        reason: ""
      });
    }
  }, [request]);

  const refreshMessages = useCallback(async (studentId: number) => {
    const response = await request(`/api/academic/students/${studentId}/messages`);
    setMessages(await response.json() as Message[]);
  }, [request]);

  const loadDashboard = useCallback(async (activeUser: SessionUser) => {
    setError("");
    const isCoord = activeUser.roles.includes("KOORDINATOR");
    await refreshCatalog(isCoord);

    const [rulesRes, protocolsRes, scaleRes] = await Promise.all([
      request("/api/academic/rules"),
      request("/api/academic/protocols"),
      request("/api/academic/grade-scale")
    ]);
    setRuleVersions(await rulesRes.json() as RuleVersionItem[]);
    setProtocols(await protocolsRes.json() as ProtocolVersionItem[]);
    setGradeScale(await scaleRes.json() as GradeScale);

    if (activeUser.roles.includes("OGRENCI")) {
      const response = await request("/api/academic/me/student");
      const profile = await response.json() as Student;
      setStudent(profile);
      setSelectedStudentId(profile.id);
      await refreshStudentBundle(profile.id, activeUser);
      return;
    }

    const studentResponse = await request("/api/academic/students");
    const studentList = await studentResponse.json() as Student[];
    setStudents(studentList);
    setSelectedStudentId(null);
    try {
      const summaryRes = await request("/api/academic/alerts-summary");
      setGlobalAlertsSummary(await summaryRes.json() as GlobalAlertSummaryItem[]);
    } catch {
      const fallbackSummary = await Promise.all(
        studentList.map(async item => {
          try {
            const [cRes, dRes] = await Promise.all([
              request(`/api/academic/students/${item.id}/courses`),
              request(`/api/documents?studentId=${item.id}`)
            ]);
            const cBody = await cRes.json() as { summary?: CourseSummary };
            const dBody = await dRes.json() as DocumentItem[];
            return {
              studentId: item.id,
              studentNumber: item.studentNumber,
              studentName: item.fullName,
              pendingCourses: cBody.summary?.pendingRecords ?? 0,
              pendingDocuments: dBody.filter(d => d.status === "Bekliyor" && d.hasFile).length,
              pendingRequests: 0
            };
          } catch {
            return null;
          }
        })
      );
      setGlobalAlertsSummary(
        fallbackSummary.filter((x): x is GlobalAlertSummaryItem =>
          x !== null && (x.pendingCourses > 0 || x.pendingDocuments > 0 || x.pendingRequests > 0)
        )
      );
    }
    if (activeUser.roles.includes("BOLUM_BASKANI")) {
      const auditResponse = await request("/api/academic/audit");
      setAudit(await auditResponse.json() as AuditEntry[]);
    }
  }, [refreshCatalog, refreshStudentBundle, request]);

  useEffect(() => {
    let cancelled = false;
    const restoreSession = async () => {
      try {
        const [meRes, setupRes] = await Promise.all([
          fetch(`${API_BASE}/api/auth/me`, { credentials: "include" }),
          fetch(`${API_BASE}/api/auth/setup-status`, { credentials: "include" })
        ]);
        if (setupRes.ok && !cancelled) {
          const statusBody = await setupRes.json() as { initialized: boolean };
          setSystemInitialized(statusBody.initialized);
        }
        if (!meRes.ok) return;
        const activeUser = await meRes.json() as SessionUser;
        if (cancelled) return;
        setUser(activeUser);
        await loadDashboard(activeUser);
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Veriler yüklenemedi.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    };
    void restoreSession();
    return () => { cancelled = true; };
  }, [loadDashboard]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const activeUser = await response.json() as SessionUser;
      setUser(activeUser);
      setLoginPassword("");
      await loadDashboard(activeUser);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Giriş yapılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const setupCoordinator = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await request("/api/auth/setup", {
        method: "POST",
        headers: { "X-Setup-Key": setupKey },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      setNotice(await readMessage(response) || "İlk koordinatör hesabı oluşturuldu. Şimdi giriş yapabilirsiniz.");
      setShowSetup(false);
      setSystemInitialized(true);
      setLoginPassword("");
      setSetupKey("");
    } catch (setupError) {
      setError(setupError instanceof Error ? setupError.message : "Kurulum yapılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const signOut = async () => {
    try {
      await request("/api/auth/logout", { method: "POST" });
      setUser(null);
      setActiveView("home");
      setStudentSearch("");
      setStudentProgramFilter("ALL");
      setStudent(null);
      setStudents([]);
      setRecords([]);
      setDocuments([]);
      setCourseRequests([]);
      setMessages([]);
      setAudit([]);
      setRuleHistory([]);
      setRuleResult([]);
      setGlobalAlertsSummary([]);
      setProtocols([]);
      setProtocolProgress(null);
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : "Oturum kapatılamadı.");
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await request("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setNotice(await readMessage(response) || "Parolanız güncellendi.");
      if (user?.roles.includes("OGRENCI") && student && !student.secondaryEmail) {
        setContactModalOpen(true);
      }
      return true;
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "Parola değiştirilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const saveStudentContact = async (secondaryEmail: string, phone: string): Promise<boolean> => {
    if (!user) return false;
    const isStud = user.roles.includes("OGRENCI");
    const targetId = isStud ? student?.id : selectedStudentId;
    if (!targetId) return false;

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const endpoint = isStud ? "/api/academic/me/contact" : `/api/academic/students/${targetId}/contact`;
      const response = await request(endpoint, {
        method: "PUT",
        body: JSON.stringify({ secondaryEmail, phone: phone || null })
      });
      const updated = await response.json() as { secondaryEmail: string | null; phone: string | null; message?: string };
      if (isStud) {
        setStudent(prev => prev ? { ...prev, secondaryEmail: updated.secondaryEmail, phone: updated.phone } : prev);
      } else {
        setStudents(prev => prev.map(item =>
          item.id === targetId ? { ...item, secondaryEmail: updated.secondaryEmail, phone: updated.phone } : item
        ));
      }
      setNotice(updated.message || "İletişim bilgileri kaydedildi.");
      return true;
    } catch (contactError) {
      setError(contactError instanceof Error ? contactError.message : "İletişim bilgileri kaydedilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const saveMyGpa = async (majorGpa: number | null): Promise<boolean> => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await request("/api/academic/me/gpa", {
        method: "PUT",
        body: JSON.stringify({ majorGpa })
      });
      const updated = await response.json() as { gano: number | null; ganoSource: string | null; message?: string };
      setStudent(prev => prev ? { ...prev, gano: updated.gano, ganoSource: updated.ganoSource } : prev);
      setNotice(updated.message || "Anadal GANO bilginiz kaydedildi.");
      return true;
    } catch (gpaError) {
      setError(gpaError instanceof Error ? gpaError.message : "GANO bilgisi kaydedilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const createStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request("/api/academic/students", {
        method: "POST",
        body: JSON.stringify({ ...studentForm, majorGpa: Number(studentForm.majorGpa) })
      });
      setStudentForm({
        studentNumber: "", firstName: "", lastName: "", email: "", majorDepartment: "",
        program: "CAP", admissionTerm: "", majorGpa: "", temporaryPassword: ""
      });
      setNotice("Öğrenci kaydı ve hesabı oluşturuldu.");
      if (user) await loadDashboard(user);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Öğrenci eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const createStaffAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await request("/api/academic/accounts", {
        method: "POST",
        body: JSON.stringify(staffForm)
      });
      const createdRole = staffForm.role === "KOORDINATOR" ? "Koordinatör" : "Salt okunur bölüm başkanı";
      setStaffForm({ email: "", temporaryPassword: "", role: "BOLUM_BASKANI" });
      setNotice(`${createdRole} hesabı oluşturuldu.`);
    } catch (accountError) {
      setError(accountError instanceof Error ? accountError.message : "Hesap oluşturulamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const addCourseRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/courses`, {
        method: "POST",
        body: JSON.stringify({
          courseId: Number(courseForm.courseId),
          protocolItemId: courseForm.protocolItemId ? Number(courseForm.protocolItemId) : null,
          academicYear: courseForm.academicYear,
          term: courseForm.term,
          status: courseForm.status,
          attempt: Number(courseForm.attempt),
          grade: courseForm.gradeMode === "letter" ? (courseForm.grade || null) : null,
          midtermScore: courseForm.gradeMode === "scores" && courseForm.midtermScore !== "" ? Number(courseForm.midtermScore) : null,
          finalScore: courseForm.gradeMode === "scores" && courseForm.finalScore !== "" ? Number(courseForm.finalScore) : null,
          reason: courseForm.reason || null,
          historicalEntry: courseForm.historicalEntry,
          recordType: courseForm.status === "Planlandı" ? "Plan" : "Dönem Kaydı"
        })
      });
      setNotice(user.roles.includes("KOORDINATOR") || courseForm.historicalEntry
        ? "Ders kaydı eklendi."
        : "Ders kaydı koordinatör onayına gönderildi.");
      setCourseForm({ ...courseForm, courseId: "", protocolItemId: "", grade: "", midtermScore: "", finalScore: "", reason: "" });
      await refreshStudentBundle(selectedStudentId, user);
    } catch (recordError) {
      setError(recordError instanceof Error ? recordError.message : "Ders kaydı eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const saveBulkGrades = async (entries: GradeDraftPayload[], reason: string) => {
    if (selectedStudentId === null || !user) return false;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await request(`/api/academic/students/${selectedStudentId}/grade-entry`, {
        method: "POST",
        body: JSON.stringify({ entries, reason: reason || null })
      });
      const body = await response.json() as { saved: number };
      await refreshStudentBundle(selectedStudentId, user);
      setNotice(`${body.saved} dersin notu kaydedildi; harf notları otomatik hesaplandı.`);
      return true;
    } catch (gradeError) {
      setError(gradeError instanceof Error ? gradeError.message : "Notlar kaydedilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const syncProtocolCatalog = async (protocolId: number) => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const response = await request(`/api/academic/protocols/${protocolId}/sync-catalog`, { method: "POST" });
      const body = await response.json() as { message: string };
      await refreshCatalog(false);
      setNotice(body.message);
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "Protokol dersleri kataloğa aktarılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const reviewRecord = async (recordId: number, status: string) => {
    if (selectedStudentId === null || !user) return;
    const reason = status === "Onaylandı" ? null : window.prompt(`${status} gerekçesi`);
    if (status !== "Onaylandı" && !reason?.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await request(`/api/academic/courses/${recordId}/review`, {
        method: "POST",
        body: JSON.stringify({ status, reason })
      });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice(`Ders kaydı ${status.toLocaleLowerCase("tr-TR")}.`);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Kayıt incelenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEditRecord = (record: CourseRecord) => {
    setEditingRecordId(record.id);
    setEditRecordForm({
      academicYear: record.academicYear,
      term: record.term,
      status: record.status,
      grade: record.gradeEntryMode === "HarfNotu" ? (record.grade ?? "") : "",
      midtermScore: record.midtermScore === null ? "" : String(record.midtermScore),
      finalScore: record.finalScore === null ? "" : String(record.finalScore),
      reviewStatus: record.reviewStatus === "Bekliyor" ? "Onaylandı" : record.reviewStatus,
      reason: ""
    });
  };

  const submitEditRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingRecordId === null || selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/courses/${editingRecordId}`, {
        method: "PUT",
        body: JSON.stringify({
          academicYear: editRecordForm.academicYear,
          term: editRecordForm.term,
          status: editRecordForm.status,
          grade: editRecordForm.grade || null,
          midtermScore: editRecordForm.midtermScore !== "" ? Number(editRecordForm.midtermScore) : null,
          finalScore: editRecordForm.finalScore !== "" ? Number(editRecordForm.finalScore) : null,
          reviewStatus: editRecordForm.reviewStatus,
          reason: editRecordForm.reason
        })
      });
      setEditingRecordId(null);
      await refreshStudentBundle(selectedStudentId, user);
      setNotice("Ders kaydı gerekçesiyle güncellendi.");
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : "Ders kaydı güncellenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const submitCourseRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/course-requests`, {
        method: "POST",
        body: JSON.stringify(courseRequestForm)
      });
      setCourseRequestForm({ courseCode: "", description: "" });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice("Katalog dışı ders talebiniz koordinatöre iletildi.");
    } catch (reqError) {
      setError(reqError instanceof Error ? reqError.message : "Ders talebi gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const reviewCourseRequest = async (requestId: number, status: "Onaylandı" | "Reddedildi") => {
    if (selectedStudentId === null || !user) return;
    const reason = window.prompt(`Ders talebi ${status.toLocaleLowerCase("tr-TR")} gerekçesi`);
    if (!reason?.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await request(`/api/academic/course-requests/${requestId}/review`, {
        method: "POST",
        body: JSON.stringify({ status, reason: reason.trim() })
      });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice(`Ders talebi ${status.toLocaleLowerCase("tr-TR")}.`);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Ders talebi incelenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const uploadDocument = async (formData: FormData): Promise<boolean> => {
    if (selectedStudentId === null || !user) return false;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/documents`, {
        method: "POST",
        body: formData
      });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice(user.roles.includes("KOORDINATOR")
        ? "Belge öğrenci arşivine onaylı olarak eklendi."
        : "Belge yüklendi ve koordinatör onayına sunuldu.");
      return true;
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Belge yüklenemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const requestStudentDocument = async (payload: {
    documentType: string;
    academicYear: string;
    term: string;
    reason: string;
  }): Promise<boolean> => {
    if (selectedStudentId === null || !user) return false;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/documents/request`, {
        method: "POST",
        body: JSON.stringify({
          documentType: payload.documentType,
          academicYear: payload.academicYear || null,
          term: payload.term || null,
          reason: payload.reason
        })
      });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice("Öğrenciden ek belge talebi oluşturuldu.");
      return true;
    } catch (reqError) {
      setError(reqError instanceof Error ? reqError.message : "Ek belge talebi oluşturulamadı.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const reviewDocument = async (documentId: number, status: "Onaylandı" | "Reddedildi" | "YenidenYukleme") => {
    if (selectedStudentId === null || !user) return;
    const reason = status === "Onaylandı" ? null : window.prompt(`${DOCUMENT_STATUS_LABELS[status] ?? status} gerekçesi`);
    if (status !== "Onaylandı" && !reason?.trim()) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/documents/${documentId}/review`, {
        method: "POST",
        body: JSON.stringify({ status, reason })
      });
      await refreshStudentBundle(selectedStudentId, user);
      setNotice(`Belge durumu güncellendi: ${DOCUMENT_STATUS_LABELS[status] ?? status}.`);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Belge incelenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadDocument = async (documentId: number, fileName: string) => {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/academic/documents/${documentId}/download`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error(await readMessage(response));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName || `belge-${documentId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Belge indirilemedi.");
    }
  };

  const sendMessage = async (content: string, attachmentDocumentId: number | null): Promise<boolean> => {
    if (selectedStudentId === null) return false;
    setSubmitting(true);
    setError("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/messages`, {
        method: "POST",
        body: JSON.stringify({ content, attachmentDocumentId })
      });
      await refreshMessages(selectedStudentId);
      return true;
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Mesaj gönderilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const markMessageRead = async (messageId: number) => {
    try {
      await request(`/api/academic/messages/${messageId}/read`, { method: "POST" });
      if (selectedStudentId !== null) await refreshMessages(selectedStudentId);
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Mesaj okundu olarak işaretlenemedi.");
    }
  };

  const saveAdvisingData = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/advising-data`, {
        method: "PUT",
        body: JSON.stringify({
          majorGpa: advisingForm.majorGpa ? Number(advisingForm.majorGpa) : null,
          programGpa: advisingForm.programGpa ? Number(advisingForm.programGpa) : null,
          gpaSource: advisingForm.gpaSource || null,
          privateNote: advisingForm.privateNote || null,
          consecutiveEmptyTerms: advisingForm.consecutiveEmptyTerms ? Number(advisingForm.consecutiveEmptyTerms) : 0,
          anadalGanoViolations: advisingForm.anadalGanoViolations ? Number(advisingForm.anadalGanoViolations) : 0,
          programGanoLowTerms: advisingForm.programGanoLowTerms ? Number(advisingForm.programGanoLowTerms) : 0,
          extraTermsUsed: advisingForm.extraTermsUsed ? Number(advisingForm.extraTermsUsed) : 0,
          isFrozen: advisingForm.isFrozen,
          isMajorGraduated: advisingForm.isMajorGraduated,
          reason: advisingForm.reason || null
        })
      });
      setNotice("Koordinatör notu, GANO ve akademik durum bilgileri kaydedildi.");
      setAdvisingForm({ ...advisingForm, reason: "" });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Öğrenci bilgisi kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const saveDecision = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedStudentId === null) return;
    setSubmitting(true);
    setError("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/decision`, {
        method: "POST", body: JSON.stringify(decisionForm)
      });
      setNotice("Öğrenci kararı gerekçesiyle kaydedildi.");
      setDecisionForm({ ...decisionForm, reason: "" });
      if (user) await loadDashboard(user);
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Karar kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const addCatalogCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await request("/api/academic/catalog", {
        method: "POST",
        body: JSON.stringify({
          code: catalogForm.code,
          name: catalogForm.name,
          ects: Number(catalogForm.ects),
          credits: catalogForm.credits ? Number(catalogForm.credits) : null,
          curriculumYear: catalogForm.curriculumYear ? Number(catalogForm.curriculumYear) : null
        })
      });
      setCatalogForm({ code: "", name: "", ects: "5", credits: "", curriculumYear: "" });
      await refreshCatalog(true);
      setNotice("Ders kataloğa eklendi.");
    } catch (catalogError) {
      setError(catalogError instanceof Error ? catalogError.message : "Ders eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateCatalogCourse = async (
    courseId: number,
    payload: {
      code: string;
      name: string;
      ects: number;
      credits: number | null;
      curriculumYear: number | null;
      reason: string;
    },
  ): Promise<boolean> => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/catalog/${courseId}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      await refreshCatalog(true);
      setNotice("Katalog dersi güncellendi.");
      return true;
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Katalog dersi güncellenemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deactivateCatalogCourse = async (courseId: number, courseCode: string) => {
    const reason = window.prompt(`${courseCode} dersini pasife alma gerekçesi`);
    if (!reason?.trim()) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/catalog/${courseId}`, {
        method: "DELETE",
        body: JSON.stringify({ reason: reason.trim() })
      });
      await refreshCatalog(true);
      setNotice(`${courseCode} dersi pasife alındı. Geçmiş öğrenci kayıtları korundu.`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Ders pasife alınamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const importCsv = async (kind: "catalog" | "students" | "records", file: File): Promise<CsvImportResult | null> => {
    if (!user) return null;
    setSubmitting(true);
    setError("");
    setNotice("");
    const endpointMap = {
      catalog: "/api/academic/import/catalog-csv",
      students: "/api/academic/import/students-csv",
      records: "/api/academic/import/course-records-csv"
    };
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await request(endpointMap[kind], {
        method: "POST",
        body: formData
      });
      const result = await response.json() as CsvImportResult;
      await loadDashboard(user);
      setNotice(`Toplu CSV aktarımı tamamlandı (${result.added} eklendi).`);
      return result;
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : "CSV aktarımı başarısız oldu.");
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const assignProtocol = async (protocolId: number) => {
    if (selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/academic/students/${selectedStudentId}/protocol`, {
        method: "POST",
        body: JSON.stringify({ protocolId, reason: "Koordinatör tarafından protokol sürümü atandı." })
      });
      await loadDashboard(user);
      setNotice("Protokol sürümü öğrenciye atandı.");
    } catch (assignError) {
      setError(assignError instanceof Error ? assignError.message : "Protokol atanamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const createProtocol = async (payload: {
    program: string;
    majorDepartment: string;
    targetDepartment: string;
    title: string;
    authority: string;
    effectiveAt: string;
    makeActive: boolean;
    items: Array<{
      order: number;
      itemType: string;
      courseCode: string;
      courseName: string;
      ects: number;
      semester: number | null;
      footnoteNo?: number | null;
      footnoteRule?: string | null;
      exemptMajorCourseCode?: string | null;
      exemptTargetCourseCode?: string | null;
    }>;
  }): Promise<boolean> => {
    if (!user) return false;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await request("/api/academic/protocols", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      await loadDashboard(user);
      setNotice("Protokol sürümü kaydedildi. Önceki sürümler arşivde korundu.");
      return true;
    } catch (protoError) {
      setError(protoError instanceof Error ? protoError.message : "Protokol sürümü kaydedilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const createRuleVersion = async (payload: {
    program: string;
    authority: string;
    effectiveAt: string;
    rules: Array<{ metric: string; operator: string; threshold: number; warning: string }>;
  }): Promise<boolean> => {
    setSubmitting(true);
    setError("");
    try {
      await request("/api/academic/rules", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      const rulesRes = await request("/api/academic/rules");
      setRuleVersions(await rulesRes.json() as RuleVersionItem[]);
      setNotice("Yönerge sürümü kaydedildi. Eski sürümler ve kontroller korunur.");
      return true;
    } catch (ruleError) {
      setError(ruleError instanceof Error ? ruleError.message : "Yönerge sürümü kaydedilemedi.");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const uploadDirectivePdf = async (versionId: number, file: File) => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      await request(`/api/academic/rules/${versionId}/pdf`, {
        method: "POST",
        body: formData
      });
      const rulesRes = await request("/api/academic/rules");
      setRuleVersions(await rulesRes.json() as RuleVersionItem[]);
      setNotice("Yönerge sürümüne resmi PDF eklendi.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Yönerge PDF'i yüklenemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  const downloadDirectivePdf = async (versionId: number, fileName: string) => {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/academic/rules/${versionId}/pdf`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error(await readMessage(response));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName || `yonerge-v${versionId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Yönerge PDF'i indirilemedi.");
    }
  };

  const evaluateRules = async () => {
    if (selectedStudentId === null || !user) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await request(`/api/academic/students/${selectedStudentId}/rules/evaluate`, { method: "POST" });
      const result = await response.json() as { rules: RuleEvaluationItem[] };
      setRuleResult(result.rules);
      const historyRes = await request(`/api/academic/students/${selectedStudentId}/rules/history`);
      setRuleHistory(await historyRes.json() as RuleHistoryItem[]);
    } catch (ruleError) {
      setError(ruleError instanceof Error ? ruleError.message : "Kural denetimi yapılamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  const isCoordinator = user?.roles.includes("KOORDINATOR") ?? false;
  const isStudent = user?.roles.includes("OGRENCI") ?? false;
  const isChair = user?.roles.includes("BOLUM_BASKANI") ?? false;
  const roleLabel = isCoordinator ? "Koordinatör" : isChair ? "Bölüm Başkanı (Salt Okunur)" : "Öğrenci";

  if (busy) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f8fafc]">
        <SelcukHeader />
        <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12" role="status">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-8 py-7 text-center shadow-xs">
            <Image
              src="/selcuk/logo_tr_small.png"
              alt="Selçuk Üniversitesi Arması"
              width={56}
              height={56}
              className="h-14 w-14 animate-pulse rounded-full"
            />
            <p className="text-sm font-semibold text-[#0d2d5e]">Oturum kontrol ediliyor…</p>
          </div>
        </main>
        <SelcukFooter />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f8fafc]">
        <SelcukHeader />
        <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#eef2f8] via-[#f8fafc] to-[#f8fafc] px-4 py-10">
          <section className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md">
            <div className="border-b-4 border-[#ffc90d] bg-gradient-to-r from-[#0e1d3f] via-[#153165] to-[#1c458b] px-6 py-5 text-white">
              <div className="flex items-center gap-3.5">
                <Image
                  src="/selcuk/logo_tr_small.png"
                  alt="Selçuk Üniversitesi Resmi Arması"
                  width={56}
                  height={56}
                  priority
                  className="h-14 w-14 shrink-0 rounded-full bg-white p-0.5 shadow-sm"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#ffc90d]">
                    T.C. Selçuk Üniversitesi
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold tracking-tight text-white">
                    ÇAP · YDP Akademik Takip
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <div className="mb-5">
                <h3 className="text-base font-bold text-[#0d2d5e]">
                  {showSetup && !systemInitialized ? "İlk Koordinatör Kurulumu" : "Portal Girişi"}
                </h3>
              </div>

              {error && (
                <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
                  {notice}
                </p>
              )}

              <form className="space-y-4" onSubmit={showSetup && !systemInitialized ? setupCoordinator : signIn}>
                <label className="block text-sm font-medium text-[#334155]">
                  E-posta
                  <input
                    autoComplete="username"
                    required
                    type="email"
                    value={loginEmail}
                    onChange={event => setLoginEmail(event.target.value)}
                    className={`mt-1.5 ${inputClass}`}
                  />
                </label>
                <label className="block text-sm font-medium text-[#334155]">
                  {showSetup && !systemInitialized ? "İlk koordinatör parolası" : "Parola"}
                  <input
                    autoComplete={showSetup && !systemInitialized ? "new-password" : "current-password"}
                    required
                    type="password"
                    value={loginPassword}
                    onChange={event => setLoginPassword(event.target.value)}
                    className={`mt-1.5 ${inputClass}`}
                  />
                </label>
                {showSetup && !systemInitialized && (
                  <label className="block text-sm font-medium text-[#334155]">
                    Kurulum anahtarı
                    <input
                      required
                      type="password"
                      value={setupKey}
                      onChange={event => setSetupKey(event.target.value)}
                      className={`mt-1.5 ${inputClass}`}
                    />
                  </label>
                )}
                <button disabled={submitting} className={`w-full py-2.5 ${primaryButtonClass}`}>
                  {submitting ? "İşleniyor…" : showSetup && !systemInitialized ? "Koordinatör hesabını oluştur" : "Giriş yap"}
                </button>
              </form>

              {!systemInitialized && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => { setShowSetup(!showSetup); setError(""); }}
                    className="cursor-pointer text-sm font-medium text-[#1c458b] underline decoration-[#ffc90d] decoration-2 underline-offset-4 transition-colors hover:text-[#0d2d5e]"
                  >
                    {showSetup ? "Giriş ekranına dön" : "İlk koordinatör kurulumu"}
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>
        <SelcukFooter />
      </div>
    );
  }

  const selectedStudent = isStudent ? student : students.find(item => item.id === selectedStudentId) ?? null;
  const activeCatalog = catalog.filter(item => item.active);
  const filteredCatalog = activeCatalog.filter(item => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return true;
    return item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
  });
  const normalizedStudentSearch = studentSearch.trim().toLocaleLowerCase("tr-TR");
  const filteredStudents = students.filter(item => {
    if (studentProgramFilter !== "ALL" && item.program !== studentProgramFilter) return false;
    if (!normalizedStudentSearch) return true;
    return (
      item.fullName.toLocaleLowerCase("tr-TR").includes(normalizedStudentSearch) ||
      item.studentNumber.toLocaleLowerCase("tr-TR").includes(normalizedStudentSearch)
    );
  });

  const completedEcts = courseSummary?.completedEcts ?? 0;
  const completedCredits = courseSummary?.completedCredits ?? 0;
  const completedCourses = courseSummary?.completedCourses ?? 0;
  const pendingRecordsCount = courseSummary?.pendingRecords ?? records.filter(r => r.reviewStatus === "Bekliyor").length;

  const studentProgramVersions = selectedStudent
    ? ruleVersions.filter(v => v.program === selectedStudent.program && new Date(v.effectiveAt) <= new Date())
    : [];
  const latestVersion = studentProgramVersions[0] ?? null;
  let targetMinEcts: number | null = null;
  let targetMinCourses: number | null = null;
  if (latestVersion) {
    try {
      const parsed = JSON.parse(latestVersion.rules) as Array<{ Metric?: string; metric?: string; Operator?: string; operator?: string; Threshold?: number; threshold?: number }>;
      for (const r of parsed) {
        const m = r.Metric ?? r.metric;
        const op = r.Operator ?? r.operator;
        const th = r.Threshold ?? r.threshold;
        if (m === "TamamlananAkts" && op === "Minimum" && typeof th === "number") targetMinEcts = th;
        if (m === "TamamlananDersSayisi" && op === "Minimum" && typeof th === "number") targetMinCourses = th;
      }
    } catch {
      // ignore malformed JSON
    }
  }

  // Ders ekleme formundaki vize/final için harf notu önizlemesi; hesabın kaynağı backend'dir.
  const addFormGradePreview = (() => {
    if (!gradeScale || courseForm.gradeMode !== "scores") return null;
    if (courseForm.midtermScore === "" || courseForm.finalScore === "") return null;
    const midterm = Number(courseForm.midtermScore);
    const final = Number(courseForm.finalScore);
    if (!Number.isFinite(midterm) || !Number.isFinite(final)) return null;
    if (midterm < 0 || midterm > 100 || final < 0 || final > 100) return null;
    const score = midterm * gradeScale.midtermWeight + final * gradeScale.finalWeight;
    const rounded = Math.min(100, Math.max(0, Math.round(score)));
    const band = gradeScale.bands.find(item => rounded >= item.minScore && rounded <= item.maxScore);
    if (!band) return null;
    return band.letter;
  })();

  const needsTranscriptForGrade =
    isStudent && (courseForm.status === "Geçti" || courseForm.status === "Kaldı");
  const hasTranscriptForFormTerm = Boolean(
    courseForm.academicYear.trim() &&
      documents.some(
        doc =>
          doc.documentType === "DonemSonuTranskript" &&
          doc.academicYear === courseForm.academicYear.trim() &&
          doc.term === courseForm.term &&
          doc.hasFile &&
          (doc.status === "Onaylandı" || doc.status === "Bekliyor"),
      ),
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <div className={printableFormOpen ? "flex min-h-screen flex-col print:hidden" : "flex min-h-screen flex-col"}>
        <SelcukHeader
          userEmail={user.email}
          displayName={isStudent ? (selectedStudent?.fullName ?? user.email.split("@")[0]) : roleLabel}
          roleLabel={roleLabel}
          showRoleInMenu={isCoordinator || isChair}
          isReadOnly={isChair}
          notificationsSlot={
            <NotificationsBell
              alerts={
                selectedStudent
                  ? buildPortalAlerts({
                      student: selectedStudent,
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
                    })
                  : buildGlobalPortalAlerts(globalAlertsSummary, isCoordinator, isChair)
              }
              onNavigate={async (view, targetStudentId) => {
                if (targetStudentId && user && selectedStudentId !== targetStudentId) {
                  setSelectedStudentId(targetStudentId);
                  setEditingRecordId(null);
                  setError("");
                  try {
                    await refreshStudentBundle(targetStudentId, user);
                  } catch (loadError) {
                    setError(loadError instanceof Error ? loadError.message : "Öğrenci verileri yüklenemedi.");
                  }
                }
                setActiveView(view);
              }}
            />
          }
          onEditContact={isStudent && selectedStudent ? () => setContactModalOpen(true) : undefined}
          onChangePassword={() => setPasswordModalOpen(true)}
          onSignOut={signOut}
        />

        <PasswordModal
          open={passwordModalOpen}
          submitting={submitting}
          inputClass={inputClass}
          primaryButtonClass={primaryButtonClass}
          onClose={() => setPasswordModalOpen(false)}
          onSubmit={changePassword}
        />

        {/* Öğrenci özet kartı (yalnızca öğrenci rolünde) */}
        {isStudent && selectedStudent && (
          <div className="mx-auto mt-5 w-full max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 border-l-4 border-l-[#ffc90d] bg-white px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                <span className="font-bold text-[#0d2d5e]">{selectedStudent.fullName}</span>
                <span className="text-slate-300">·</span>
                <span className="font-medium text-[#475569]">{selectedStudent.studentNumber}</span>
                <span className="rounded-md bg-[#1c458b] px-2.5 py-0.5 text-xs font-semibold text-white">
                  {PROGRAM_LABELS[selectedStudent.program] ?? selectedStudent.program}
                </span>
                <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(selectedStudent.status)}`}>
                  {STUDENT_STATUS_LABELS[selectedStudent.status] ?? selectedStudent.status}
                </span>
                <span className="text-xs text-[#64748b]">Kabul: {selectedStudent.admissionTerm}</span>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-[#64748b]">
                  <strong className="font-semibold text-[#334155]">Anadal GANO:</strong>{" "}
                  {selectedStudent.gano != null
                    ? selectedStudent.gano.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : "—"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setContactModalOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#1c458b] hover:text-[#1c458b]"
                >
                  <span>İletişim / Profil</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGpaModalOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:border-[#1c458b] hover:text-[#1c458b]"
                >
                  <span>{selectedStudent.gano != null ? "GANO Bilgimi Güncelle" : "GANO Bilgimi Gir"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintableFormOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1c458b]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#1c458b] transition-colors hover:border-[#1c458b] hover:bg-[#1c458b]/5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resmi Formlar</span>
                </button>
              </div>
            </div>
            {selectedStudent.secondaryEmail ? (
              <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-[#475569]">
                <strong>İletişim:</strong> {selectedStudent.email} · İkinci E-posta: {selectedStudent.secondaryEmail}
                {selectedStudent.phone ? ` · Tel: ${selectedStudent.phone}` : ""}
              </p>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950" role="status">
                <span>
                  <strong>İletişim Bilgilerinizi Tamamlayın:</strong> Size okul e-postası dışında ulaşılabilmesi için ikinci e-posta adresinizi eklemeniz zorunludur (telefon isteğe bağlıdır).
                </span>
                <button
                  type="button"
                  onClick={() => setContactModalOpen(true)}
                  className="cursor-pointer rounded-lg bg-[#1c458b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0d2d5e]"
                >
                  İletişim Bilgilerini Tamamla
                </button>
              </div>
            )}
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
          {error && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1628]/45 p-4"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="portal-error-title"
              onClick={() => setError("")}
            >
              <div
                className="w-full max-w-md overflow-hidden rounded-2xl border border-red-200 bg-white shadow-2xl"
                onClick={event => event.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-red-100 bg-red-50 px-5 py-3.5">
                  <div className="flex items-center gap-2 text-red-800">
                    <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <h2 id="portal-error-title" className="text-sm font-bold">
                      İşlem Uyarısı
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError("")}
                    aria-label="Uyarıyı kapat"
                    className="cursor-pointer rounded-md p-1 text-red-700 hover:bg-red-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="px-5 py-4">
                  <p className="text-sm leading-relaxed text-[#1e293b]">{error}</p>
                </div>
                <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setError("")}
                    className="cursor-pointer rounded-lg bg-[#1c458b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0d2d5e]"
                  >
                    Tamam
                  </button>
                </div>
              </div>
            </div>
          )}
          {notice && (
            <div
              className="fixed left-1/2 top-20 z-40 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 shadow-lg"
              role="status"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{notice}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Bildirimi kapat"
                className="cursor-pointer rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {activeView === "home" && (
            <PortalMenuGrid
              isCoordinator={isCoordinator}
              isStudent={isStudent}
              isChair={isChair}
              hasSelectedStudent={Boolean(selectedStudent)}
              pendingCoursesCount={pendingRecordsCount}
              pendingDocsCount={documents.filter(d => d.status === "Bekliyor").length}
              reuploadDocsCount={documents.filter(d => d.status === "YenidenYukleme").length}
              unreadMessagesCount={messages.filter(m => !m.isFromCurrentUser && (isStudent ? !m.readByStudent : !m.readByCoordinator)).length}
              ruleVersionsCount={ruleVersions.length}
              auditCount={audit.length}
              onSelectView={setActiveView}
              onOpenForms={() => setActiveView("forms")}
            />
          )}

          {activeView !== "home" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveView("home")}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#1c458b]/30 bg-[#1c458b]/5 px-3.5 py-2 text-sm font-semibold text-[#0d2d5e] transition-colors hover:bg-[#1c458b] hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Ana Menüye Dön
                </button>
                <span className="text-sm font-bold text-[#0d2d5e]">
                  {{
                    home: "Ana Menü",
                    coordinator: "Koordinatör Yönetim Paneli",
                    courses: isStudent ? "Derslerim ve İlerleme Takibi" : "Dersler ve İlerleme Takibi",
                    protocol: "ÇAP / YDP Protokolü ve Müfredat",
                    documents: "Belge ve Transkript Arşivi",
                    messages: "Koordinatör–Öğrenci Yazışması",
                    rules: "Yönerge Kuralları ve Akademik Karar",
                    audit: "İşlem Geçmişi (Denetim Kaydı)",
                    forms: "Resmi Form Çıktıları"
                  }[activeView]}
                </span>
              </div>
            </div>
          )}

          {activeView === "coordinator" && isCoordinator && (
            <section id="koordinator-paneli" className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0d2d5e]">Koordinatör Yönetim Paneli</h2>
              </div>

              <form onSubmit={createStudent} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <h3 className="text-sm font-bold text-[#0d2d5e] sm:col-span-2 lg:col-span-4">Yeni Öğrenci Kaydı</h3>
                <input required maxLength={20} placeholder="Öğrenci numarası" value={studentForm.studentNumber} onChange={event => setStudentForm({ ...studentForm, studentNumber: event.target.value })} className={inputClass} />
                <input required maxLength={50} placeholder="Ad" value={studentForm.firstName} onChange={event => setStudentForm({ ...studentForm, firstName: event.target.value })} className={inputClass} />
                <input required maxLength={50} placeholder="Soyad" value={studentForm.lastName} onChange={event => setStudentForm({ ...studentForm, lastName: event.target.value })} className={inputClass} />
                <input required type="email" placeholder="Okul e-postası" value={studentForm.email} onChange={event => setStudentForm({ ...studentForm, email: event.target.value })} className={inputClass} />
                <input required placeholder="Anadal bölümü" value={studentForm.majorDepartment} onChange={event => setStudentForm({ ...studentForm, majorDepartment: event.target.value })} className={inputClass} />
                <input required type="number" min="0" max="4" step="0.01" placeholder="Anadal GANO (0-4)" value={studentForm.majorGpa} onChange={event => setStudentForm({ ...studentForm, majorGpa: event.target.value })} className={inputClass} />
                <select value={studentForm.program} onChange={event => setStudentForm({ ...studentForm, program: event.target.value })} className={inputClass}>
                  <option value="CAP">ÇAP</option><option value="YDP">YDP</option>
                </select>
                <input required placeholder="Kabul dönemi (ör. 2025-2026 Güz)" value={studentForm.admissionTerm} onChange={event => setStudentForm({ ...studentForm, admissionTerm: event.target.value })} className={inputClass} />
                <input required minLength={12} type="password" placeholder="Geçici parola (min. 12)" value={studentForm.temporaryPassword} onChange={event => setStudentForm({ ...studentForm, temporaryPassword: event.target.value })} className={inputClass} />
                <button disabled={submitting} className={primaryButtonClass}>Öğrenci hesabını aç</button>
              </form>

              <form onSubmit={createStaffAccount} className="mt-5 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <h3 className="text-sm font-bold text-[#0d2d5e] sm:col-span-2 lg:col-span-4">Yetkili Hesap Aç (Bölüm Başkanı / Koordinatör)</h3>
                <input required type="email" placeholder="Kurumsal e-posta" value={staffForm.email} onChange={event => setStaffForm({ ...staffForm, email: event.target.value })} className={inputClass} />
                <input required minLength={12} type="password" placeholder="Geçici parola (min. 12)" value={staffForm.temporaryPassword} onChange={event => setStaffForm({ ...staffForm, temporaryPassword: event.target.value })} className={inputClass} />
                <select value={staffForm.role} onChange={event => setStaffForm({ ...staffForm, role: event.target.value })} className={inputClass}>
                  <option value="BOLUM_BASKANI">Bölüm Başkanı (Salt Okunur)</option>
                  <option value="KOORDINATOR">Koordinatör</option>
                </select>
                <button disabled={submitting} className={secondaryButtonClass}>Yetkili hesabı aç</button>
              </form>

              <form onSubmit={addCatalogCourse} className="mt-5 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-6">
                <h3 className="text-sm font-bold text-[#0d2d5e] sm:col-span-2 lg:col-span-6">Ders kataloğuna ders ekle</h3>
                <input required maxLength={20} placeholder="Ders kodu" value={catalogForm.code} onChange={event => setCatalogForm({ ...catalogForm, code: event.target.value })} className={inputClass} />
                <input required maxLength={100} placeholder="Ders adı" value={catalogForm.name} onChange={event => setCatalogForm({ ...catalogForm, name: event.target.value })} className={`lg:col-span-2 ${inputClass}`} />
                <input required type="number" min="1" max="60" placeholder="AKTS" value={catalogForm.ects} onChange={event => setCatalogForm({ ...catalogForm, ects: event.target.value })} className={inputClass} />
                <input type="number" min="0" max="30" placeholder="Kredi (isteğe bağlı)" value={catalogForm.credits} onChange={event => setCatalogForm({ ...catalogForm, credits: event.target.value })} className={inputClass} />
                <button disabled={submitting} className={secondaryButtonClass}>Kataloğa ekle</button>
              </form>

              <CatalogManager
                catalog={catalog}
                submitting={submitting}
                inputClass={inputClass}
                primaryButtonClass={primaryButtonClass}
                secondaryButtonClass={secondaryButtonClass}
                onUpdateCourse={updateCatalogCourse}
                onDeactivateCourse={deactivateCatalogCourse}
                onSeedBmCatalog={async () => {
                  const baseCourses = EEM_BM_PROTOCOL_PRESET.items
                    .filter(item => item.courseCode.trim().length > 0)
                    .map(item => ({ code: item.courseCode.trim(), name: item.courseName.trim(), ects: item.ects }));
                  const electiveExamples = [
                    { code: "3301561", name: "SİNYAL İŞLEME", ects: 4 },
                    { code: "3301568", name: "VERİ MADENCİLİĞİ", ects: 4 },
                    { code: "3301663", name: "GÖMÜLÜ SİSTEMLER", ects: 4 },
                    { code: "3301665", name: "ROBOTİK", ects: 4 },
                    { code: "3301770", name: "VERİ İLETİŞİM TEKNİKLERİ", ects: 4 },
                  ];
                  const allRows = [...baseCourses, ...electiveExamples];
                  const csv = ["code,name,ects", ...allRows.map(r => `${r.code},"${r.name}",${r.ects}`)].join("\n");
                  const file = new File([csv], "bm-ornek-dersler.csv", { type: "text/csv" });
                  const result = await importCsv("catalog", file);
                  if (result) {
                    setNotice(`Bilgisayar Mühendisliği dersleri işlendi: ${result.added} eklendi, ${result.skipped} mevcut olduğu için atlandı.`);
                  }
                }}
              />

              <CsvImportPanel
                submitting={submitting}
                secondaryButtonClass={secondaryButtonClass}
                onImportCsv={importCsv}
              />
            </section>
          )}

          {activeView === "courses" && selectedStudent && (
          <section id="ders-takibi" className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[#0d2d5e]">Öğrenci Ders ve İlerleme Takibi</h2>
                </div>
                <p className="mt-2 text-sm text-[#475569]">
                  {selectedStudent.fullName} · {selectedStudent.studentNumber} · {PROGRAM_LABELS[selectedStudent.program] ?? selectedStudent.program} · Kabul: {selectedStudent.admissionTerm}
                </p>
                {!isStudent && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#64748b]">
                    <span>Okul: {selectedStudent.email}</span>
                    <span>·</span>
                    <span>İkinci E-posta: {selectedStudent.secondaryEmail ?? "Girilmedi"}</span>
                    <span>·</span>
                    <span>Tel: {selectedStudent.phone ?? "Girilmedi"}</span>
                    {isCoordinator && (
                      <button
                        type="button"
                        onClick={() => setContactModalOpen(true)}
                        className="cursor-pointer font-semibold text-[#1c458b] underline underline-offset-2 hover:text-[#0d2d5e]"
                      >
                        İletişim Düzenle
                      </button>
                    )}
                  </div>
                )}
              </div>
              {!isStudent && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Program türüne göre filtrele"
                    value={studentProgramFilter}
                    onChange={event => setStudentProgramFilter(event.target.value as "ALL" | "CAP" | "YDP")}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1e293b] focus:border-[#1c458b] focus:outline-none focus:ring-2 focus:ring-[#1c458b]/20"
                  >
                    <option value="ALL">Tümü ({students.length})</option>
                    <option value="CAP">ÇAP</option>
                    <option value="YDP">YDP</option>
                  </select>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Ad, soyad veya numara ile öğrenci ara"
                      placeholder="Ad, soyad veya no ara…"
                      value={studentSearch}
                      onChange={event => setStudentSearch(event.target.value)}
                      className="w-44 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs text-[#1e293b] focus:border-[#1c458b] focus:outline-none focus:ring-2 focus:ring-[#1c458b]/20"
                    />
                  </div>
                  <select
                    aria-label="Öğrenci değiştir"
                    value={selectedStudentId ?? ""}
                    onChange={async event => {
                      const raw = event.target.value;
                      if (!raw) return;
                      const id = Number(raw);
                      setSelectedStudentId(id);
                      setEditingRecordId(null);
                      setError("");
                      try {
                        if (user) await refreshStudentBundle(id, user);
                      } catch (loadError) {
                        setError(loadError instanceof Error ? loadError.message : "Öğrenci verileri yüklenemedi.");
                      }
                    }}
                    className="min-w-52 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1e293b] focus:border-[#1c458b] focus:outline-none focus:ring-2 focus:ring-[#1c458b]/20"
                  >
                    {selectedStudent && !filteredStudents.some(item => item.id === selectedStudent.id) && (
                      <option value={selectedStudent.id}>
                        {selectedStudent.studentNumber} · {selectedStudent.fullName}
                      </option>
                    )}
                    {filteredStudents.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.studentNumber} · {item.fullName} ({PROGRAM_LABELS[item.program] ?? item.program})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {selectedStudent && (
              <>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                    <span className="block text-emerald-700">Onaylı Tamamlanan</span>
                    <strong className="text-base font-bold">{completedEcts} AKTS</strong>
                    <span className="ml-1.5 text-emerald-800">({completedCourses} ders{completedCredits > 0 ? ` · ${completedCredits} Kr` : ""})</span>
                  </div>
                  <div className="rounded-lg border border-[#1c458b]/20 bg-[#1c458b]/5 px-3.5 py-2.5 text-xs text-[#0d2d5e]">
                    <span className="block text-[#475569]">Kalan / Hedef (Yönerge &amp; Protokol)</span>
                    <strong className="text-base font-bold">
                      {protocolProgress?.summary
                        ? `${protocolProgress.summary.remainingEcts} AKTS kaldı`
                        : targetMinEcts !== null
                          ? `${Math.max(0, targetMinEcts - completedEcts)} AKTS kaldı`
                          : targetMinCourses !== null
                            ? `${Math.max(0, targetMinCourses - completedCourses)} ders kaldı`
                            : "Hedef henüz tanımlanmadı"}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#334155]">
                    <span className="block text-[#64748b]">Planlanan / Alınan Ders</span>
                    <strong className="text-base font-bold">
                      {courseSummary?.plannedCourses ?? 0} plan · {courseSummary?.activeCourses ?? 0} alınan
                    </strong>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                    <span className="block text-amber-700">Onay Bekleyen İşlem</span>
                    <strong className="text-base font-bold">{pendingRecordsCount} ders kaydı</strong>
                  </div>
                </div>

                {!isChair && (
                  <form onSubmit={addCourseRecord} className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-[#0d2d5e]">Ders Planı / Dönem Kaydı / Not Ekle</h3>
                      {isCoordinator && protocolProgress?.protocol && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void syncProtocolCatalog(protocolProgress.protocol!.id)}
                          className="cursor-pointer rounded-lg border border-[#1c458b]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#1c458b] transition-colors hover:border-[#1c458b] hover:bg-[#1c458b]/5 disabled:cursor-not-allowed disabled:opacity-60"
                          title="Protokoldeki ders kodlarını ders kataloğuna ekler; böylece dersler aşağıdaki açılır listeden seçilebilir."
                        >
                          Protokol derslerini kataloğa aktar
                        </button>
                      )}
                      <div className="relative min-w-60">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <input
                          type="search"
                          placeholder="Ders kodu veya adıyla filtrele…"
                          value={catalogSearch}
                          onChange={event => setCatalogSearch(event.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-[#1e293b] focus:border-[#1c458b] focus:outline-none"
                        />
                      </div>
                    </div>

                    <label className="text-sm font-medium text-[#334155]">Katalog dersi
                      <select required value={courseForm.courseId} onChange={event => setCourseForm({ ...courseForm, courseId: event.target.value })} className={`mt-1 ${inputClass}`}>
                        <option value="">Ders seçin ({filteredCatalog.length})</option>
                        {filteredCatalog.map(item => <option key={item.id} value={item.id}>{item.code} · {item.name} ({item.ects} AKTS)</option>)}
                      </select>
                    </label>
                    <input required pattern="\d{4}-\d{4}" placeholder="Akademik yıl (2025-2026)" value={courseForm.academicYear} onChange={event => setCourseForm({ ...courseForm, academicYear: event.target.value })} className={`self-end ${inputClass}`} />
                    <select value={courseForm.term} onChange={event => setCourseForm({ ...courseForm, term: event.target.value })} className={`self-end ${inputClass}`}>
                      <option>Güz</option><option>Bahar</option><option>Yaz</option>
                    </select>
                    <select value={courseForm.status} onChange={event => setCourseForm({ ...courseForm, status: event.target.value })} className={`self-end ${inputClass}`}>
                      <option>Planlandı</option>
                      <option>Alındı</option>
                      <option>Geçti</option>
                      <option>Kaldı</option>
                      <option>Muaf</option>
                      {isCoordinator && <option>Çıkarıldı</option>}
                    </select>
                    {protocolProgress?.items && protocolProgress.items.length > 0 && (
                      <label className="text-xs font-medium text-[#334155] sm:col-span-2">
                        Protokol satırı / seçmeli yuva eşleşmesi (isteğe bağlı)
                        <select
                          value={courseForm.protocolItemId}
                          onChange={event => setCourseForm({ ...courseForm, protocolItemId: event.target.value })}
                          className={`mt-1 ${inputClass}`}
                        >
                          <option value="">Otomatik kod eşleşmesi</option>
                          {protocolProgress.items.map(item => (
                            <option key={item.id} value={item.id}>
                              #{item.order} · {item.courseCode ?? "Seçmeli Yuva"} · {item.courseName} ({item.ects} AKTS)
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {isCoordinator && courseForm.status !== "Muaf" && courseForm.status !== "Çıkarıldı" && (
                      <div className="sm:col-span-2 lg:col-span-4 rounded-lg border border-slate-200 bg-white p-3">
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">Not girişi</span>
                          <label className="flex items-center gap-1.5 text-sm text-[#334155]">
                            <input
                              type="radio" name="gradeMode" checked={courseForm.gradeMode === "scores"}
                              onChange={() => setCourseForm({ ...courseForm, gradeMode: "scores", grade: "" })}
                              className="h-3.5 w-3.5 accent-[#1c458b]"
                            />
                            Vize / final gir (harf notu hesaplansın)
                          </label>
                          <label className="flex items-center gap-1.5 text-sm text-[#334155]">
                            <input
                              type="radio" name="gradeMode" checked={courseForm.gradeMode === "letter"}
                              onChange={() => setCourseForm({ ...courseForm, gradeMode: "letter", midtermScore: "", finalScore: "" })}
                              className="h-3.5 w-3.5 accent-[#1c458b]"
                            />
                            Harf notunu transkriptten gir
                          </label>
                        </div>

                        {courseForm.gradeMode === "scores" ? (
                          <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                            <label className="text-xs font-medium text-[#334155]">Vize notu (0-100)
                              <input type="number" min="0" max="100" step="0.01" placeholder="Boş bırakılabilir" value={courseForm.midtermScore}
                                onChange={event => setCourseForm({ ...courseForm, midtermScore: event.target.value })} className={`mt-1 ${inputClass}`} />
                            </label>
                            <label className="text-xs font-medium text-[#334155]">Final notu (0-100)
                              <input type="number" min="0" max="100" step="0.01" placeholder="Boş bırakılabilir" value={courseForm.finalScore}
                                onChange={event => setCourseForm({ ...courseForm, finalScore: event.target.value })} className={`mt-1 ${inputClass}`} />
                            </label>
                            <div className="self-end rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#334155]">
                              <span className="block text-[#64748b]">Oluşacak harf notu</span>
                              <strong className="text-sm">{addFormGradePreview}</strong>
                            </div>
                          </div>
                        ) : (
                          <label className="mt-2.5 block max-w-xs text-xs font-medium text-[#334155]">Harf notu
                            <select value={courseForm.grade} onChange={event => setCourseForm({ ...courseForm, grade: event.target.value })} className={`mt-1 ${inputClass}`}>
                              <option value="">Seçin</option>
                              {gradeScale?.bands.map(band => (
                                <option key={band.letter} value={band.letter}>
                                  {band.letter} · {band.description} ({band.minScore}-{band.maxScore})
                                </option>
                              ))}
                              {gradeScale?.manualMarks.map(mark => (
                                <option key={mark.letter} value={mark.letter}>{mark.letter} · {mark.description}</option>
                              ))}
                            </select>
                          </label>
                        )}
                      </div>
                    )}
                    {!isCoordinator && (courseForm.status === "Geçti" || courseForm.status === "Kaldı") && (
                      <input required maxLength={5} placeholder="Not (ör. AA, BA)" value={courseForm.grade} onChange={event => setCourseForm({ ...courseForm, grade: event.target.value })} className={`self-end ${inputClass}`} />
                    )}
                    <input required type="number" min="1" max="20" placeholder="Deneme no" value={courseForm.attempt} onChange={event => setCourseForm({ ...courseForm, attempt: event.target.value })} className={`self-end ${inputClass}`} />
                    {(courseForm.status === "Muaf" || isCoordinator) && (
                      <input required={courseForm.status === "Muaf"} maxLength={1000} placeholder={courseForm.status === "Muaf" ? "Muafiyet gerekçesi (ör. Dipnot no)" : "Değişiklik gerekçesi"} value={courseForm.reason} onChange={event => setCourseForm({ ...courseForm, reason: event.target.value })} className={`self-end ${inputClass}`} />
                    )}
                    {isCoordinator && (
                      <label className="flex items-center gap-2 self-end text-sm text-[#334155]">
                        <input type="checkbox" checked={courseForm.historicalEntry} onChange={event => setCourseForm({ ...courseForm, historicalEntry: event.target.checked })} className="h-4 w-4 accent-[#1c458b]" />
                        İlk kurulum geçmiş kaydı (hemen onayla)
                      </label>
                    )}
                    <button disabled={submitting || activeCatalog.length === 0} className={`self-end ${primaryButtonClass}`}>
                      {isCoordinator ? "Ders kaydını ekle" : "Onaya gönder"}
                    </button>

                    {needsTranscriptForGrade && (
                      <p className={`sm:col-span-2 lg:col-span-4 rounded-lg border px-3 py-2 text-xs ${hasTranscriptForFormTerm ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                        {hasTranscriptForFormTerm
                          ? `${courseForm.academicYear} ${courseForm.term} dönemi için ÇAP/YDP transkriptiniz arşivde mevcut; not kaydınızı onaya gönderebilirsiniz.`
                          : "Dönem sonu notu (Geçti/Kaldı) göndermeden önce aşağıdaki Belge ve Transkript Arşivi bölümünden ilgili akademik yıl ve dönemin ÇAP/YDP transkriptini yüklemelisiniz."}
                      </p>
                    )}
                  </form>
                )}

                {isCoordinator && editingRecordId !== null && (
                  <form onSubmit={submitEditRecord} className="mt-4 grid gap-3 rounded-xl border border-[#1c458b]/30 bg-[#1c458b]/5 p-4 sm:grid-cols-2 lg:grid-cols-8">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0d2d5e] sm:col-span-2 lg:col-span-8">
                      Ders Kaydını Düzelt / Listeden Çıkar (#{editingRecordId})
                    </p>
                    <input required pattern="\d{4}-\d{4}" value={editRecordForm.academicYear} onChange={event => setEditRecordForm({ ...editRecordForm, academicYear: event.target.value })} className={inputClass} />
                    <select value={editRecordForm.term} onChange={event => setEditRecordForm({ ...editRecordForm, term: event.target.value })} className={inputClass}>
                      <option>Güz</option><option>Bahar</option><option>Yaz</option>
                    </select>
                    <select value={editRecordForm.status} onChange={event => setEditRecordForm({ ...editRecordForm, status: event.target.value })} className={inputClass}>
                      <option>Planlandı</option><option>Alındı</option><option>Geçti</option><option>Kaldı</option><option>Muaf</option><option>Çıkarıldı</option>
                    </select>
                    <input type="number" min="0" max="100" step="0.01" placeholder="Vize" value={editRecordForm.midtermScore} onChange={event => setEditRecordForm({ ...editRecordForm, midtermScore: event.target.value, grade: "" })} className={inputClass} />
                    <input type="number" min="0" max="100" step="0.01" placeholder="Final" value={editRecordForm.finalScore} onChange={event => setEditRecordForm({ ...editRecordForm, finalScore: event.target.value, grade: "" })} className={inputClass} />
                    <input maxLength={5} placeholder="Harf notu (vize/final yoksa)" value={editRecordForm.grade} onChange={event => setEditRecordForm({ ...editRecordForm, grade: event.target.value, midtermScore: "", finalScore: "" })} className={inputClass} />
                    <select value={editRecordForm.reviewStatus} onChange={event => setEditRecordForm({ ...editRecordForm, reviewStatus: event.target.value })} className={inputClass}>
                      <option>Onaylandı</option><option>Reddedildi</option><option>İptal</option>
                    </select>
                    <input required maxLength={1000} placeholder="Düzeltme / çıkarma gerekçesi (zorunlu)" value={editRecordForm.reason} onChange={event => setEditRecordForm({ ...editRecordForm, reason: event.target.value })} className={`sm:col-span-2 lg:col-span-6 ${inputClass}`} />
                    <div className="flex gap-2 sm:col-span-2 lg:col-span-2">
                      <button disabled={submitting} className={`flex-1 ${primaryButtonClass}`}>Değişikliği kaydet</button>
                      <button type="button" onClick={() => setEditingRecordId(null)} className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#334155]">Vazgeç</button>
                    </div>
                  </form>
                )}

                <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full min-w-[1040px] text-left text-sm">
                    <thead className="border-b border-slate-200 bg-[#1c458b]/5 text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">
                      <tr>
                        <th className="p-3">Ders</th>
                        <th className="p-3">Dönem</th>
                        <th className="p-3">Deneme</th>
                        <th className="p-3">Vize</th>
                        <th className="p-3">Final</th>
                        <th className="p-3">Başarı</th>
                        <th className="p-3">Harf</th>
                        <th className="p-3">Durum</th>
                        <th className="p-3">İnceleme</th>
                        {isCoordinator && <th className="p-3">İşlem</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {records.map(record => (
                        <tr key={record.id} className="transition-colors hover:bg-slate-50/80">
                          <td className="p-3 font-medium text-[#1e293b]">
                            {record.code} · {record.name}
                            <span className="mt-0.5 block text-xs font-normal text-[#64748b]">
                              {record.ects} AKTS{record.credits ? ` · ${record.credits} Kr` : ""}{record.isHistoricalEntry ? " · geçmiş kayıt" : ""}
                            </span>
                          </td>
                          <td className="p-3 text-[#334155]">{record.academicYear} {record.term}</td>
                          <td className="p-3 text-[#334155]">{record.attempt}</td>
                          <td className="p-3 text-[#334155]">{record.midtermScore?.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) ?? "—"}</td>
                          <td className="p-3 text-[#334155]">{record.finalScore?.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) ?? "—"}</td>
                          <td className="p-3 text-[#334155]">{record.successScore?.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) ?? "—"}</td>
                          <td className="p-3 font-medium text-[#1e293b]">
                            {record.grade ?? (record.midtermScore !== null && record.finalScore === null
                              ? <span className="text-xs font-normal text-amber-700">devam ediyor</span>
                              : "—")}
                            {record.gradePoints !== null && (
                              <span className="mt-0.5 block text-xs font-normal text-[#64748b]">
                                {record.gradePoints.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} / 4,00
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-[#334155]">{record.status}</td>
                          <td className="p-3">
                            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(record.reviewStatus)}`}>
                              {record.reviewStatus}
                            </span>
                            {record.reason ? <span className="mt-1 block text-xs text-[#64748b]">{record.reason}</span> : null}
                          </td>
                          {isCoordinator && (
                            <td className="space-x-2.5 p-3 text-xs">
                              {record.reviewStatus === "Bekliyor" && (
                                <>
                                  <button disabled={submitting} onClick={() => void reviewRecord(record.id, "Onaylandı")} className="cursor-pointer font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900">Onayla</button>
                                  <button disabled={submitting} onClick={() => void reviewRecord(record.id, "Reddedildi")} className="cursor-pointer font-semibold text-red-700 underline underline-offset-2 hover:text-red-900">Reddet</button>
                                </>
                              )}
                              <button type="button" onClick={() => startEditRecord(record)} className="cursor-pointer font-semibold text-[#1c458b] underline underline-offset-2 hover:text-[#0d2d5e]">Düzelt / Çıkar</button>
                              {record.reviewStatus !== "İptal" && (
                                <button disabled={submitting} onClick={() => void reviewRecord(record.id, "İptal")} className="cursor-pointer font-semibold text-red-700 underline underline-offset-2 hover:text-red-900">İptal</button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                      {records.length === 0 && (
                        <tr>
                          <td colSpan={isCoordinator ? 11 : 10} className="p-6 text-center text-[#64748b]">
                            Henüz ders kaydı yok.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {isCoordinator && (
                  <div className="mt-6">
                    <GradeEntrySection
                      records={records}
                      summary={courseSummary}
                      scale={gradeScale}
                      submitting={submitting}
                      inputClass={inputClass}
                      primaryButtonClass={primaryButtonClass}
                      onSave={saveBulkGrades}
                    />
                  </div>
                )}

                {/* Katalog dışı ders talepleri */}
                <div className="mt-6 border-t border-slate-200 pt-5">
                  <h3 className="text-sm font-bold text-[#0d2d5e]">Katalog Dışı Ders Talepleri</h3>
                  {isStudent && (
                    <form onSubmit={submitCourseRequest} className="mt-3 grid gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:grid-cols-4">
                      <input
                        required
                        maxLength={20}
                        placeholder="Talep edilen ders kodu"
                        value={courseRequestForm.courseCode}
                        onChange={event => setCourseRequestForm({ ...courseRequestForm, courseCode: event.target.value })}
                        className={inputClass}
                      />
                      <input
                        required
                        maxLength={1000}
                        placeholder="Ders adı ve talep gerekçesi / açıklaması"
                        value={courseRequestForm.description}
                        onChange={event => setCourseRequestForm({ ...courseRequestForm, description: event.target.value })}
                        className={`sm:col-span-2 ${inputClass}`}
                      />
                      <button disabled={submitting} className={secondaryButtonClass}>Talep gönder</button>
                    </form>
                  )}

                  <div className="mt-3 space-y-2">
                    {courseRequests.map(req => (
                      <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm">
                        <div>
                          <span className="font-bold text-[#0d2d5e]">{req.courseCode}</span>
                          <span className="mx-2 text-slate-300">·</span>
                          <span className="text-[#334155]">{req.description}</span>
                          {req.reason && <p className="mt-0.5 text-xs text-[#64748b]">Karar gerekçesi: {req.reason}</p>}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(req.status)}`}>
                            {req.status}
                          </span>
                          {isCoordinator && req.status === "Bekliyor" && (
                            <>
                              <button type="button" disabled={submitting} onClick={() => void reviewCourseRequest(req.id, "Onaylandı")} className="cursor-pointer text-xs font-semibold text-emerald-700 underline">Onayla</button>
                              <button type="button" disabled={submitting} onClick={() => void reviewCourseRequest(req.id, "Reddedildi")} className="cursor-pointer text-xs font-semibold text-red-700 underline">Reddet</button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                    {courseRequests.length === 0 && (
                      <p className="text-xs text-[#64748b]">Katalog dışı ders talebi bulunmuyor.</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
          )}

          {!selectedStudent && !isStudent && (activeView === "courses" || activeView === "protocol" || activeView === "documents" || activeView === "messages" || activeView === "forms") && (
            <section className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0d2d5e]">
                  {isChair ? "Kayıtlarını İncelemek İstediğiniz Öğrenciyi Seçin" : "İşlem Yapılacak Öğrenciyi Seçin"}
                </h2>
              </div>
              {students.length === 0 ? (
                <div className="mt-4 text-center">
                  <p className="text-sm text-[#475569]">
                    Henüz kayıtlı öğrenci bulunmuyor. Önce yeni öğrenci eklemelisiniz.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => setActiveView("home")} className={secondaryButtonClass}>
                      Ana Menüye Dön
                    </button>
                    {isCoordinator && (
                      <button type="button" onClick={() => setActiveView("coordinator")} className={primaryButtonClass}>
                        Koordinatör Panelini Aç
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-3 text-sm text-[#475569]">
                    {isChair
                      ? "Kayıt geçmişini görüntülemek istediğiniz öğrenciyi program türüne göre filtreleyin veya ad, soyad, numara ile arayın."
                      : "Seçtiğiniz işlem için öğrenciyi program türüne göre filtreleyin veya ad, soyad, numara ile arayın."}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                      {([
                        { id: "ALL", label: `Tümü (${students.length})` },
                        { id: "CAP", label: "ÇAP" },
                        { id: "YDP", label: "Yandal (YDP)" },
                      ] as const).map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStudentProgramFilter(tab.id)}
                          className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                            studentProgramFilter === tab.id
                              ? "bg-[#1c458b] text-white shadow-xs"
                              : "text-[#475569] hover:text-[#0d2d5e]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    <div className="relative min-w-64 flex-1 sm:max-w-xs">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                      <input
                        type="search"
                        placeholder="Ad, soyad veya öğrenci no ile ara…"
                        value={studentSearch}
                        onChange={event => setStudentSearch(event.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-[#1e293b] focus:border-[#1c458b] focus:outline-none focus:ring-2 focus:ring-[#1c458b]/20"
                      />
                    </div>
                  </div>
                  {filteredStudents.length === 0 ? (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-[#64748b]">
                      <span>Arama veya program filtresine uygun öğrenci bulunamadı.</span>
                      <button
                        type="button"
                        onClick={() => {
                          setStudentSearch("");
                          setStudentProgramFilter("ALL");
                        }}
                        className={secondaryButtonClass}
                      >
                        Filtreyi Temizle
                      </button>
                    </div>
                  ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredStudents.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={async () => {
                          setSelectedStudentId(item.id);
                          setEditingRecordId(null);
                          setError("");
                          try {
                            if (user) await refreshStudentBundle(item.id, user);
                          } catch (loadError) {
                            setError(loadError instanceof Error ? loadError.message : "Öğrenci verileri yüklenemedi.");
                          }
                        }}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 text-left transition-all hover:border-[#1c458b] hover:bg-white hover:shadow-sm"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0d2d5e]">{item.fullName}</p>
                          <p className="mt-0.5 text-xs text-[#475569]">{item.studentNumber} · {item.admissionTerm}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="rounded-md bg-[#1c458b] px-2 py-0.5 text-[11px] font-semibold text-white">
                            {PROGRAM_LABELS[item.program] ?? item.program}
                          </span>
                          <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(item.status)}`}>
                            {STUDENT_STATUS_LABELS[item.status] ?? item.status}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                  )}
                </>
              )}
            </section>
          )}

          {activeView === "forms" && selectedStudent && (
            <section className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#0d2d5e]">
                    {selectedStudent.fullName} ({selectedStudent.studentNumber}) · Resmi Form Çıktıları
                  </h2>
                  <p className="mt-1 text-sm text-[#475569]">
                    Kabul ve Ders Protokol Formu, Ders Kayıt Formu ve Muafiyet Formunu önizleyip yazdırabilirsiniz.
                  </p>
                </div>
                <button type="button" onClick={() => setPrintableFormOpen(true)} className={primaryButtonClass}>
                  Form Penceresini Aç
                </button>
              </div>
            </section>
          )}

          {activeView === "protocol" && selectedStudent && (
            <ProtocolSection
              student={selectedStudent}
              progress={protocolProgress}
              protocols={protocols}
              isCoordinator={isCoordinator}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              secondaryButtonClass={secondaryButtonClass}
              onAssignProtocol={assignProtocol}
              onCreateProtocol={createProtocol}
            />
          )}

          {activeView === "documents" && selectedStudent && (
            <DocumentArchiveSection
              documents={documents}
              isCoordinator={isCoordinator}
              isStudent={isStudent}
              isChair={isChair}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              secondaryButtonClass={secondaryButtonClass}
              onUpload={uploadDocument}
              onRequestDocument={requestStudentDocument}
              onReviewDocument={reviewDocument}
              onDownloadDocument={downloadDocument}
              onClientError={setError}
            />
          )}

          {activeView === "messages" && selectedStudent && !isChair && (
            <MessagingSection
              messages={messages}
              documents={documents}
              isStudent={isStudent}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              onRefresh={() => refreshMessages(selectedStudent.id)}
              onSendMessage={sendMessage}
              onMarkRead={markMessageRead}
              onDownloadDocument={downloadDocument}
            />
          )}

          {activeView === "rules" && (
          <section id="yonerge-kurallari" className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0d2d5e]">Yönerge Kuralları, Uyarılar ve Akademik Karar</h2>
              </div>
              {selectedStudent && !isChair && (
                <button disabled={submitting} onClick={() => void evaluateRules()} className={secondaryButtonClass}>
                  Yönergeye göre kontrol et
                </button>
              )}
            </div>

            {selectedStudent && ruleResult.length > 0 && (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {ruleResult.map((result, index) => (
                  <div
                    key={`${result.metric}-${index}`}
                    className={`rounded-lg border p-3 text-sm ${
                      result.passed
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-amber-300 bg-amber-50 text-amber-950"
                    }`}
                  >
                    <p className="font-bold">{METRIC_LABELS[result.metric] ?? result.metric}</p>
                    <p className="mt-0.5 text-xs">
                      Mevcut: <strong>{result.actual ?? "Veri yok"}</strong> · Eşik: {result.operator === "Minimum" ? "≥" : "≤"} {result.threshold}
                    </p>
                    <p className="mt-1 text-xs font-semibold">
                      {result.passed ? "Uygun (kural sağlanıyor)" : result.warning ?? result.unavailable}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {selectedStudent && ruleHistory.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0d2d5e]">Geçmiş Yönerge Kontrol Kayıtları</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
                  {ruleHistory.slice(0, 5).map(item => (
                    <li key={item.id}>
                      <strong>Sürüm #{item.version} ({PROGRAM_LABELS[item.program] ?? item.program})</strong> · {item.authority} ·{" "}
                      <time>{new Date(item.evaluatedAt).toLocaleString("tr-TR")}</time>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <DirectiveVersionsPanel
              program={selectedStudent?.program ?? "CAP"}
              versions={ruleVersions}
              isCoordinator={isCoordinator}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              secondaryButtonClass={secondaryButtonClass}
              onCreateVersion={createRuleVersion}
              onUploadPdf={uploadDirectivePdf}
              onDownloadPdf={downloadDirectivePdf}
            />

            {selectedStudent && isCoordinator && (
                <div className="mt-5 grid gap-5 border-t border-slate-200 pt-5 lg:grid-cols-2">
                  <form onSubmit={saveAdvisingData} className="space-y-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                    <h3 className="text-sm font-bold text-[#0d2d5e]">GANO, Süre Durumu ve Koordinatör Özel Notu</h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="text-xs font-medium text-[#475569]">
                        Anadal GANO
                        <input type="number" min="0" max="4" step="0.01" placeholder="Örn. 3.15" value={advisingForm.majorGpa} onChange={event => setAdvisingForm({ ...advisingForm, majorGpa: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                      <label className="text-xs font-medium text-[#475569]">
                        ÇAP/YDP Program GANO (boşsa otomatik)
                        <input type="number" min="0" max="4" step="0.01" placeholder="Örn. 2.80" value={advisingForm.programGpa} onChange={event => setAdvisingForm({ ...advisingForm, programGpa: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                    </div>
                    <input maxLength={100} placeholder="GANO kaynağı (transkript, öğrenci işleri vb.)" value={advisingForm.gpaSource} onChange={event => setAdvisingForm({ ...advisingForm, gpaSource: event.target.value })} className={inputClass} />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="text-xs font-medium text-[#475569]">
                        Üst üste boş dönem
                        <input type="number" min="0" max="20" value={advisingForm.consecutiveEmptyTerms} onChange={event => setAdvisingForm({ ...advisingForm, consecutiveEmptyTerms: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                      <label className="text-xs font-medium text-[#475569]">
                        Anadal GANO sınır düşüşü
                        <input type="number" min="0" max="20" value={advisingForm.anadalGanoViolations} onChange={event => setAdvisingForm({ ...advisingForm, anadalGanoViolations: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                      <label className="text-xs font-medium text-[#475569]">
                        YDP 2,00 altı dönem
                        <input type="number" min="0" max="20" value={advisingForm.programGanoLowTerms} onChange={event => setAdvisingForm({ ...advisingForm, programGanoLowTerms: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                      <label className="text-xs font-medium text-[#475569]">
                        Kullanılan ek süre (yarıyıl)
                        <input type="number" min="0" max="20" value={advisingForm.extraTermsUsed} onChange={event => setAdvisingForm({ ...advisingForm, extraTermsUsed: event.target.value })} className={`mt-1 ${inputClass}`} />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155]">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={advisingForm.isFrozen} onChange={event => setAdvisingForm({ ...advisingForm, isFrozen: event.target.checked })} className="h-4 w-4 accent-[#1c458b]" />
                        Mazeretli / Kayıt Dondurulmuş
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={advisingForm.isMajorGraduated} onChange={event => setAdvisingForm({ ...advisingForm, isMajorGraduated: event.target.checked })} className="h-4 w-4 accent-[#1c458b]" />
                        Anadaldan Mezun Oldu
                      </label>
                    </div>
                    <textarea maxLength={5000} placeholder="Bu özel not öğrenciye gösterilmez" value={advisingForm.privateNote} onChange={event => setAdvisingForm({ ...advisingForm, privateNote: event.target.value })} className={`min-h-20 ${inputClass}`} />
                    <input maxLength={1000} placeholder="Değişiklik gerekçesi" value={advisingForm.reason} onChange={event => setAdvisingForm({ ...advisingForm, reason: event.target.value })} className={inputClass} />
                    <button disabled={submitting} className={primaryButtonClass}>Bilgileri kaydet</button>
                  </form>

                  <form onSubmit={saveDecision} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-[#0d2d5e]">Koordinatör Mezuniyet / Sertifika / Kayıt Kararı</h3>
                      <p className="text-xs text-[#475569]">
                        Sistem yönerge kontrollerine göre uyarır; nihai mezuniyet, sertifika veya kayıt iptali kararını koordinatör gerekçesiyle verir.
                      </p>
                      {!advisingForm.isMajorGraduated && (decisionForm.decision === "Mezun" || decisionForm.decision === "SertifikaVerildi") && (
                        <p className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs font-medium text-amber-950">
                          Uyarı: Yönerge gereği anadal programından mezun olunmadan ÇAP diploması veya YDP sertifikası verilemez.
                        </p>
                      )}
                      <select value={decisionForm.decision} onChange={event => setDecisionForm({ ...decisionForm, decision: event.target.value })} className={inputClass}>
                        <option value="Mezun">Mezun</option>
                        <option value="SertifikaVerildi">Sertifika Verildi</option>
                        <option value="KayitIptal">Kayıt İptali</option>
                        <option value="Aktif">Aktif</option>
                      </select>
                      <textarea required maxLength={1000} placeholder="Karar gerekçesi (zorunlu)" value={decisionForm.reason} onChange={event => setDecisionForm({ ...decisionForm, reason: event.target.value })} className={`min-h-24 ${inputClass}`} />
                    </div>
                    <button disabled={submitting} className={primaryButtonClass}>Kararı kaydet</button>
                  </form>
                </div>
              )}
            </section>
          )}

          {activeView === "audit" && isChair && (
            <section id="islem-gecmisi" className="rounded-xl border border-slate-200/90 border-t-4 border-t-[#1c458b] bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
                <span className="h-5 w-1.5 rounded-full bg-[#ffc90d]" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#0d2d5e]">İşlem Geçmişi · Salt Okunur (Değiştirilemez Denetim Kaydı)</h2>
              </div>
              <div className="mt-3 divide-y divide-slate-200">
                {audit.map(item => (
                  <article key={item.id} className="py-3 text-sm text-[#334155]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-[#0d2d5e]">{AUDIT_ACTION_LABELS[item.action] ?? item.action}</strong>
                        {" · "}
                        <span>
                          {item.targetDisplay ?? `${AUDIT_RECORD_TYPE_LABELS[item.recordType] ?? item.recordType} #${item.recordId}`}
                        </span>
                      </div>
                      <time className="text-xs text-[#64748b]">{new Date(item.timestamp).toLocaleString("tr-TR")}</time>
                    </div>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      <strong>İşlemi Yapan:</strong> {item.actorDisplay ?? (item.userId ? `Kullanıcı #${item.userId}` : "Sistem")}
                    </p>
                    {item.reason && <p className="mt-0.5 text-xs text-[#475569]"><strong>Gerekçe:</strong> {item.reason}</p>}
                    {(item.oldValue || item.newValue) && (
                      <details className="mt-1 text-xs text-[#64748b]">
                        <summary className="cursor-pointer font-medium text-[#1c458b] hover:underline">
                          Eski / Yeni Değer Kaydını Göster
                        </summary>
                        <div className="mt-1 space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] break-all">
                          {item.oldValue && <p><strong>Eski:</strong> {item.oldValue}</p>}
                          {item.newValue && <p><strong>Yeni:</strong> {item.newValue}</p>}
                        </div>
                      </details>
                    )}
                  </article>
                ))}
                {audit.length === 0 && <p className="py-3 text-sm text-[#64748b]">Henüz işlem kaydı yok.</p>}
              </div>
            </section>
          )}
        </main>

        <SelcukFooter disclaimer={PORTAL_DISCLAIMER} />
      </div>

      {selectedStudent && (
        <>
          <PrintableFormsModal
            open={printableFormOpen}
            student={selectedStudent}
            records={records}
            protocolProgress={protocolProgress}
            onClose={() => setPrintableFormOpen(false)}
          />
          {gpaModalOpen && isStudent && (
            <GpaEntryModal
              key={`gpa-${selectedStudent.id}-${selectedStudent.gano ?? ""}`}
              open={gpaModalOpen}
              studentName={`${selectedStudent.fullName} (${selectedStudent.studentNumber})`}
              initialGpa={selectedStudent.gano != null ? String(selectedStudent.gano) : ""}
              gpaSource={selectedStudent.ganoSource ?? null}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              onClose={() => setGpaModalOpen(false)}
              onSubmit={saveMyGpa}
            />
          )}
          {contactModalOpen && (
            <ContactInfoModal
              key={`${selectedStudent.id}-${selectedStudent.secondaryEmail ?? ""}-${selectedStudent.phone ?? ""}`}
              open={contactModalOpen}
              isCoordinator={isCoordinator}
              studentName={`${selectedStudent.fullName} (${selectedStudent.studentNumber})`}
              schoolEmail={selectedStudent.email}
              initialSecondaryEmail={selectedStudent.secondaryEmail ?? ""}
              initialPhone={selectedStudent.phone ?? ""}
              submitting={submitting}
              inputClass={inputClass}
              primaryButtonClass={primaryButtonClass}
              onClose={() => setContactModalOpen(false)}
              onSubmit={saveStudentContact}
            />
          )}
        </>
      )}
    </div>
  );
}
