import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { Database } from "@/types/database";
import EmployeesTable from "@/components/EmployeesTable";

export default async function EmployeesPage() {
  const supabase = await createSupabaseServerClient();

  const { data: employees, error } = await supabase
    .from("employees")
    .select("id, full_name, email, role, department, status, hire_date")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar colaboradores:", error);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Colaboradores</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Time</h1>
        <p className="mt-2 text-sm text-slate-600">Lista completa de colaboradores com filtros e exportação.</p>
      </div>

      <EmployeesTable employees={(employees || []) as Database["public"]["Tables"]["employees"]["Row"][]} />
    </div>
  );
}
