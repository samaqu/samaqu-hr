import type { ReactNode } from "react";
import Link from "next/link";
import { HrIllustration } from "@/components/hr-illustration";
import { Icon } from "@/components/icons";
import type { HrTask } from "@/lib/dashboard/tasks";
import { ACADEMY_URL } from "@/lib/external-links";
import type { SessionUser } from "@/lib/session";
import type {
  AttendanceDashboardStats,
  EmployeeDashboardStats,
  RecruitmentDashboard,
} from "@/lib/dashboard/repository";
import { ApplicantList } from "./applicant-list";

const todayLabel = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  weekday: "long",
  day: "numeric",
  month: "long",
});

export function StaffDashboard({
  user,
  recruitment,
  employees,
  attendance,
  hrTasks,
  error,
}: {
  user: SessionUser;
  recruitment: RecruitmentDashboard | null;
  /** Tiga data HR ini hanya terisi untuk HR Manager dan Admin. */
  employees: EmployeeDashboardStats | null;
  attendance: AttendanceDashboardStats | null;
  hrTasks: HrTask[];
  error?: string;
}) {
  const today = todayLabel.format(new Date());
  const todo =
    hrTasks.reduce((sum, task) => sum + task.count, 0) +
    (recruitment?.applicants.filter((row) => row.tone !== "none").length ?? 0);

  return (
    <>
      <header
        className="relative overflow-hidden rounded-[24px] p-6 lg:p-8 mb-5 text-white"
        style={{ background: "var(--pink)" }}
      >
        <HrIllustration className="hidden md:block absolute right-0 bottom-0 h-full" />
        <div className="relative md:max-w-[52%]">
          <p className="text-[15px]">Halo, {user.name}</p>
          <h1 className="text-[28px] lg:text-[36px] font-bold tracking-[-0.03em] leading-[1.15] mt-2 text-balance">
            {error
              ? "Data belum bisa dimuat"
              : todo > 0
                ? `${todo} hal perlu dikerjakan`
                : "Semua sudah beres"}
          </h1>
          <p className="text-[14px] mt-2">{today}</p>
          <a
            className="btn mt-6"
            style={{ background: "var(--bg)", color: "var(--pink)" }}
            href={ACADEMY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Samaqu Academy
            <Icon name="external" style={{ width: 14 }} />
          </a>
        </div>
      </header>

      {error && (
        <div className="card p-6 mb-6">
          <div className="font-bold mb-1">Data dashboard belum dapat dimuat</div>
          <p className="sub text-[13px] mb-4">{error}</p>
          <Link prefetch={false} className="btn btn-g" href="/">
            Muat ulang
          </Link>
        </div>
      )}

      {recruitment && (
        <div className="grid gap-5 xl:grid-cols-3 items-start">
          <div className="xl:col-span-2 min-w-0">
            <ApplicantList
              rows={recruitment.applicants}
              stages={recruitment.stages}
              total={recruitment.total}
            />
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1 min-w-0">
            {hrTasks.length > 0 && <HrTaskCard tasks={hrTasks} />}
            {employees && attendance && (
              <AttendanceCard attendance={attendance} employees={employees} />
            )}
            <InterviewsCard interviews={recruitment.interviews} />
            <OpenJobsCard jobs={recruitment.openJobs} />
          </div>
        </div>
      )}
    </>
  );
}

function HrTaskCard({ tasks }: { tasks: HrTask[] }) {
  return (
    <section className="card py-2 min-w-0">
      <h2 className="font-bold text-[16px] px-5 pt-3 pb-2">Urusan karyawan</h2>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <Link
              prefetch={false}
              href={task.href}
              className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[#f7f4f2]"
            >
              <span
                className={`t-${task.tone} min-w-8 h-8 px-2 rounded-lg grid place-items-center font-bold text-[13px] shrink-0`}
              >
                {task.count}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-[13px]">
                  {task.title}
                </span>
                <span className="block sub text-[12px]">{task.hint}</span>
              </span>
              <Icon
                name="chevron"
                className="sub shrink-0"
                style={{ width: 16 }}
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InfoCard({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="card p-5 min-w-0 flex flex-col">
      <h2 className="font-bold text-[16px] mb-4">{title}</h2>
      <div className="flex-1">{children}</div>
      <Link
        prefetch={false}
        href={href}
        className="text-[13px] font-semibold underline underline-offset-4 mt-5 w-fit"
      >
        {linkLabel}
      </Link>
    </section>
  );
}

function AttendanceCard({
  attendance,
  employees,
}: {
  attendance: AttendanceDashboardStats;
  employees: EmployeeDashboardStats;
}) {
  const { checkedIn, totalActive, late } = attendance;
  const workday = attendance.kind === "workday";

  return (
    <InfoCard
      title="Absensi hari ini"
      href="/attendance/harian"
      linkLabel="Lihat absensi"
    >
      {workday ? (
        <>
          <div className="text-[22px] font-bold tracking-tight">
            {checkedIn} dari {totalActive} sudah absen
          </div>
          <div
            className="h-2 rounded-full overflow-hidden mt-3"
            style={{ background: "var(--line)" }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${totalActive > 0 ? (checkedIn / totalActive) * 100 : 0}%`,
                background: "var(--ok)",
              }}
            />
          </div>
        </>
      ) : (
        <div className="text-[22px] font-bold tracking-tight">
          {attendance.kind === "no-schedule"
            ? "Jadwal kerja belum diatur"
            : "Hari ini libur"}
        </div>
      )}
      <p className="sub text-[13px] mt-3">
        {workday && late > 0 && `${late} orang terlambat. `}
        {!workday && attendance.note && `${attendance.note} `}
        {employees.activeWorking} karyawan aktif, {employees.probation} di
        antaranya masa percobaan.
      </p>
    </InfoCard>
  );
}

function InterviewsCard({
  interviews,
}: {
  interviews: RecruitmentDashboard["interviews"];
}) {
  return (
    <InfoCard
      title="Wawancara berikutnya"
      href="/recruitment/jadwal"
      linkLabel="Lihat semua jadwal"
    >
      {interviews.length === 0 ? (
        <p className="sub text-[13px]">
          Belum ada jadwal. Buka detail pelamar untuk menjadwalkan wawancara.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {interviews.map((interview) => (
            <li key={interview.id} className="flex items-center gap-4">
              <div className="w-16 shrink-0">
                <div className="text-[11px] sub font-semibold">
                  {interview.d}
                </div>
                <div className="font-bold text-[16px]">{interview.t}</div>
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-[14px] truncate">
                  {interview.c}
                </div>
                <div className="sub text-[12px] truncate">
                  {interview.p}, pewawancara {interview.i}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </InfoCard>
  );
}

function OpenJobsCard({ jobs }: { jobs: RecruitmentDashboard["openJobs"] }) {
  return (
    <InfoCard
      title="Lowongan yang dibuka"
      href="/recruitment/lowongan"
      linkLabel="Kelola lowongan"
    >
      {jobs.length === 0 ? (
        <p className="sub text-[13px]">Belum ada lowongan yang dibuka.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                prefetch={false}
                href={`/recruitment/lowongan/${job.id}/pelamar`}
                className="flex items-baseline justify-between gap-3 hover:underline underline-offset-4"
              >
                <span className="font-semibold text-[14px] truncate">
                  {job.title}
                </span>
                <span className="sub text-[13px] whitespace-nowrap">
                  {job.count} pelamar
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </InfoCard>
  );
}
