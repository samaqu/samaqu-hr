import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HrIllustration } from "@/components/hr-illustration";
import { getAuthUser } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getAuthUser();
  if (user) redirect("/");

  const { error } = await searchParams;
  const linkError = error === "link";

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-[1.1fr_1fr] lg:p-4">
      <div
        className="relative overflow-hidden flex flex-col gap-12 h-[232px] lg:h-auto p-6 lg:p-12 text-white lg:rounded-[28px]"
        style={{ background: "var(--pink)" }}
      >
        <HrIllustration className="absolute right-0 bottom-7 lg:bottom-0 h-[170px] lg:h-auto lg:w-full lg:max-h-[58%]" />

        <div className="relative flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl grid place-items-center font-extrabold text-[18px]"
            style={{ background: "var(--bg)", color: "var(--pink)" }}
          >
            S
          </div>
          <div className="font-extrabold text-[20px] tracking-tight">
            SAMAQU HR
          </div>
        </div>

        <div className="relative hidden lg:block max-w-[480px]">
          <p className="text-[44px] font-bold leading-[1.1] tracking-[-0.03em] text-balance">
            Urusan tim SAMAQU, beres di satu tempat.
          </p>
          <p className="mt-5 text-[16px] leading-relaxed">
            Rekrutmen, absensi, cuti, sampai gaji.
          </p>
        </div>
      </div>

      <main
        className="relative flex-1 flex justify-center lg:items-center px-6 pt-9 pb-10 -mt-7 lg:mt-0 rounded-t-[28px] lg:rounded-none"
        style={{ background: "var(--bg)" }}
      >
        <div className="w-full max-w-[400px]">
          <h1 className="text-[30px] lg:text-[34px] font-bold tracking-[-0.03em] leading-tight">
            Selamat datang
          </h1>
          <p className="sub text-[15px] mt-2 mb-8">
            Masuk pakai akun yang diberikan administrator.
          </p>

          {linkError && (
            <div
              className="p-3 rounded-xl text-[13px] mb-5"
              style={{ background: "var(--badb)", color: "var(--bad)" }}
              role="alert"
            >
              Tautan undangan atau reset kata sandi tidak valid atau sudah
              kedaluwarsa.{" "}
              <Link className="font-semibold underline" href="/forgot-password">
                Minta tautan baru
              </Link>
              .
            </div>
          )}

          <Suspense fallback={<div className="sub text-[13px]">Memuat…</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
