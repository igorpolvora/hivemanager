"use client";

import { useState, useEffect, useCallback } from "react";
import { createSupabaseClient } from "@/lib/supabase";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle } from "lucide-react";
import type { Database } from "@/types/database";

type OnboardingChecklistItem = Database["public"]["Tables"]["onboarding_checklist"]["Row"];

interface OnboardingChecklistProps {
  employeeId: string;
}

export default function OnboardingChecklist({ employeeId }: OnboardingChecklistProps) {
  const [checklistItems, setChecklistItems] = useState<OnboardingChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const supabase = createSupabaseClient();

  const fetchChecklistItems = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('onboarding_checklist')
        .select('*')
        .eq('employee_id', employeeId)
        .order('step_name');

      if (error) {
        console.error('Error fetching checklist:', error);
        return;
      }

      setChecklistItems(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, [employeeId, supabase]);

  useEffect(() => {
    fetchChecklistItems();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('onboarding_checklist_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'onboarding_checklist',
          filter: `employee_id=eq.${employeeId}`,
        },
        (payload) => {
          console.log('Real-time update:', payload);
          fetchChecklistItems();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [employeeId, supabase, fetchChecklistItems]);

  const updateChecklistItem = async (itemId: string, completed: boolean) => {
    setUpdating(itemId);

    try {
      const updateData: Partial<OnboardingChecklistItem> = {
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      };

      const { error } = await supabase
        .from('onboarding_checklist')
        // @ts-expect-error - Supabase type generation limitation for update
        .update(updateData)
        .eq('id', itemId);

      if (error) {
        console.error('Error updating checklist item:', error);
        return;
      }

      // Check if all items are completed
      const updatedItems = checklistItems.map(item =>
        item.id === itemId ? { ...item, ...updateData } : item
      );

      const allCompleted = updatedItems.every(item => item.completed);

      if (allCompleted) {
        // Update employee status to 'active'
        const employeeUpdateData: Record<string, string> = { status: 'active' };
        const { error: employeeError } = await supabase
          .from('employees')
          // @ts-expect-error - Supabase type generation limitation for update
          .update(employeeUpdateData)
          .eq('id', employeeId);

        if (employeeError) {
          console.error('Error updating employee status:', employeeError);
        }
      }

      // The real-time subscription will update the UI
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setUpdating(null);
    }
  };

  const completedCount = checklistItems.filter(item => item.completed).length;
  const totalCount = checklistItems.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-200 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Checklist de Onboarding</h3>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe o progresso da integração do colaborador
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Progresso</span>
            <span className="font-medium text-slate-900">
              {completedCount} de {totalCount} concluídos
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Checklist Items */}
        <div className="space-y-3">
          {checklistItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <Checkbox
                id={item.id}
                checked={item.completed}
                disabled={updating === item.id}
                onCheckedChange={(checked) =>
                  updateChecklistItem(item.id, checked as boolean)
                }
                className="mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <Label
                  htmlFor={item.id}
                  className={`text-sm font-medium cursor-pointer ${
                    item.completed ? 'text-slate-900' : 'text-slate-700'
                  }`}
                >
                  {item.step_name}
                </Label>
                {item.completed && item.completed_at && (
                  <p className="text-xs text-slate-500 mt-1">
                    Concluído em {new Date(item.completed_at).toLocaleDateString('pt-BR')}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0">
                {updating === item.id ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-slate-600"></div>
                ) : item.completed ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Completion Message */}
        {completedCount === totalCount && totalCount > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <h4 className="text-sm font-medium text-green-800">
                  Onboarding Concluído!
                </h4>
                <p className="text-sm text-green-700 mt-1">
                  O status do colaborador foi atualizado para ativo.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}