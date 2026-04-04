"use client";

import OnboardingChecklist from "@/components/OnboardingChecklist";

export default function OnboardingChecklistExample() {
  // Este é um exemplo de como usar o componente OnboardingChecklist
  // Substitua 'employee-id-aqui' pelo ID real do funcionário
  const employeeId = "employee-id-aqui";

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Exemplo - Checklist de Onboarding</h1>

      <OnboardingChecklist employeeId={employeeId} />
    </div>
  );
}