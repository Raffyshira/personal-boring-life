-- Create sub_tasks table
CREATE TABLE IF NOT EXISTS public.sub_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    position INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create labels table
CREATE TABLE IF NOT EXISTS public.labels (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create task_labels (junction table)
CREATE TABLE IF NOT EXISTS public.task_labels (
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    label_id UUID NOT NULL REFERENCES public.labels(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    PRIMARY KEY (task_id, label_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sub_tasks_task_id ON public.sub_tasks(task_id);
CREATE INDEX IF NOT EXISTS idx_labels_user_id ON public.labels(user_id);
CREATE INDEX IF NOT EXISTS idx_task_labels_task_id ON public.task_labels(task_id);
CREATE INDEX IF NOT EXISTS idx_task_labels_label_id ON public.task_labels(label_id);

-- Enable RLS
ALTER TABLE public.sub_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_labels ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sub_tasks
-- A user can view/manage sub_tasks if they own the parent task
CREATE POLICY "Users can view sub_tasks of their tasks" 
    ON public.sub_tasks FOR SELECT 
    USING (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = sub_tasks.task_id AND tasks.user_id = auth.uid()));

CREATE POLICY "Users can insert sub_tasks for their tasks" 
    ON public.sub_tasks FOR INSERT 
    WITH CHECK (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = sub_tasks.task_id AND tasks.user_id = auth.uid()));

CREATE POLICY "Users can update sub_tasks of their tasks" 
    ON public.sub_tasks FOR UPDATE 
    USING (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = sub_tasks.task_id AND tasks.user_id = auth.uid()));

CREATE POLICY "Users can delete sub_tasks of their tasks" 
    ON public.sub_tasks FOR DELETE 
    USING (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = sub_tasks.task_id AND tasks.user_id = auth.uid()));

-- RLS Policies for labels
CREATE POLICY "Users can view their own labels" 
    ON public.labels FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own labels" 
    ON public.labels FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own labels" 
    ON public.labels FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own labels" 
    ON public.labels FOR DELETE 
    USING (auth.uid() = user_id);

-- RLS Policies for task_labels
CREATE POLICY "Users can view task_labels of their tasks" 
    ON public.task_labels FOR SELECT 
    USING (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = task_labels.task_id AND tasks.user_id = auth.uid()));

CREATE POLICY "Users can insert task_labels for their tasks" 
    ON public.task_labels FOR INSERT 
    WITH CHECK (
        EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = task_labels.task_id AND tasks.user_id = auth.uid()) AND
        EXISTS (SELECT 1 FROM public.labels WHERE labels.id = task_labels.label_id AND labels.user_id = auth.uid())
    );

CREATE POLICY "Users can delete task_labels of their tasks" 
    ON public.task_labels FOR DELETE 
    USING (EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = task_labels.task_id AND tasks.user_id = auth.uid()));
