ALTER TABLE subscriptions
ADD COLUMN frequency TEXT DEFAULT 'monthly' NOT NULL,
ADD COLUMN is_auto_pay BOOLEAN DEFAULT false NOT NULL;
