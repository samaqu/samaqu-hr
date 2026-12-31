import "server-only";
import { getServerSupabase } from "@/lib/supabase/server";
import { getDailyAttendance } from "@/lib/attendance/repository";
import {
  buildAttendanceDailyRows,
  buildAttendanceDailySummary,
} from "@/lib/attendance/query";
import { isoWeekday } from "@/lib/attendance/rules";
import { formatWeekdayDateID, isoDateJakarta } from "@/lib/datetime";
import { ACTIVE_WORKING_STATUSES } from "@/lib/employees/types";
import { getRecruitmentOverviewBoard } from "@/lib/recruitment/live/candidates";
import { formatInterviewTime } from "@/lib/recruitment/live/invitation";
import { listOpenInterviews } from "@/lib/recruitment/live/interviews";
import {
  buildRecruitmentOverview,
  toOverviewInterviews,
} from "@/lib/recruitment/live/overview";
import { effectiveStatus } from "@/lib/recruitment/live/validation";
import { buildApplicantRows, type ApplicantRow } from "@/lib/dashboard/tasks";
import type { Interview } from "@/lib/recruitment/types";

export type RecruitmentDashboard = {
  applicants: ApplicantRow[];
  total: number;
  stages: { stage: string; count: number }[];
  openJobs: { id: string; title: string; count: number }[];
  interviews: Interview[];
};

export type EmployeeDashboardStats = {
  activeWorking: number;
  active: number;
  probation: number;
  joinedThisMonth: number;
};

export type AttendanceDashboardStats = {
  date: string;
  kind: "workday" | "holiday" | "offday" | "no-schedule";
  checkedIn: number;
  totalActive: number;
  late: number;
  note: string | null;
};

export type OwnEmployeeProfile = {
  id: string;
  fullName: string;
  position: string;
  department: string;
  location: string;
  status: string;
  joinedAt: string;
};

/** Ringkasan rekrutmen untuk Recruiter, HR Manager, dan Admin. */
export async function getRecruitmentDashboardData(
  now = new Date()
): Promise<RecruitmentDashboard> {
  const [board, open] = await Promise.all([
    getRecruitmentOverviewBoard(),
    listOpenInterviews(),
  ]);
  const jobTitles = new Map(board.jobs.map((job) => [job.id, job.title]));
  const today = isoDateJakarta(now);

  return {
    applicants: buildApplicantRows(
      board.applications.map((item) => ({
        id: item.id,
        name: item.full_name,
        job: jobTitles.get(item.job_id) ?? "Lowongan",
        stage: item.stage,
      })),
      open.map((item) => {
        const day = isoDateJakarta(new Date(item.scheduled_at));
        const date = formatWeekdayDateID(item.scheduled_at);
        const time = `jam ${formatInterviewTime(item.scheduled_at)}`;
        return day < today
          ? { applicationId: item.application_id, when: "overdue", label: date }
          : day === today
            ? { applicationId: item.application_id, when: "today", label: time }
            : {
                applicationId: item.application_id,
                when: "upcoming",
                label: `${date} ${time}`,
              };
      })
    ),
    total: board.total,
    stages: buildRecruitmentOverview(board).pipeline,
    openJobs: board.jobs
      .filter((job) => effectiveStatus(job.status, job.closes_at) === "Aktif")
      .map((job) => ({
        id: job.id,
        title: job.title,
        count: board.applications.filter((item) => item.job_id === job.id)
          .length,
      })),
    interviews: toOverviewInterviews(
      open.filter((item) => new Date(item.scheduled_at) >= now).slice(0, 4)
    ),
  };
}

/** Kontrak Aktif yang tanggalnya sudah lewat; notifikasi hanya mencakup 30 hari ke depan. */
export async function countExpiredContracts(): Promise<number> {
  const { count, error } = await (await getServerSupabase())
    .from("contracts")
    .select("id,employees!inner(status)", { count: "exact", head: true })
    .eq("status", "Aktif")
    .lt("end_date", isoDateJakarta())
    .neq("employees.status", "Nonaktif");
  if (error) throw new Error("Data kontrak belum dapat dimuat");
  return count ?? 0;
}

