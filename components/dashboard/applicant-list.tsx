import Link from "next/link";
import {
  ACTIVE_STAGES,
  candidatesHref,
  type ApplicantRow,
  type TaskTone,
} from "@/lib/dashboard/tasks";
import type { RecruitmentDashboard } from "@/lib/dashboard/repository";
import { ini } from "@/lib/data";

const TODO_LIMIT = 8;
const RUNNING_LIMIT = 4;

const NOTE_COLOR: Partial<Record<TaskTone, string>> = {
  bad: "var(--bad)",
  info: "var(--info)",
};

export function ApplicantList({
  rows,
  stages,
  total,
}: {
  rows: ApplicantRow[];
  stages: RecruitmentDashboard["stages"];
  total: number;
}) {
  const todo = rows.filter((row) => row.tone !== "none");
  const running = rows.filter((row) => row.tone === "none");
  const hidden =
    Math.max(0, todo.length - TODO_LIMIT) +
    Math.max(0, running.length - RUNNING_LIMIT);

  return (
    <section className="card overflow-hidden">
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-bold text-[18px] tracking-tight">
            Pelamar yang butuh kamu
          </h2>
          <Link
            prefetch={false}
            href="/recruitment/kandidat"
            className="text-[13px] font-semibold underline underline-offset-4 whitespace-nowrap"
          >
            Semua ({total})
          </Link>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {stages.map(({ stage, count }) => (
            <Link
              key={stage}
              prefetch={false}
              href={candidatesHref(stage)}
              className="border rounded-full px-3 py-1 text-[12px] transition-colors hover:bg-[#f7f4f2]"
              style={{
                borderColor: "var(--line)",
                color: count > 0 ? "var(--ink)" : "var(--mute)",
              }}
            >
              {stage} <b>{count}</b>
            </Link>
          ))}
        </div>
      </div>

      {todo.length === 0 ? (
        <p
          className="border-t px-5 py-6 sub text-[13px]"
          style={{ borderColor: "var(--line)" }}
        >
          {total > 0
            ? "Semua pelamar sudah diurus."
            : "Belum ada pelamar. Bagikan link lowongan supaya ada yang melamar."}
        </p>
      ) : (
        <ul>
          {todo.slice(0, TODO_LIMIT).map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </ul>
      )}

      {running.length > 0 && (
        <>
          <h3
            className="border-t px-5 pt-5 pb-2 font-bold text-[14px]"
            style={{ borderColor: "var(--line)" }}
          >
            Sedang berjalan
          </h3>
          <ul>
            {running.slice(0, RUNNING_LIMIT).map((row) => (
              <Row key={row.id} row={row} />
            ))}
          </ul>
        </>
      )}

      {hidden > 0 && (
        <Link
          prefetch={false}
          href="/recruitment/kandidat"
          className="block border-t px-5 py-3 text-[13px] font-semibold text-center hover:bg-[#f7f4f2]"
          style={{ borderColor: "var(--line)" }}
        >
          Lihat {hidden} pelamar lagi
        </Link>
      )}
    </section>
  );
}

function Row({ row }: { row: ApplicantRow }) {
  return (
    <li
      className="border-t px-5 py-4 grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_minmax(0,1fr)_132px_104px] items-center gap-x-4 gap-y-3"
      style={{ borderColor: "var(--line)" }}
    >
      <span
        className="av !w-10 !h-10"
        style={
          row.tone === "bad"
            ? { background: "var(--bad)", color: "#fff" }
            : { background: "var(--infob)", color: "var(--info)" }
        }
        aria-hidden="true"
      >
        {ini(row.name)}
      </span>
      <div className="min-w-0">
        <div className="font-semibold text-[14px] truncate">
          {row.name}{" "}
          <span className="sub font-normal text-[12px]">{row.job}</span>
        </div>
        <div
          className="text-[13px] mt-0.5"
          style={{ color: NOTE_COLOR[row.tone] ?? "var(--mute)" }}
        >
          {row.note}
        </div>
      </div>
      <div className="col-start-2 sm:col-start-auto">
        <div className="flex gap-1" aria-hidden="true">
          {ACTIVE_STAGES.map((stage, index) => (
            <span
              key={stage}
              className="h-1.5 flex-1 rounded-full"
              style={{
                background: index < row.step ? "var(--info)" : "var(--line)",
              }}
            />
          ))}
        </div>
        <div className="sub text-[12px] mt-1.5">{row.stage}</div>
      </div>
      <Link
        prefetch={false}
        href={row.href}
        aria-label={`${row.action}: ${row.name}`}
        className={`btn ${row.tone === "bad" ? "btn-p" : "btn-g"} col-span-2 sm:col-span-1 justify-center`}
      >
        {row.action}
      </Link>
    </li>
  );
}
