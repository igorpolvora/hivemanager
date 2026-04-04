-- Adicionar campos birth_date e salary à tabela employees
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS birth_date DATE;
ALTER TABLE public.employees ADD COLUMN IF NOT EXISTS salary NUMERIC(10,2);
