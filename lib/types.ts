export type Role = "KOORDINATOR" | "OGRENCI" | "BOLUM_BASKANI";

export interface SessionUser {
  id: number;
  email: string;
  roles: Role[];
}

export interface Student {
  id: number;
  studentNumber: string;
  fullName: string;
  email: string;
  secondaryEmail?: string | null;
  phone?: string | null;
  majorDepartment?: string;
  program: string;
  admissionTerm: string;
  status: string;
  gano?: number | null;
  ganoSource?: string | null;
  programGano?: number | null;
  anadalGanoViolations?: number;
  programGanoLowTerms?: number;
  isFrozen?: boolean;
  isMajorGraduated?: boolean;
  extraTermsUsed?: number;
  consecutiveEmptyTerms?: number;
  protocolId?: number | null;
}

export interface CatalogCourse {
  id: number;
  code: string;
  name: string;
  courseType?: string | null;
  ects: number;
  credits: number | null;
  curriculumYear?: number | null;
  active: boolean;
}

export interface CourseRecord {
  id: number;
  courseId: number;
  code: string;
  name: string;
  ects: number;
  credits?: number | null;
  academicYear: string;
  term: string;
  recordType?: string;
  status: string;
  reviewStatus: string;
  grade: string | null;
  /** Ara sınav notu (0-100). Final ile birlikte dolduğunda harf notu hesaplanır. */
  midtermScore: number | null;
  /** Yarıyıl sonu sınav notu (0-100). */
  finalScore: number | null;
  /** Vize ve finalden hesaplanan 100'lük başarı notu. */
  successScore: number | null;
  /** Harf notunun 4'lük karşılığı; G/K/M işaretlerinde boştur. */
  gradePoints: number | null;
  /** "VizeFinal" (hesaplanmış) veya "HarfNotu" (transkriptten girilmiş). */
  gradeEntryMode: string | null;
  attempt: number;
  reason: string | null;
  isHistoricalEntry: boolean;
  protocolItemId?: number | null;
}

export interface CourseSummary {
  completedEcts: number;
  completedCredits: number;
  completedCourses: number;
  plannedCourses: number;
  activeCourses: number;
  pendingRecords: number;
  /** Notu henüz oluşmamış, devam eden ders sayısı. */
  ongoingCourses: number;
  /** Program GANO'su, 4'lük ölçekte (AKTS ağırlıklı). */
  programGpa: number | null;
  /** Program ortalaması, 100'lük ölçekte — ÇAP mezuniyet şartı bu ölçektedir. */
  programScore: number | null;
  meetsDoubleMajorGraduationScore: boolean;
  graduationScoreThreshold: number;
}

export interface GradeBand {
  letter: string;
  points: number | null;
  description: string;
  minScore: number;
  maxScore: number;
}

export interface GradeScale {
  midtermWeight: number;
  finalWeight: number;
  doubleMajorGraduationScore: number;
  doubleMajorToleranceScore: number;
  bands: GradeBand[];
  manualMarks: { letter: string; points: number | null; description: string }[];
}

export interface ProtocolItem {
  id: number;
  order: number;
  itemType: string;
  courseCode: string | null;
  courseName: string;
  ects: number;
  semester: number | null;
  footnoteNo: number | null;
  footnoteRule: string | null;
  exemptMajorCourseCode: string | null;
  exemptTargetCourseCode: string | null;
}

export interface ProtocolVersionItem {
  id: number;
  program: string;
  majorDepartment: string;
  targetDepartment: string;
  version: number;
  title: string;
  authority: string;
  effectiveAt: string;
  isActive: boolean;
  createdAt: string;
  totalEcts: number;
  items: ProtocolItem[];
}

export interface ProtocolProgressRow extends ProtocolItem {
  progressState: string;
  matchedRecord: {
    id: number;
    code: string;
    name: string;
    academicYear: string;
    term: string;
    status: string;
    reviewStatus: string;
    grade: string | null;
  } | null;
}

export interface ProtocolProgressResponse {
  protocol: {
    id: number;
    program: string;
    majorDepartment: string;
    targetDepartment: string;
    version: number;
    title: string;
    authority: string;
    effectiveAt: string;
    isActive: boolean;
    isAssignedToStudent: boolean;
  } | null;
  items: ProtocolProgressRow[];
  summary: {
    totalEcts: number;
    completedEcts: number;
    remainingEcts: number;
    totalItems: number;
    completedItems: number;
    remainingItems: number;
  } | null;
}

