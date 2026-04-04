"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Database } from "@/types/database";

type Employee = Database["public"]["Tables"]["employees"]["Row"];

interface EmployeesTableProps {
  employees: Employee[];
}

const statusBadgeClasses: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  inactive: "bg-rose-100 text-rose-800",
};

const formatDate = (value: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const downloadCSV = (employees: Employee[]) => {
  const headers = ["Nome", "Email", "Cargo", "Departamento", "Status", "Data de admissão"];
  const rows = employees.map((employee) => [
    employee.full_name,
    employee.email,
    employee.role ?? "-",
    employee.department ?? "-",
    employee.status,
    formatDate(employee.hire_date),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "colaboradores.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default function EmployeesTable({ employees }: EmployeesTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map((employee) => employee.department).filter(Boolean))) as string[];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesSearch = search
        ? [employee.full_name, employee.email].some((field) =>
            field?.toLowerCase().includes(search.toLowerCase())
          )
        : true;

      const matchesDepartment = departmentFilter
        ? employee.department === departmentFilter
        : true;

      const matchesStatus = statusFilter ? employee.status === statusFilter : true;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Input
          placeholder="Buscar por nome ou email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-xl"
        />

        <div className="grid gap-2 sm:grid-cols-2">
          <select
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
            className="h-11 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="">Todos os departamentos</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none"
          >
            <option value="">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="pending">Pendente</option>
            <option value="inactive">Inativo</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          Exibindo {filteredEmployees.length} de {employees.length} colaboradores
        </p>
        <Button variant="outline" size="sm" onClick={() => downloadCSV(filteredEmployees)}>
          Exportar CSV
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Colaborador</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Cargo</th>
                <th className="px-6 py-4 font-medium">Departamento</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Admissão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className="cursor-pointer hover:bg-slate-50"
                  onClick={() => router.push(`/dashboard/employees/${employee.id}`)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-900">
                        {employee.full_name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join("")}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{employee.full_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{employee.email}</td>
                  <td className="px-6 py-4">{employee.role ?? "-"}</td>
                  <td className="px-6 py-4">{employee.department ?? "-"}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClasses[employee.status] ?? "bg-slate-100 text-slate-800"}`}>
                      {employee.status === "active"
                        ? "Ativo"
                        : employee.status === "pending"
                        ? "Pendente"
                        : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4">{formatDate(employee.hire_date)}</td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    Nenhum colaborador encontrado.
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
