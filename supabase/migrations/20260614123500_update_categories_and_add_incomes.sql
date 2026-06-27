-- Add budget_group to categories
ALTER TABLE categories ADD COLUMN budget_group TEXT CHECK (budget_group IN ('needs', 'wants', 'savings'));

-- Default mapping for existing categories created in seedInitialData
UPDATE categories SET budget_group = 'needs' WHERE name IN ('Makanan', 'Transportasi', 'Tagihan', 'Kesehatan', 'Pendidikan');
UPDATE categories SET budget_group = 'wants' WHERE name IN ('Hiburan', 'Belanja', 'Hobi', 'Liburan');
UPDATE categories SET budget_group = 'savings' WHERE name IN ('Tabungan', 'Investasi');

-- Create monthly_plans table
CREATE TABLE monthly_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period TEXT NOT NULL, -- Format YYYY-MM
  expected_income NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, period)
);

ALTER TABLE monthly_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own monthly_plans" ON monthly_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own monthly_plans" ON monthly_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own monthly_plans" ON monthly_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own monthly_plans" ON monthly_plans FOR DELETE USING (auth.uid() = user_id);