export interface DocumentItem {
  id: number;
  studentId: number;
  studentNumber: string;
  studentName: string;
  documentType: string;
  academicYear: string | null;
  term: string | null;
  fileName: string;
  sizeBytes: number;
  status: string;
  reviewReason: string | null;
  previousVersionId: number | null;
  uploadedByUserId: number;
  uploadedAt: string;
  reviewedAt: string | null;
  reviewedByUserId: number | null;
  hasFile: boolean;
}

export interface CourseRequestItem {
  id: number;
  studentId: number;
  courseCode: string;
  description: string;
  status: string;
  reason: string | null;
  createdAt: string;
}

export interface RuleEvaluationItem {
  metric: string;
  actual: number | null;
  operator: string;
  threshold: number;
  passed: boolean;
  warning: string | null;
  unavailable: string | null;
}

export interface RuleVersionItem {
  id: number;
  program: string;
  version: number;
  rules: string;
  authority: string;
  effectiveAt: string;
  createdAt: string;
  hasPdf?: boolean;
  pdfFileName?: string | null;
}

export interface RuleHistoryItem {
  id: number;
  version: number;
  program: string;
  authority: string;
  evaluatedAt: string;
  resultJson: string;
}

export interface AuditEntry {
  id: number;
  userId: number | null;
  actorDisplay?: string | null;
  targetDisplay?: string | null;
  action: string;
  recordType: string;
  recordId: string;
  oldValue?: string | null;
  newValue?: string | null;
  reason: string | null;
  timestamp: string;
}

export interface Message {
  id: number;
  senderUserId: number;
  content: string;
  sentAt: string;
  isFromCurrentUser: boolean;
  readByStudent: boolean;
  readByCoordinator: boolean;
  attachmentDocumentId: number | null;
  attachmentFileName: string | null;
  attachmentDocumentType: string | null;
  attachmentHasFile: boolean;
}

export interface CsvImportResult {
  added: number;
  skipped: number;
  errors: string[];
}

export const PROGRAM_LABELS: Record<string, string> = {
  CAP: "ÇAP",
  YDP: "YDP",
};

export const STUDENT_STATUS_LABELS: Record<string, string> = {
  Aktif: "Aktif",
  Mezun: "Mezun",
  SertifikaVerildi: "Sertifika Verildi",
  KayitIptal: "Kayıt İptali",
};

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  DonemSonuTranskript: "ÇAP/YDP Dönem Sonu Transkripti",
  AnadalTranskript: "Anadal Transkripti (İsteğe Bağlı)",
  ImzaliForm: "İmzalı Başvuru / İntibak Formu",
  YonetimKuruluKarari: "Yönetim Kurulu Yazısı / Kararı",
  CapIntibakDilekcesi: "ÇAP İntibak Dilekçesi",
  StajMuafiyetFormu: "Staj / Muafiyet Formu",
  DigerResmiEvrak: "Diğer Resmi Evrak",
};

export const METRIC_LABELS: Record<string, string> = {
  AnadalGano: "Anadal GANO",
  ProgramGano: "ÇAP/YDP Program GANO",
  TamamlananAkts: "Onaylı Tamamlanan AKTS",
  TamamlananKredi: "Onaylı Tamamlanan Kredi",
  TamamlananDersSayisi: "Onaylı Tamamlanan Ders Sayısı",
  UstUsteBosDonemSayisi: "Üst Üste Boş Dönem Sayısı",
  AnadalGanoIhlalSayisi: "Anadal GANO Sınır Altı Düşüş Sayısı",
  ProgramGanoDusukDonemSayisi: "Program GANO 2,00 Altı Dönem Sayısı",
  EkSureDonemSayisi: "Mezuniyet Sonrası Ek Süre (Yarıyıl)",
  AnadalMezunOlduMu: "Anadal Mezuniyet Durumu (1=Mezun)",
};

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  Bekliyor: "Onay Bekliyor",
  Onaylandı: "Onaylandı",
  Reddedildi: "Reddedildi",
  YenidenYukleme: "Yeniden Yükleme İstendi",
  YeniBelgeYuklendi: "Yeni Sürüm Yüklendi",
};

export const PROTOCOL_ITEM_TYPE_LABELS: Record<string, string> = {
  Zorunlu: "Zorunlu Ders",
  SecmeliYuva: "Seçmeli Yuva",
  StajUygulama: "Staj / Uygulama",
};

