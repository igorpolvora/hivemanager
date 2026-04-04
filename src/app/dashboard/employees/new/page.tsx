"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { createSupabaseClient } from "@/lib/supabase";
import type { Database, OnboardingChecklistInsert } from "@/types/database";

type Employee = Database["public"]["Tables"]["employees"]["Row"];

const formSchema = z.object({
  full_name: z.string().min(1, "Nome completo é obrigatório"),
  email: z.string().min(1, "Email é obrigatório").email("Email inválido"),
  cpf: z.string().min(11, "CPF deve ter 11 dígitos").max(11, "CPF deve ter 11 dígitos"),
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  birth_date: z.string().min(1, "Data de nascimento é obrigatória"),
  role: z.string().min(1, "Cargo é obrigatório"),
  department: z.string().min(1, "Departamento é obrigatório"),
  hire_date: z.string().min(1, "Data de contratação é obrigatória"),
  manager_id: z.string().optional(),
  salary: z.string().min(1, "Salário é obrigatório"),
});

type FormData = z.infer<typeof formSchema>;

const steps = [
  { id: 1, name: "Dados Pessoais", fields: ["full_name", "email", "cpf", "phone", "birth_date"] },
  { id: 2, name: "Dados Profissionais", fields: ["role", "department", "hire_date", "manager_id", "salary"] },
  { id: 3, name: "Revisão", fields: [] },
];

