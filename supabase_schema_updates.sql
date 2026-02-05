# Run this SQL to update security policies and constraints

-- Drop existing policies
DROP POLICY IF EXISTS "Users can see messages in their projects" ON public.messages;
DROP POLICY IF EXISTS "Members can see submenus" ON public.submenus;
DROP POLICY IF EXISTS "Members can manage submenus" ON public.submenus;
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

-- Create proper message policy
CREATE POLICY "Members can see project messages" ON public.messages
FOR SELECT USING (
  project_id IN (
    SELECT DISTINCT pm.project_id
    FROM public.project_members pm
    WHERE pm.user_id = auth.uid()
  )
  OR project_id IN (
    SELECT p.id
    FROM public.projects p
    WHERE p.user_id = auth.uid()
  )
);

CREATE POLICY "Users can post messages" ON public.messages
FOR INSERT WITH CHECK (
  auth.uid() = user_id
  AND project_id IN (
    SELECT DISTINCT pm.project_id
    FROM public.project_members pm
    WHERE pm.user_id = auth.uid()
  )
);

-- Update submenu policies
CREATE POLICY "Members can see submenus" ON public.submenus
FOR SELECT USING (
  project_id IN (
    SELECT DISTINCT pm.project_id
    FROM public.project_members pm
    WHERE pm.user_id = auth.uid()
  )
  OR project_id IN (
    SELECT p.id
    FROM public.projects p
    WHERE p.user_id = auth.uid()
  )
);

CREATE POLICY "Members can manage submenus" ON public.submenus
FOR ALL USING (
  project_id IN (
    SELECT DISTINCT pm.project_id
    FROM public.project_members pm
    WHERE pm.user_id = auth.uid()
  )
  OR project_id IN (
    SELECT p.id
    FROM public.projects p
    WHERE p.user_id = auth.uid()
  )
);

-- Update profiles policy
CREATE POLICY "Project members can view each other" ON public.profiles
FOR SELECT USING (
  id IN (
    SELECT user_id FROM public.project_members
    WHERE project_id IN (
      SELECT DISTINCT project_id FROM public.project_members
      WHERE user_id = auth.uid()
    )
  )
  OR id = auth.uid()
);

-- Add JSONB validation constraints
ALTER TABLE public.ideas
ADD CONSTRAINT IF NOT EXISTS valid_position CHECK (
    jsonb_typeof(position) = 'object'
    AND position ? 'x' IS NOT NULL
    AND position ? 'y' IS NOT NULL
    AND (position->>'x')::numeric >= 0
    AND (position->>'y')::numeric >= 0
);

ALTER TABLE public.ideas
ADD CONSTRAINT IF NOT EXISTS valid_dimensions CHECK (
    dimensions IS NULL OR (
        jsonb_typeof(dimensions) = 'object'
        AND dimensions ? 'width' IS NOT NULL
        AND dimensions ? 'height' IS NOT NULL
        AND (dimensions->>'width')::numeric > 0
        AND (dimensions->>'height')::numeric > 0
    )
);

-- Add updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_submenus_updated_at BEFORE UPDATE ON public.submenus
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