export const PROTOCOL_PROGRESS_LABELS: Record<string, string> = {
  Tamamlandı: "Tamamlandı",
  Muaf: "Muaf (Dipnot / Eşdeğer)",
  Alınıyor: "Bu Dönem Alınıyor",
  Planlandı: "Planlandı",
  OnayBekliyor: "Onay Bekliyor",
  Kalan: "Kalan Ders",
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  COORDINATOR_INITIALIZED: "İlk koordinatör kurulumu tamamlandı",
  PASSWORD_CHANGED: "Kullanıcı parolası güncellendi",
  STUDENT_CREATED: "Öğrenci kaydı oluşturuldu",
  STUDENT_CONTACT_UPDATED: "Öğrenci iletişim bilgileri güncellendi",
  READ_ONLY_ACCOUNT_CREATED: "Bölüm başkanı hesabı oluşturuldu",
  STAFF_ACCOUNT_CREATED: "Yetkili hesap oluşturuldu",
  STUDENT_ADVISORY_DATA_UPDATED: "GANO ve danışmanlık verileri güncellendi",
  STUDENT_DECISION_RECORDED: "Öğrenci akademik kararı kaydedildi",
  DIRECTIVE_VERSION_CREATED: "Yeni yönerge sürümü oluşturuldu",
  DIRECTIVE_PDF_UPLOADED: "Yönerge sürümüne resmi PDF eklendi",
  DIRECTIVE_EVALUATED: "Yönerge kurallarına göre kontrol yapıldı",
  MESSAGE_SENT: "Mesaj gönderildi",
  MESSAGE_READ: "Mesaj okundu olarak işaretlendi",
  CATALOG_COURSE_CREATED: "Kataloğa yeni ders eklendi",
  CATALOG_COURSE_UPDATED: "Katalog dersi güncellendi",
  CATALOG_COURSE_DEACTIVATED: "Katalog dersi pasife alındı",
  STUDENT_COURSE_CREATED: "Öğrenci ders kaydı eklendi",
  STUDENT_COURSE_REVIEWED: "Öğrenci ders kaydı incelendi",
  STUDENT_COURSE_CORRECTED: "Öğrenci ders kaydı gerekçeli düzeltildi",
  COURSE_REQUEST_CREATED: "Katalog dışı ders talebi gönderildi",
  COURSE_REQUEST_REVIEWED: "Katalog dışı ders talebi sonuçlandırıldı",
  DOCUMENT_UPLOADED: "Belge yüklendi",
  DOCUMENT_REUPLOAD_REQUESTED: "Öğrenciden ek/yeni belge istendi",
  DOCUMENT_REVIEWED: "Belge incelendi",
  DOCUMENT_DOWNLOADED: "Belge indirildi",
  PROTOCOL_VERSION_CREATED: "Yeni protokol sürümü oluşturuldu",
  STUDENT_PROTOCOL_ASSIGNED: "Öğrenciye protokol sürümü atandı",
  CATALOG_CSV_IMPORTED: "CSV ile toplu ders kataloğu aktarıldı",
  STUDENTS_CSV_IMPORTED: "CSV ile toplu öğrenci aktarıldı",
  COURSE_RECORDS_CSV_IMPORTED: "CSV ile toplu ders/not kaydı aktarıldı",
};

export const AUDIT_RECORD_TYPE_LABELS: Record<string, string> = {
  Kullanici: "Kullanıcı",
  Ogrenci: "Öğrenci",
  DersKatalog: "Ders Kataloğu",
  OgrenciDersKaydi: "Öğrenci Ders Kaydı",
  YonergeSurumu: "Yönerge Sürümü",
  YonergeKontrolKaydi: "Yönerge Kontrolü",
  MesajKaydi: "Mesaj",
  DersTalebi: "Ders Talebi",
  BelgeKaydi: "Belge Kaydı",
  ProtokolSurumu: "Protokol Sürümü",
};

