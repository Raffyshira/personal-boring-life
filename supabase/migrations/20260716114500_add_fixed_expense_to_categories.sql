-- Add is_fixed_expense column to categories table to support smart pacing / safe-to-spend feature
ALTER TABLE categories ADD COLUMN is_fixed_expense BOOLEAN DEFAULT FALSE;
