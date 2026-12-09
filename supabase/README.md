# Supabase setup

The public order and reservation forms, live menu, and `/admin` dashboard require a
Supabase project.

1. Apply every SQL migration in `supabase/migrations` in timestamp order using the
   Supabase SQL editor (or the Supabase CLI if configured). The migrations create the
   menu catalog, seed the current menu, add order/reservation workflow statuses, install
   staff-only policies, and configure the public menu-image bucket with admin-only uploads.
   The browser currently falls back to the bundled menu if `menu_items` is missing, but
   order writes, image uploads, and staff operations require the migrations to be applied.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the app's local `.env` and
   hosting environment. These are the Supabase project URL and public anon/publishable
   key; never put a service-role key in the browser app.
3. In Supabase Auth, create each staff user's email/password account. In the SQL editor,
   authorize only the intended staff user by adding their Auth user UUID:

   ```sql
   INSERT INTO public.restaurant_admins (user_id)
   VALUES ('<auth.users UUID>');
   ```

4. Open `/admin` and sign in. The dashboard can review orders/reservations, send orders
   to the kitchen, advance kitchen tickets through ready/served, and edit menu details
   and availability.

If order submission still fails, check the browser console for the Supabase error and
confirm that the order-table migration has been applied to the configured project.