export const DIRECTIVE_PRESETS = {
  CAP_2023: {
    program: "CAP",
    authority: "Selçuk Üniversitesi Çift Ana Dal Yönergesi (26.10.2023 / Senato 2023-129)",
    effectiveAt: "2023-10-26",
    rules: [
      { metric: "AnadalGano", operator: "Minimum", threshold: 2.72, warning: "ÇAP mezuniyeti için Anadal GANO en az 2,72 olmalıdır (2023-129 sürümü)." },
      { metric: "AnadalGanoIhlalSayisi", operator: "Maksimum", threshold: 1, warning: "Anadal GANO ikinci kez 2,72 sınırının altına düştü; kayıt silme şartı oluşmuştur." },
      { metric: "UstUsteBosDonemSayisi", operator: "Maksimum", threshold: 1, warning: "Mazeretsiz üst üste 2 dönem ders alınmaması kayıt silme sebebidir." },
      { metric: "AnadalMezunOlduMu", operator: "Minimum", threshold: 1, warning: "Anadal programından mezuniyet hakkı elde edilmeden ÇAP diploması verilemez." },
    ],
  },
  CAP_2026: {
    program: "CAP",
    authority: "Selçuk Üniversitesi Çift Ana Dal Yönergesi (20.05.2026 / Senato 2026-20)",
    effectiveAt: "2026-05-20",
    rules: [
      { metric: "AnadalGano", operator: "Minimum", threshold: 2.72, warning: "ÇAP mezuniyeti için Anadal GANO en az 2,72 olmalıdır (Madde 8/1-c). Bir defaya mahsus 2,50 altı, ikinci kez 2,72 altı kayıt silme sebebidir (Madde 9/1-e)." },
      { metric: "AnadalGanoIhlalSayisi", operator: "Maksimum", threshold: 1, warning: "Anadal GANO ikinci kez 2,72 sınırının altına düştü; ÇAP programından kayıt silme şartı oluşmuştur (Madde 9/1-e)." },
      { metric: "UstUsteBosDonemSayisi", operator: "Maksimum", threshold: 1, warning: "Mazeretsiz/kayıt dondurmasız üst üste 2 dönem ders alınmaması kayıt silme sebebidir (Madde 9/1-d)." },
      { metric: "TamamlananAkts", operator: "Minimum", threshold: 135, warning: "Bölüm ÇAP protokolündeki 135 AKTS (anadal ortaklarla toplam 240 AKTS, Madde 7/2) henüz tamamlanmadı." },
      { metric: "AnadalMezunOlduMu", operator: "Minimum", threshold: 1, warning: "Anadal programından mezuniyet hakkı elde edilmeden ÇAP diploması verilemez (Madde 8/1-ç)." },
    ],
  },
  YDP_2023: {
    program: "YDP",
    authority: "Selçuk Üniversitesi Yan Dal Yönergesi (26.10.2023 / Senato 2023-131)",
    effectiveAt: "2023-10-26",
    rules: [
      { metric: "AnadalGano", operator: "Minimum", threshold: 2.30, warning: "YDP süresince yarıyıl sonu Anadal GANO 2,30'un altına düşerse YDP kaydı silinir (Madde 7/5)." },
      { metric: "ProgramGano", operator: "Minimum", threshold: 2.00, warning: "YDP sertifikası için program ortalaması en az 2,00 olmalıdır (Madde 7/8)." },
      { metric: "ProgramGanoDusukDonemSayisi", operator: "Maksimum", threshold: 1, warning: "Yan dal programı ortalaması üst üste 2 dönem 2,00'ın altına düşerse kayıt silinir (Madde 7/6)." },
      { metric: "TamamlananAkts", operator: "Minimum", threshold: 30, warning: "Yan dal sertifikası için en az 30 AKTS tamamlanmalıdır (Madde 5/1-g)." },
      { metric: "TamamlananDersSayisi", operator: "Minimum", threshold: 6, warning: "Yan dal sertifikası için en az 6 ders tamamlanmalıdır (Madde 5/1-g)." },
      { metric: "UstUsteBosDonemSayisi", operator: "Maksimum", threshold: 1, warning: "İzin almadan üst üste 2 dönem ders almayan öğrencinin YDP kaydı silinir (Madde 7/4)." },
      { metric: "EkSureDonemSayisi", operator: "Maksimum", threshold: 2, warning: "Anadal mezuniyeti sonrası YDP tamamlamak için verilen azami 2 yarıyıl ek süre aşılmıştır (Madde 7/9)." },
      { metric: "AnadalMezunOlduMu", operator: "Minimum", threshold: 1, warning: "Anadal programından mezun olmadan Yan Dal Sertifikası verilemez (Madde 7/8)." },
    ],
  },
};

