-- Create trips table
CREATE TABLE IF NOT EXISTS public.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    cover_image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for trips
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;

-- Trips policies
CREATE POLICY "Users can view their own trips" 
    ON public.trips FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own trips" 
    ON public.trips FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trips" 
    ON public.trips FOR UPDATE 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trips" 
    ON public.trips FOR DELETE 
    USING (auth.uid() = user_id);

-- Create itinerary_items table
CREATE TABLE IF NOT EXISTS public.itinerary_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL, -- e.g., 'flight', 'hotel', 'activity', 'transit', 'other'
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    price NUMERIC NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'IDR',
    metadata JSONB, -- For storing dynamic details based on type
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for itinerary_items
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;

-- Itinerary items policies
CREATE POLICY "Users can view their own itinerary items" 
    ON public.itinerary_items FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own itinerary items" 
    ON public.itinerary_items FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own itinerary items" 
    ON public.itinerary_items FOR UPDATE 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own itinerary items" 
    ON public.itinerary_items FOR DELETE 
    USING (auth.uid() = user_id);
