import { EmployeeDashboard } from "@/components/dashboard/employee-dashboard";
import { StaffDashboard } from "@/components/dashboard/staff-dashboard";
import { requireUser } from "@/lib/auth/session";
import { canManageEmployees } from "@/lib/navigation";
import { buildHrTasks } from "@/lib/dashboard/tasks";
import { getNotifications } from "@/lib/notifications/repository";
import {
  countExpiredContracts,
  getAttendanceDashboardStats,
  getEmployeeDashboardStats,
  getOwnEmployeeProfile,
  getRecruitmentDashboardData,
} from "@/lib/dashboard/repository";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("/");

  if (user.role === "employee") {
    const employee = user.employeeId
      ? await getOwnEmployeeProfile(user.employeeId)
      : null;
    return <EmployeeDashboard user={user} employee={employee} />;
  }

  const showEmployees = canManageEmployees(user.role);

  try {
    const [
      recruitment,
      employees,
      attendance,
      expiredContracts,
      notifications,
    ] = await Promise.all([
      getRecruitmentDashboardData(),
      showEmployees ? getEmployeeDashboardStats() : Promise.resolve(null),
      showEmployees
        ? getAttendanceDashboardStats()
        : Promise.resolve(null),
      showEmployees ? countExpiredContracts() : 0,
      // Termasuk kategori yang dimatikan di lonceng: tugasnya tetap ada.
      showEmployees ? getNotifications(true) : [],
    ]);

    return (
      <StaffDashboard
        user={user}
        recruitment={recruitment}
        employees={employees}
        attendance={attendance}
        hrTasks={buildHrTasks(expiredContracts, notifications)}
      />
    );
  } catch {
    return (
      <StaffDashboard
        user={user}
        recruitment={null}
        employees={null}
        attendance={null}
        hrTasks={[]}
        error="Data dashboard belum dapat dimuat. Silakan muat ulang halaman ini."
      />
    );
  }
}