export const EEM_BM_PROTOCOL_PRESET = {
  program: "CAP",
  majorDepartment: "Elektrik-Elektronik Mühendisliği",
  targetDepartment: "Bilgisayar Mühendisliği",
  title: "EEM → Bilgisayar Mühendisliği ÇAP Protokolü (135 AKTS)",
  authority: "Teknoloji Fakültesi ÇAP Kabul ve Ders Protokol Formu",
  effectiveAt: "2025-02-01",
  items: [
    { order: 1, itemType: "Zorunlu", courseCode: "3301156", courseName: "BİLGİSAYAR MÜHENDİSLİĞİNE GİRİŞ", ects: 4, semester: 1 },
    { order: 2, itemType: "Zorunlu", courseCode: "3301351", courseName: "NESNEYE YÖNELİK PROG. DİLİ", ects: 4, semester: 3 },
    { order: 3, itemType: "Zorunlu", courseCode: "3301352", courseName: "İŞLETİM SİSTEMLERİ", ects: 4, semester: 3 },
    { order: 4, itemType: "Zorunlu", courseCode: "3301354", courseName: "VERİ YAPILARI VE UYGULAMALARI", ects: 4, semester: 3, footnoteNo: 1, exemptMajorCourseCode: "3302458", exemptTargetCourseCode: "3301354", footnoteRule: "Öğrenci EEM bölümünden 3302458 kodlu Veri Yapıları (4. Yarıyıl Teknik Seçmeli) dersini alırsa 3301354 kodlu Veri Yapıları ve Uygulamaları dersinden muaf sayılacaktır." },
    { order: 5, itemType: "Zorunlu", courseCode: "3301452", courseName: "PROGRAMLAMA DİLİ-2", ects: 4, semester: 4 },
    { order: 6, itemType: "Zorunlu", courseCode: "3301454", courseName: "VERİ TABANI YÖNETİM SİSTEMLERİ", ects: 5, semester: 4 },
    { order: 7, itemType: "Zorunlu", courseCode: "3301455", courseName: "YAZILIM MÜHENDİSLİĞİ", ects: 4, semester: 4 },
    { order: 8, itemType: "Zorunlu", courseCode: "3301456", courseName: "MOBİL PROGRAMLAMA", ects: 4, semester: 4 },
    { order: 9, itemType: "Zorunlu", courseCode: "3301552", courseName: "PROGRAMLAMA DİLİ-3", ects: 5, semester: 5 },
    { order: 10, itemType: "Zorunlu", courseCode: "3301553", courseName: "VERİ HABERLEŞMESİ VE AĞLAR", ects: 5, semester: 5 },
    { order: 11, itemType: "SecmeliYuva", courseCode: "", courseName: "5. YARIYIL TEKNİK SEÇMELİ DERS (1)", ects: 4, semester: 5, footnoteNo: 2, exemptMajorCourseCode: "3302758", exemptTargetCourseCode: "3301561", footnoteRule: "Öğrenci EEM bölümünden 3302758 kodlu Sayısal Sinyal İşleme (7. Yarıyıl Teknik Seçmeli) dersini alırsa 3301561 kodlu Sinyal İşleme (5. Yarıyıl Teknik Seçmeli) dersinden muaf sayılacaktır." },
    { order: 12, itemType: "SecmeliYuva", courseCode: "", courseName: "5. YARIYIL TEKNİK SEÇMELİ DERS (2)", ects: 4, semester: 5, footnoteNo: 3, exemptMajorCourseCode: "3302459", exemptTargetCourseCode: "3301568", footnoteRule: "Öğrenci EEM bölümünden 3302459 kodlu Mühendislik Veri Madenciliği (4. Yarıyıl Teknik Seçmeli) dersini alırsa 3301568 kodlu Veri Madenciliği (5. Yarıyıl Teknik Seçmeli) dersinden muaf sayılacaktır." },
    { order: 13, itemType: "SecmeliYuva", courseCode: "", courseName: "5. YARIYIL TEKNİK SEÇMELİ DERS (3)", ects: 4, semester: 5 },
    { order: 14, itemType: "Zorunlu", courseCode: "3301651", courseName: "YAPAY ZEKA", ects: 4, semester: 6, footnoteNo: 4, exemptMajorCourseCode: "3302561", exemptTargetCourseCode: "3301651", footnoteRule: "Öğrenci EEM bölümünden 3302561 kodlu Makine Öğrenmesi ve Yapay Zekâ (5. Yarıyıl Teknik Seçmeli) dersini alırsa 3301651 kodlu Yapay Zeka dersinden muaf sayılacaktır." },
    { order: 15, itemType: "Zorunlu", courseCode: "3301652", courseName: "OTOMATA TEORİSİ VE BİÇİMSEL DİLLER", ects: 4, semester: 6 },
    { order: 16, itemType: "Zorunlu", courseCode: "3301653", courseName: "GÖRÜNTÜ İŞLEME", ects: 4, semester: 6, footnoteNo: 5, exemptMajorCourseCode: "3302659", exemptTargetCourseCode: "3301653", footnoteRule: "Öğrenci EEM bölümünden 3302659 kodlu Görüntü İşleme (6. Yarıyıl Teknik Seçmeli) dersini alırsa 3301653 kodlu Görüntü İşleme dersinden muaf sayılacaktır." },
    { order: 17, itemType: "Zorunlu", courseCode: "3301654", courseName: "MÜHENDİSLİK TASARIMI", ects: 6, semester: 6 },
    { order: 18, itemType: "SecmeliYuva", courseCode: "", courseName: "6. YARIYIL TEKNİK SEÇMELİ DERS (1)", ects: 4, semester: 6, footnoteNo: 6, exemptMajorCourseCode: "3302656", exemptTargetCourseCode: "3301663", footnoteRule: "Öğrenci EEM bölümünden 3302656 kodlu Gömülü Sistemler (6. Yarıyıl Teknik Seçmeli) dersini alırsa 3301663 kodlu Gömülü Sistemler (6. Yarıyıl Teknik Seçmeli) dersinden muaf sayılacaktır." },
    { order: 19, itemType: "SecmeliYuva", courseCode: "", courseName: "6. YARIYIL TEKNİK SEÇMELİ DERS (2)", ects: 4, semester: 6, footnoteNo: 7, exemptMajorCourseCode: "3302563", exemptTargetCourseCode: "3301665", footnoteRule: "Öğrenci EEM bölümünden 3302563 kodlu Robotik Sistemlere Giriş (5. Yarıyıl Teknik Seçmeli) dersini alırsa 3301665 kodlu Robotik (6. Yarıyıl Teknik Seçmeli) dersinden muaf sayılacaktır." },
    { order: 20, itemType: "SecmeliYuva", courseCode: "", courseName: "6. YARIYIL TEKNİK SEÇMELİ DERS (3)", ects: 4, semester: 6 },
    { order: 21, itemType: "Zorunlu", courseCode: "3301751", courseName: "BİLGİSAYAR MÜHENDİSLİĞİ UYGULAMALARI", ects: 4, semester: 7 },
    { order: 22, itemType: "Zorunlu", courseCode: "3301752", courseName: "BİLGİSAYAR MİMARİSİ ve ORGANİZASYONU", ects: 4, semester: 7 },
    { order: 23, itemType: "Zorunlu", courseCode: "3301753", courseName: "VERİ BİLİMİ", ects: 4, semester: 7 },
    { order: 24, itemType: "SecmeliYuva", courseCode: "", courseName: "7. YARIYIL TEKNİK SEÇMELİ DERS (1)", ects: 4, semester: 7, footnoteNo: 8, exemptMajorCourseCode: "3302556", exemptTargetCourseCode: "3301770", footnoteRule: "Öğrenci EEM bölümünden 3302556 kodlu Veri İletişim Teknikleri (5. Yarıyıl Teknik Seçmeli) dersini alırsa 3301770 kodlu Veri İletişim Teknikleri (7. Yarıyıl Teknik Seçmeli) dersinden muaf sayılacaktır." },
    { order: 25, itemType: "SecmeliYuva", courseCode: "", courseName: "7. YARIYIL TEKNİK SEÇMELİ DERS (2)", ects: 4, semester: 7 },
    { order: 26, itemType: "StajUygulama", courseCode: "3301851", courseName: "İŞLETMEDE MESLEKİ EĞİTİM", ects: 20, semester: 8 },
    { order: 27, itemType: "StajUygulama", courseCode: "3301852", courseName: "STAJ 1", ects: 5, semester: 8 },
    { order: 28, itemType: "StajUygulama", courseCode: "3301853", courseName: "STAJ 2", ects: 5, semester: 8 },
  ],
};

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getStatusBadgeClass(status: string): string {
  if (status === "Onaylandı" || status === "Aktif" || status === "Mezun" || status === "SertifikaVerildi" || status === "Tamamlandı" || status === "Muaf") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "Reddedildi" || status === "İptal" || status === "KayitIptal" || status === "Kalan") {
    return "border-red-200 bg-red-50 text-red-800";
  }
  if (status === "YeniBelgeYuklendi" || status === "Alınıyor" || status === "Planlandı") {
    return "border-[#1c458b]/25 bg-[#1c458b]/10 text-[#0d2d5e]";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}
