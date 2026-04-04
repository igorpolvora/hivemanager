import type { Database } from "@/types/database";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Users, Briefcase, CalendarCheck, FileText, Plus } from "lucide-react";

const formatDate = (dateString: string | null) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const formattedMonthStart = monthStart.toISOString().split("T")[0];
  const formattedMonthEnd = monthEnd.toISOString().split("T")[0];

  const [activeResult, onboardingResult, leaveResult, admittedResult, recentResult] = await Promise.all([
    supabase
      .from("employees")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("employees")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("leave_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("employees")
      .select("id", { count: "exact", head: true })
      .gte("hire_date", formattedMonthStart)
      .lte("hire_date", formattedMonthEnd),
    supabase
      .from("employees")
      .select("id, full_name, role, department, status, hire_date")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const activeCount = activeResult.count ?? 0;
  const onboardingCount = onboardingResult.count ?? 0;
  const leaveCount = leaveResult.count ?? 0;
  const admittedCount = admittedResult.count ?? 0;
  const recentEmployees = (recentResult.data as Database["public"]["Tables"]["employees"]["Row"][]) ?? [];

  const metrics = [
    { value: activeCount, label: "Ativos", icon: Users },
    { value: onboardingCount, label: "Onboarding", icon: Briefcase },
    { value: leaveCount, label: "Férias pendentes", icon: CalendarCheck },
    { value: admittedCount, label: "Admitidos no mês", icon: FileText },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Painel</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">Resumo do time</h1>
          <p className="mt-2 text-sm text-slate-600">Visão geral dos colaboradores, onboarding e solicitações.</p>
        </div>

        <Link
          href="/dashboard/employees/new"
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Novo colaborador
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-3xl font-semibold text-slate-900">{metric.value}</p>
                  <p className="mt-2 text-sm text-slate-600">{metric.label}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-900">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Colaboradores recentes</h2>
              <p className="mt-1 text-sm text-slate-600">Últimos 5 colaboradores admitidos</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Atualizado agora
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Nome</th>
                <th className="px-6 py-4 font-medium">Cargo</th>
                <th className="px-6 py-4 font-medium">Departamento</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Admissão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {recentEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-900">{employee.full_name}</td>
                  <td className="px-6 py-4">{employee.role ?? "-"}</td>
                  <td className="px-6 py-4">{employee.department ?? "-"}</td>
                  <td className="px-6 py-4 text-slate-700">
                    {employee.status?.charAt(0).toUpperCase() + employee.status.slice(1)}
                  </td>
                  <td className="px-6 py-4">{formatDate(employee.hire_date)}</td>
                </tr>
              ))}
              {recentEmployees.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                    Nenhum colaborador recente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