const JAKARTA_MONTH = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
});

function jakartaMonthRange(now: Date) {
  const value = JAKARTA_MONTH.format(now);
  const [year, month] = value.split("-").map(Number);
  return {
    start: `${value}-01`,
    next:
      month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`,
  };
}

/** Angka karyawan asli; hanya dipanggil untuk HR Manager dan Admin. */
export async function getEmployeeDashboardStats(
  now = new Date()
): Promise<EmployeeDashboardStats> {
  const db = await getServerSupabase();
  const { start, next } = jakartaMonthRange(now);
  const todayIso = isoDateJakarta();

  const [activeResult, probationResult, joinedResult] = await Promise.all([
    db
      .from("employees")
      .select("id", { count: "exact", head: true })
      .eq("status", "Aktif")
      .lte("joined_at", todayIso),
    db
      .from("employees")
      .select("id", { count: "exact", head: true })
      .eq("status", "Probation")
      .lte("joined_at", todayIso),
    db
      .from("employees")
      .select("id", { count: "exact", head: true })
      .in("status", [...ACTIVE_WORKING_STATUSES])
      .gte("joined_at", start)
      .lt("joined_at", next)
      .lte("joined_at", todayIso),
  ]);

  if (activeResult.error || probationResult.error || joinedResult.error) {
    throw new Error("Data karyawan belum dapat dimuat");
  }

  const active = activeResult.count ?? 0;
  const probation = probationResult.count ?? 0;
  return {
    activeWorking: active + probation,
    active,
    probation,
    joinedThisMonth: joinedResult.count ?? 0,
  };
}

/** Angka kehadiran hari ini memakai sumber dan builder yang sama dengan halaman harian. */
export async function getAttendanceDashboardStats(
  dateIso = isoDateJakarta()
): Promise<AttendanceDashboardStats> {
  const data = await getDailyAttendance(dateIso);
  const rows = buildAttendanceDailyRows({
    date: data.date,
    todayIso: data.todayIso,
    employees: data.employees,
    attendance: data.attendance,
    corrections: data.corrections,
    schedule: data.schedule,
    holiday: data.holiday,
    leaveStatuses: data.leaveStatuses,
    overtimeStatuses: data.overtimeStatuses,
  });
  const totalActive = data.employees.length;

  if (data.holiday) {
    return {
      date: data.date,
      kind: "holiday",
      checkedIn: 0,
      totalActive,
      late: 0,
      note: `Hari libur: ${data.holiday.name}`,
    };
  }
  if (!data.schedule) {
    return {
      date: data.date,
      kind: "no-schedule",
      checkedIn: 0,
      totalActive,
      late: 0,
      note: "Jadwal kerja belum diatur.",
    };
  }
  if (!data.schedule.workDays.includes(isoWeekday(data.date))) {
    return {
      date: data.date,
      kind: "offday",
      checkedIn: 0,
      totalActive,
      late: 0,
      note: "Hari ini bukan hari kerja.",
    };
  }

  const summary = buildAttendanceDailySummary(rows);
  return {
    date: data.date,
    kind: "workday",
    checkedIn: rows.filter((row) => Boolean(row.day.record?.checkInAt)).length,
    totalActive,
    late: summary.terlambat,
    note: null,
  };
}

/** Data karyawan milik akun Employee sendiri (RLS self-read). */
export async function getOwnEmployeeProfile(
  employeeId: string
): Promise<OwnEmployeeProfile | null> {
  const { data, error } = await (await getServerSupabase())
    .from("employees")
    .select("id,full_name,position,department,location,status,joined_at")
    .eq("id", employeeId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as {
    id: string;
    full_name: string;
    position: string;
    department: string;
    location: string;
    status: string;
    joined_at: string;
  };

  return {
    id: row.id,
    fullName: row.full_name,
    position: row.position,
    department: row.department,
    location: row.location,
    status: row.status,
    joinedAt: row.joined_at,
  };
}
