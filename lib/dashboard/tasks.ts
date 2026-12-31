/** Isi dashboard: pelamar yang butuh tindakan (per orang) dan tugas HR (per jenis). */

import type { NotificationItem } from "@/lib/notifications/types";

export type TaskTone = "bad" | "warn" | "info" | "none";

export type HrTask = {
  id: string;
  count: number;
  title: string;
  hint: string;
  href: string;
  tone: TaskTone;
};

export type OpenInterview = {
  applicationId: string;
  when: "overdue" | "today" | "upcoming";
  /** Contoh: "Sen, 5 Jan jam 10.00". */
  label: string;
};

export type ApplicantRow = {
  id: string;
  name: string;
  job: string;
  stage: string;
  /** Tahap yang sudah dicapai, 1 sampai ACTIVE_STAGES.length. */
  step: number;
  note: string;
  action: string;
  href: string;
  tone: TaskTone;
};

type Application = { id: string; name: string; job: string; stage: string };
type RowText = Pick<ApplicantRow, "note" | "action" | "tone">;

/** Tahap yang masih berjalan; Diterima dan Ditolak sudah selesai. */
export const ACTIVE_STAGES = [
  "Lamaran Masuk",
  "Screening",
  "Wawancara",
  "Tes",
  "Offering",
];

const STAGE_TEXT: Record<string, RowText> = {
  "Lamaran Masuk": {
    note: "Lamaran baru masuk",
    action: "Baca CV",
    tone: "warn",
  },
  Screening: {
    note: "Menunggu keputusan screening",
    action: "Putuskan",
    tone: "warn",
  },
  Wawancara: {
    note: "Belum ada jadwal berikutnya",
    action: "Lihat",
    tone: "none",
  },
  Tes: { note: "Sedang tahap tes", action: "Lihat", tone: "none" },
  Offering: {
    note: "Menunggu jawaban tawaran kerja",
    action: "Lihat",
    tone: "none",
  },
};

const TONE_ORDER: Record<TaskTone, number> = {
  bad: 0,
  info: 1,
  warn: 2,
  none: 3,
};
const byTone = (a: { tone: TaskTone }, b: { tone: TaskTone }) =>
  TONE_ORDER[a.tone] - TONE_ORDER[b.tone];

function interviewText({ when, label }: OpenInterview): RowText {
  if (when === "overdue")
    return {
      note: `Wawancara ${label} sudah lewat, hasil belum diisi`,
      action: "Isi hasil",
      tone: "bad",
    };
  if (when === "today")
    return { note: `Wawancara hari ini, ${label}`, action: "Buka", tone: "info" };
  return { note: `Wawancara ${label}`, action: "Lihat", tone: "none" };
}

/** Satu baris per pelamar yang masih berjalan, yang paling mendesak di atas. */
export function buildApplicantRows(
  applications: Application[],
  interviews: OpenInterview[]
): ApplicantRow[] {
  // Urut dari jadwal terlama, jadi yang pertama per pelamar adalah yang paling mendesak.
  const nextInterview = new Map<string, OpenInterview>();
  for (const interview of interviews)
    if (!nextInterview.has(interview.applicationId))
      nextInterview.set(interview.applicationId, interview);

  return applications
    .filter((item) => ACTIVE_STAGES.includes(item.stage))
    .map((item) => {
      const interview = nextInterview.get(item.id);
      return {
        ...item,
        ...(interview ? interviewText(interview) : STAGE_TEXT[item.stage]),
        step: ACTIVE_STAGES.indexOf(item.stage) + 1,
        href: `/recruitment/kandidat?pelamar=${item.id}`,
      };
    })
    .sort(byTone);
}

const HR_TASKS: Record<string, Pick<HrTask, "title" | "hint" | "tone">> = {
  leave_pending: {
    title: "Pengajuan cuti atau izin",
    hint: "Setujui atau tolak",
    tone: "warn",
  },
  overtime_pending: {
    title: "Pengajuan lembur",
    hint: "Setujui atau tolak",
    tone: "warn",
  },
  contracts_expiring: {
    title: "Kontrak habis dalam 30 hari",
    hint: "Siapkan perpanjangan atau akhiri",
    tone: "warn",
  },
  documents_expiring: {
    title: "Dokumen karyawan kedaluwarsa",
    hint: "Sudah atau hampir habis masa berlakunya",
    tone: "warn",
  },
  performance_reviews_pending: {
    title: "Penilaian menunggu diperiksa",
    hint: "Setujui atau kembalikan ke penilai",
    tone: "warn",
  },
  performance_period_overdue: {
    title: "Periode penilaian lewat batas",
    hint: "Masih ada penilaian yang belum selesai",
    tone: "bad",
  },
  performance_reviews_to_fill: {
    title: "Penilaian tim belum kamu isi",
    hint: "Isi lalu kirim ke HR",
    tone: "warn",
  },
  payroll_unpaid: {
    title: "Payroll belum dibayar",
    hint: "Selesaikan hitungan, lalu tandai dibayar",
    tone: "warn",
  },
};

/** Pelamar dan wawancara di notifikasi dilewati karena sudah tampil per orang. */
export function buildHrTasks(
  expiredContracts: number,
  notifications: NotificationItem[]
): HrTask[] {
  return [
    {
      id: "contracts_expired",
      count: expiredContracts,
      title: "Kontrak sudah habis",
      hint: "Perpanjang atau akhiri kontraknya",
      href: "/employees/kontrak",
      tone: "bad" as const,
    },
    ...notifications.flatMap((item) => {
      const text = HR_TASKS[item.category];
      return text
        ? [{ ...text, id: item.category, count: item.itemCount, href: item.href }]
        : [];
    }),
  ]
    .filter((task) => task.count > 0)
    .sort(byTone);
}

export function candidatesHref(stage: string): string {
  return `/recruitment/kandidat?tahap=${encodeURIComponent(stage)}`;
}
