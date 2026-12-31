import { KandidatView } from "@/components/views/kandidat-view";
import { STAGES } from "@/lib/data";
import { requireRole } from "@/lib/auth/session";
import { canManageEmployees } from "@/lib/navigation";
import { getRecruitmentBoard } from "@/lib/recruitment/live/candidates";

export const dynamic = "force-dynamic";

export default async function RecruitmentKandidatPage({
  searchParams,
}: {
  searchParams: Promise<{
    tahap?: string | string[];
    pelamar?: string | string[];
  }>;
}) {
  const user = await requireRole(["hr_manager", "recruiter"]);
  const canConvert = canManageEmployees(user.role);
  const { tahap, pelamar } = await searchParams;
  const initialStage = STAGES.find((stage) => stage === tahap);
  try {
    return (
      <KandidatView
        initial={await getRecruitmentBoard()}
        initialStage={initialStage}
        initialSelectedId={typeof pelamar === "string" ? pelamar : null}
        canConvert={canConvert}
      />
    );
  } catch {
    return (
      <KandidatView
        initial={null}
        initialError="Daftar kandidat belum dapat dimuat. Silakan coba lagi."
        canConvert={canConvert}
      />
    );
  }
}
