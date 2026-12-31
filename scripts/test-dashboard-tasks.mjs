/** Jalankan: node scripts/test-dashboard-tasks.mjs */
import assert from "node:assert/strict";
import { buildApplicantRows, buildHrTasks } from "../lib/dashboard/tasks.ts";

const app = (id, stage) => ({ id, name: id, job: "Admin", stage });
const rows = buildApplicantRows(
  [
    app("tes", "Tes"),
    app("baru", "Lamaran Masuk"),
    app("terima", "Diterima"),
    app("tolak", "Ditolak"),
    app("lewat", "Screening"),
    app("hariini", "Wawancara"),
    app("nanti", "Wawancara"),
  ],
  [
    { applicationId: "lewat", when: "overdue", label: "Rab, 11 Nov" },
    { applicationId: "hariini", when: "today", label: "jam 10.00" },
    { applicationId: "lewat", when: "upcoming", label: "Sen, 5 Jan" },
    { applicationId: "nanti", when: "upcoming", label: "Sen, 5 Jan" },
  ],
);
assert.deepEqual(
  rows.map((row) => [row.id, row.action, row.step]),
  [
    ["lewat", "Isi hasil", 2],
    ["hariini", "Buka", 3],
    ["baru", "Baca CV", 1],
    ["tes", "Lihat", 4],
    ["nanti", "Lihat", 3],
  ],
  "mendesak dulu, yang selesai tidak tampil, jadwal terlama menang",
);
assert.equal(rows[0].href, "/recruitment/kandidat?pelamar=lewat");
assert.deepEqual(buildApplicantRows([], []), []);

const note = (category, itemCount, href = "/x") => ({ category, itemCount, href });
const hr = buildHrTasks(1, [
  note("payroll_unpaid", 1, "/payroll"),
  note("performance_period_overdue", 1),
  note("leave_pending", 0),
  note("interviews_today", 9),
  note("kategori_baru", 5),
]);
assert.deepEqual(
  hr.map((task) => task.id),
  ["contracts_expired", "performance_period_overdue", "payroll_unpaid"],
  "nol, dobel, dan kategori tak dikenal tidak tampil",
);
assert.equal(hr[2].href, "/payroll");
assert.deepEqual(buildHrTasks(0, []), []);

console.log("dashboard tasks: OK");
