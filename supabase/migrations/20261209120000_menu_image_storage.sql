/*
Restaurant menu photo uploads:
- Menu images are publicly readable so they can be displayed on the restaurant site.
- Only authenticated users listed in restaurant_admins can upload, replace, or remove images.
- Uploads are restricted to JPEG, PNG, and WebP files up to 5 MB.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('menu-images', 'menu-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public can view menu images" ON storage.objects;
CREATE POLICY "Public can view menu images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "Restaurant admins can upload menu images" ON storage.objects;
CREATE POLICY "Restaurant admins can upload menu images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'menu-images' AND public.is_restaurant_admin());

DROP POLICY IF EXISTS "Restaurant admins can update menu images" ON storage.objects;
CREATE POLICY "Restaurant admins can update menu images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'menu-images' AND public.is_restaurant_admin())
WITH CHECK (bucket_id = 'menu-images' AND public.is_restaurant_admin());

DROP POLICY IF EXISTS "Restaurant admins can delete menu images" ON storage.objects;
CREATE POLICY "Restaurant admins can delete menu images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'menu-images' AND public.is_restaurant_admin());
