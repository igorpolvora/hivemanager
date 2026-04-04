export enum EmployeeStatus {
  Active = "active",
  Inactive = "inactive",
  Pending = "pending",
}

export enum DocumentType {
  RG = "rg",
  CPF = "cpf",
  Contrato = "contrato",
  Outros = "outros",
}

export enum LeaveType {
  Ferias = "ferias",
  Licenca = "licenca",
  Outros = "outros",
}

export enum LeaveStatus {
  Pending = "pending",
  Approved = "approved",
  Rejected = "rejected",
}

export interface Employee {
  id: string;
  auth_uid: string;
  full_name: string;
  email: string;
  cpf: string;
  phone: string | null;
  birth_date: string | null;
  role: string | null;
  department: string | null;
  manager_id: string | null;
  hire_date: string | null;
  salary: number | null;
  status: EmployeeStatus;
  created_at: string;
}

export interface EmployeeInsert {
  id?: string;
  auth_uid: string;
  full_name: string;
  email: string;
  cpf: string;
  phone?: string | null;
  birth_date?: string | null;
  role?: string | null;
  department?: string | null;
  manager_id?: string | null;
  hire_date?: string | null;
  salary?: number | null;
  status?: EmployeeStatus;
  created_at?: string;
}

export interface EmployeeUpdate {
  id?: string;
  auth_uid?: string;
  full_name?: string;
  email?: string;
  cpf?: string;
  phone?: string | null;
  birth_date?: string | null;
  role?: string | null;
  department?: string | null;
  manager_id?: string | null;
  hire_date?: string | null;
  salary?: number | null;
  status?: EmployeeStatus;
  created_at?: string;
}

export interface Document {
  id: string;
  employee_id: string;
  type: DocumentType;
  file_url: string;
  uploaded_at: string;
  verified: boolean;
}

export interface DocumentInsert {
  id?: string;
  employee_id: string;
  type: DocumentType;
  file_url: string;
  uploaded_at?: string;
  verified?: boolean;
}

export interface DocumentUpdate {
  id?: string;
  employee_id?: string;
  type?: DocumentType;
  file_url?: string;
  uploaded_at?: string;
  verified?: boolean;
}

export interface OnboardingChecklist {
  id: string;
  employee_id: string;
  step_name: string;
  completed: boolean;
  completed_at: string | null;
}

export interface OnboardingChecklistInsert {
  id?: string;
  employee_id: string;
  step_name: string;
  completed?: boolean;
  completed_at?: string | null;
}

export interface OnboardingChecklistUpdate {
  id?: string;
  employee_id?: string;
  step_name?: string;
  completed?: boolean;
  completed_at?: string | null;
}

export interface TimeRecord {
  id: string;
  employee_id: string;
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  total_hours: number | null;
}

export interface TimeRecordInsert {
  id?: string;
  employee_id: string;
  date: string;
  clock_in?: string | null;
  clock_out?: string | null;
  total_hours?: number | null;
}

export interface TimeRecordUpdate {
  id?: string;
  employee_id?: string;
  date?: string;
  clock_in?: string | null;
  clock_out?: string | null;
  total_hours?: number | null;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  type: LeaveType;
  start_date: string;
  end_date: string;
  status: LeaveStatus;
  manager_id: string | null;
}

export interface LeaveRequestInsert {
  id?: string;
  employee_id: string;
  type: LeaveType;
  start_date: string;
  end_date: string;
  status?: LeaveStatus;
  manager_id?: string | null;
}

export interface LeaveRequestUpdate {
  id?: string;
  employee_id?: string;
  type?: LeaveType;
  start_date?: string;
  end_date?: string;
  status?: LeaveStatus;
  manager_id?: string | null;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  reviewer_id: string;
  period: string;
  score: number | null;
  notes: string | null;
  created_at: string;
}

export interface PerformanceReviewInsert {
  id?: string;
  employee_id: string;
  reviewer_id: string;
  period: string;
  score?: number | null;
  notes?: string | null;
  created_at?: string;
}

export interface PerformanceReviewUpdate {
  id?: string;
  employee_id?: string;
  reviewer_id?: string;
  period?: string;
  score?: number | null;
  notes?: string | null;
  created_at?: string;
}

export interface Database {
  public: {
    Tables: {
      employees: {
        Row: Employee;
        Insert: EmployeeInsert;
        Update: EmployeeUpdate;
      };
      documents: {
        Row: Document;
        Insert: DocumentInsert;
        Update: DocumentUpdate;
      };
      onboarding_checklist: {
        Row: OnboardingChecklist;
        Insert: OnboardingChecklistInsert;
        Update: OnboardingChecklistUpdate;
      };
      time_records: {
        Row: TimeRecord;
        Insert: TimeRecordInsert;
        Update: TimeRecordUpdate;
      };
      leave_requests: {
        Row: LeaveRequest;
        Insert: LeaveRequestInsert;
        Update: LeaveRequestUpdate;
      };
      performance_reviews: {
        Row: PerformanceReview;
        Insert: PerformanceReviewInsert;
        Update: PerformanceReviewUpdate;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      employee_status: EmployeeStatus;
      document_type: DocumentType;
      leave_type: LeaveType;
      leave_status: LeaveStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
