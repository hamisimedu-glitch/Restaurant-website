/*
# Create reservation requests table

1. New Tables
- `reservations` stores table requests submitted from the public booking experience.
- `id` is a generated unique identifier.
- `reservation_date` and `reservation_time` capture the requested service time.
- `guest_count` stores the number of people requested.
- `name`, `email`, and `phone` store the contact details needed to confirm the request.
- `special_requests` stores optional accessibility, dietary, or celebration notes.
- `created_at` records when the request was submitted.

2. Security
- Row level security is enabled on `reservations`.
- Anonymous and authenticated visitors may insert reservation requests because this site has no sign-in flow.
- The public browser role is not granted read, update, or delete access, preventing visitor access to private reservation details.
- Separate policies exist for each CRUD verb, with non-insert policies explicitly denied.

3. Important notes
- Reservation confirmation is intentionally a request flow; the restaurant can review submissions through its secured database access.
- Input bounds are enforced at the database boundary for the public submission path.
*/

CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_date date NOT NULL,
  reservation_time text NOT NULL CHECK (char_length(reservation_time) BETWEEN 4 AND 5),
  guest_count integer NOT NULL CHECK (guest_count BETWEEN 1 AND 12),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 40),
  special_requests text CHECK (special_requests IS NULL OR char_length(special_requests) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.reservations TO anon, authenticated;

DROP POLICY IF EXISTS "Public visitors can submit reservations" ON public.reservations;
CREATE POLICY "Public visitors can submit reservations"
ON public.reservations FOR INSERT
TO anon, authenticated
WITH CHECK (
  reservation_date >= CURRENT_DATE
  AND guest_count BETWEEN 1 AND 12
  AND char_length(name) BETWEEN 2 AND 120
  AND char_length(email) BETWEEN 5 AND 254
  AND char_length(phone) BETWEEN 6 AND 40
  AND (special_requests IS NULL OR char_length(special_requests) <= 1000)
);

DROP POLICY IF EXISTS "Public visitors cannot read reservations" ON public.reservations;
CREATE POLICY "Public visitors cannot read reservations"
ON public.reservations FOR SELECT
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "Public visitors cannot edit reservations" ON public.reservations;
CREATE POLICY "Public visitors cannot edit reservations"
ON public.reservations FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public visitors cannot delete reservations" ON public.reservations;
CREATE POLICY "Public visitors cannot delete reservations"
ON public.reservations FOR DELETE
TO anon, authenticated
USING (false);