export default function NewEmployeePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [managers, setManagers] = useState<Employee[]>([]);
  const supabase = createSupabaseClient();

  const {
    register,
    handleSubmit,
    control,
    watch,
    trigger,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
  });

  const watchedValues = watch();

  useEffect(() => {
    const fetchManagers = async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .neq("status", "inactive"); // Exclude inactive employees

      if (error) {
        console.error("Error fetching managers:", error);
        return;
      }

      setManagers(data || []);
    };

    fetchManagers();
  }, [supabase]);

  const nextStep = async () => {
    const isValid = await trigger();
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      // Create auth user first
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: "temp123456", // Temporary password, should be changed later
      });

      if (authError) {
        console.error("Auth error:", authError);
        alert("Erro ao criar usuário de autenticação");
        return;
      }

      // Insert employee
      const { data: employeeData, error: employeeError } = await supabase
        .from("employees")
        .insert({
          auth_uid: authData.user?.id,
          full_name: data.full_name,
          email: data.email,
          cpf: data.cpf,
          phone: data.phone,
          birth_date: data.birth_date,
          role: data.role,
          department: data.department,
          hire_date: data.hire_date,
          manager_id: data.manager_id || null,
          salary: parseFloat(data.salary),
          status: "pending",
        } as any)
        .select()
        .single();

      if (employeeError) {
        console.error("Employee insert error:", employeeError);
        alert("Erro ao criar colaborador");
        return;
      }

      // Create onboarding checklist
      const checklistSteps = [
        "Documentos enviados",
        "Contrato assinado",
        "Acesso criado",
        "Equipamento entregue",
        "Apresentação ao time",
      ];

      const checklistInserts: OnboardingChecklistInsert[] = checklistSteps.map((step) => ({
        employee_id: (employeeData as any).id,
        step_name: step,
        completed: false,
      }));

      const { error: checklistError } = await supabase
        .from("onboarding_checklist")
        .insert(checklistInserts as any);

      if (checklistError) {
        console.error("Checklist insert error:", checklistError);
        alert("Colaborador criado, mas erro ao criar checklist de onboarding");
      }

      // Send to n8n for automation (new employee workflow)
      try {
        const managerEmail = data.manager_id
          ? managers.find((m) => m.id === data.manager_id)?.email
          : undefined;

        const n8nPayload = {
          employee_id: (employeeData as any).id,
          full_name: data.full_name,
          email: data.email,
          role: data.role,
          department: data.department,
          hire_date: data.hire_date,
          manager_email: managerEmail,
        };

        const response = await fetch("/api/send-to-n8n", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(n8nPayload),
        });

        if (!response.ok) {
          console.warn("Failed to send to n8n:", await response.text());
          // Don't fail the entire operation if n8n fails
        } else {
          console.log("Successfully sent employee data to n8n");
        }
      } catch (n8nError) {
        console.warn("Error sending to n8n:", n8nError);
        // Don't fail the entire operation if n8n fails
      }

      router.push("/dashboard/employees");
    } catch (error) {
      console.error("Submit error:", error);
      alert("Erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  };

  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d{4})$/, "$1-$2");
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nome Completo</Label>
              <Input
                id="full_name"
                placeholder="João Silva"
                {...register("full_name")}
              />
              {errors.full_name && (
                <p className="text-sm text-red-600">{errors.full_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="joao.silva@empresa.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Controller
                name="cpf"
                control={control}
                render={({ field }) => (
                  <Input
                    id="cpf"
                    placeholder="000.000.000-00"
                    value={field.value || ""}
                    onChange={(e) => field.onChange(formatCPF(e.target.value))}
                  />
                )}
              />
              {errors.cpf && (
                <p className="text-sm text-red-600">{errors.cpf.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <Input
                    id="phone"
                    placeholder="(00) 00000-0000"
                    value={field.value || ""}
                    onChange={(e) => field.onChange(formatPhone(e.target.value))}
                  />
                )}
              />
              {errors.phone && (
                <p className="text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="birth_date">Data de Nascimento</Label>
              <Input
                id="birth_date"
                type="date"
                {...register("birth_date")}
              />
              {errors.birth_date && (
                <p className="text-sm text-red-600">{errors.birth_date.message}</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="role">Cargo</Label>
              <Input
                id="role"
                placeholder="Desenvolvedor Frontend"
                {...register("role")}
              />
              {errors.role && (
                <p className="text-sm text-red-600">{errors.role.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Departamento</Label>
              <Input
                id="department"
                placeholder="Tecnologia"
                {...register("department")}
              />
              {errors.department && (
                <p className="text-sm text-red-600">{errors.department.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="hire_date">Data de Contratação</Label>
              <Input
                id="hire_date"
                type="date"
                {...register("hire_date")}
              />
              {errors.hire_date && (
                <p className="text-sm text-red-600">{errors.hire_date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="manager_id">Gerente</Label>
              <Controller
                name="manager_id"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    {managers.map((manager) => (
                      <SelectItem key={manager.id} value={manager.id}>
                        {manager.full_name}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="salary">Salário</Label>
              <Input
                id="salary"
                type="number"
                step="0.01"
                placeholder="5000.00"
                {...register("salary")}
              />
              {errors.salary && (
                <p className="text-sm text-red-600">{errors.salary.message}</p>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Dados Pessoais</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-slate-500">Nome</dt>
                  <dd className="text-sm">{watchedValues.full_name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Email</dt>
                  <dd className="text-sm">{watchedValues.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">CPF</dt>
                  <dd className="text-sm">{watchedValues.cpf}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Telefone</dt>
                  <dd className="text-sm">{watchedValues.phone}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Data de Nascimento</dt>
                  <dd className="text-sm">{watchedValues.birth_date}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Dados Profissionais</h3>
              <dl className="space-y-2">
                <div>
                  <dt className="text-sm font-medium text-slate-500">Cargo</dt>
                  <dd className="text-sm">{watchedValues.role}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Departamento</dt>
                  <dd className="text-sm">{watchedValues.department}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Data de Contratação</dt>
                  <dd className="text-sm">{watchedValues.hire_date}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Gerente</dt>
                  <dd className="text-sm">
                    {managers.find((m) => m.id === watchedValues.manager_id)?.full_name || "Nenhum"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-slate-500">Salário</dt>
                  <dd className="text-sm">R$ {watchedValues.salary}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Checklist de Onboarding</h3>
              <ul className="space-y-2">
                {[
                  "Documentos enviados",
                  "Contrato assinado",
                  "Acesso criado",
                  "Equipamento entregue",
                  "Apresentação ao time",
                ].map((step, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                    <span className="text-sm">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Admitir Novo Colaborador</h1>
          <p className="mt-2 text-slate-600">
            Preencha as informações do novo colaborador em 3 etapas.
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                    step.id <= currentStep
                      ? "bg-slate-900 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {step.id}
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    step.id <= currentStep ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {step.name}
                </span>
                {step.id < steps.length && (
                  <div
                    className={`ml-4 h-px w-16 ${
                      step.id < currentStep ? "bg-slate-900" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit(onSubmit)}>
            {renderStepContent()}

            <div className="mt-8 flex justify-between">
              {currentStep > 1 && (
                <Button type="button" variant="outline" onClick={prevStep}>
                  Anterior
                </Button>
              )}

              {currentStep < steps.length ? (
                <Button type="button" onClick={nextStep} className="ml-auto">
                  Próximo
                </Button>
              ) : (
                <Button type="submit" disabled={loading} className="ml-auto">
                  {loading ? "Criando..." : "Admitir Colaborador"}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}