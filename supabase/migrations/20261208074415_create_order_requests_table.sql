/*
# Create order requests table

1. New Tables
- `order_requests` stores food and beverage order requests submitted from the interactive menu.
- `id` is a generated unique identifier.
- `customer_name`, `email`, and `phone` store the contact details needed to confirm the request.
- `order_items` stores the selected menu item names and requested quantities as a JSON array.
- `special_requests` stores optional dietary, accessibility, or timing notes.
- `status` is an operator-managed workflow field that starts as `new` and is never writable by the public browser role.
- `created_at` records when the request was submitted.

2. Security
- Row level security is enabled on `order_requests`.
- Anonymous and authenticated visitors may insert only the customer and order-content columns because the menu has no sign-in requirement.
- The public browser role cannot read, update, delete, or set the workflow status of order requests.
- Separate policies exist for each CRUD verb, with non-insert policies explicitly denied.

3. Important notes
- This flow submits an order request for restaurant confirmation; it does not process payment.
- The database stores item names and quantities, while final availability and pricing remain under restaurant control.
- JSON input is constrained to a non-empty array with no more than 20 selected lines.
*/

CREATE TABLE IF NOT EXISTS public.order_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(customer_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 6 AND 40),
  order_items jsonb NOT NULL CHECK (jsonb_typeof(order_items) = 'array' AND jsonb_array_length(order_items) BETWEEN 1 AND 20),
  special_requests text CHECK (special_requests IS NULL OR char_length(special_requests) <= 1000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'served', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_requests ENABLE ROW LEVEL SECURITY;

REVOKE INSERT ON public.order_requests FROM anon, authenticated;
GRANT INSERT (customer_name, email, phone, order_items, special_requests) ON public.order_requests TO anon, authenticated;

DROP POLICY IF EXISTS "Public visitors can submit order requests" ON public.order_requests;
CREATE POLICY "Public visitors can submit order requests"
ON public.order_requests FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(customer_name) BETWEEN 2 AND 120
  AND char_length(email) BETWEEN 5 AND 254
  AND char_length(phone) BETWEEN 6 AND 40
  AND jsonb_typeof(order_items) = 'array'
  AND jsonb_array_length(order_items) BETWEEN 1 AND 20
  AND (special_requests IS NULL OR char_length(special_requests) <= 1000)
);

DROP POLICY IF EXISTS "Public visitors cannot read order requests" ON public.order_requests;
CREATE POLICY "Public visitors cannot read order requests"
ON public.order_requests FOR SELECT
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "Public visitors cannot edit order requests" ON public.order_requests;
CREATE POLICY "Public visitors cannot edit order requests"
ON public.order_requests FOR UPDATE
TO anon, authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Public visitors cannot delete order requests" ON public.order_requests;
CREATE POLICY "Public visitors cannot delete order requests"
ON public.order_requests FOR DELETE
TO anon, authenticated
USING (false);
