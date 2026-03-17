
-- Create families table
CREATE TABLE public.families (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'gradient-primary',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view families" ON public.families FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert families" ON public.families FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update families" ON public.families FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete families" ON public.families FOR DELETE TO public USING (true);

-- Create family_members table
CREATE TABLE public.family_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES public.families(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'Member',
  initials text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'gradient-primary',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view members" ON public.family_members FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can insert members" ON public.family_members FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can update members" ON public.family_members FOR UPDATE TO public USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete members" ON public.family_members FOR DELETE TO public USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.families;
ALTER PUBLICATION supabase_realtime ADD TABLE public.family_members;
