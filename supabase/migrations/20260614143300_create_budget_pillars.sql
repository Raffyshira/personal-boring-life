-- 1. Create budget_pillars table
CREATE TABLE budget_pillars (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  percentage NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE budget_pillars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own pillars" ON budget_pillars FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own pillars" ON budget_pillars FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own pillars" ON budget_pillars FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own pillars" ON budget_pillars FOR DELETE USING (auth.uid() = user_id);

-- 2. Add pillar_id to categories
ALTER TABLE categories ADD COLUMN pillar_id UUID REFERENCES budget_pillars(id) ON DELETE SET NULL;

-- 3. Data migration logic (create default pillars for existing users and map categories)
DO $$
DECLARE
    user_record RECORD;
    needs_id UUID;
    wants_id UUID;
    savings_id UUID;
BEGIN
    FOR user_record IN SELECT DISTINCT user_id FROM categories LOOP
        -- Create Needs pillar
        INSERT INTO budget_pillars (user_id, name, percentage) 
        VALUES (user_record.user_id, 'Needs', 50) 
        RETURNING id INTO needs_id;
        
        -- Create Wants pillar
        INSERT INTO budget_pillars (user_id, name, percentage) 
        VALUES (user_record.user_id, 'Wants', 30) 
        RETURNING id INTO wants_id;
        
        -- Create Savings pillar
        INSERT INTO budget_pillars (user_id, name, percentage) 
        VALUES (user_record.user_id, 'Savings', 20) 
        RETURNING id INTO savings_id;

        -- Update existing categories
        UPDATE categories SET pillar_id = needs_id WHERE user_id = user_record.user_id AND budget_group = 'needs';
        UPDATE categories SET pillar_id = wants_id WHERE user_id = user_record.user_id AND budget_group = 'wants';
        UPDATE categories SET pillar_id = savings_id WHERE user_id = user_record.user_id AND budget_group = 'savings';
    END LOOP;
END $$;

-- 4. Drop old budget_group column
ALTER TABLE categories DROP COLUMN budget_group;
