
-- Add DELETE policy for photos table
CREATE POLICY "Anyone can delete photos"
ON public.photos
FOR DELETE
TO public
USING (true);

-- Add UPDATE policy for photos table  
CREATE POLICY "Anyone can update photos"
ON public.photos
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);
