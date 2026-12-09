/*
Restaurant operations dashboard:
- Public visitors can browse available menu items and submit orders/reservations.
- Only authenticated users explicitly listed in restaurant_admins can manage data.
- Add staff through Supabase Auth, then insert their auth.users id into restaurant_admins
  using the Supabase SQL editor or another trusted administrative connection.
*/

CREATE TABLE IF NOT EXISTS public.restaurant_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.restaurant_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.restaurant_admins FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_restaurant_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.restaurant_admins
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_restaurant_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_restaurant_admin() TO authenticated;

CREATE TABLE IF NOT EXISTS public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (char_length(category) BETWEEN 2 AND 80),
  category_eyebrow text NOT NULL DEFAULT '' CHECK (char_length(category_eyebrow) <= 120),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  description text NOT NULL CHECK (char_length(description) BETWEEN 2 AND 500),
  price integer NOT NULL CHECK (price > 0),
  note text CHECK (note IS NULL OR char_length(note) <= 40),
  image_url text NOT NULL DEFAULT '',
  image_alt text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category, name)
);

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.menu_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.menu_items TO authenticated;

DROP POLICY IF EXISTS "Visitors can view available menu items" ON public.menu_items;
CREATE POLICY "Visitors can view available menu items"
ON public.menu_items FOR SELECT
TO anon, authenticated
USING (available = true);

DROP POLICY IF EXISTS "Restaurant admins can manage menu items" ON public.menu_items;
CREATE POLICY "Restaurant admins can manage menu items"
ON public.menu_items FOR ALL
TO authenticated
USING (public.is_restaurant_admin())
WITH CHECK (public.is_restaurant_admin());

INSERT INTO public.menu_items
  (category, category_eyebrow, name, description, price, note, image_url, image_alt, sort_order)
VALUES
  ('Swahili Coast', 'Mombasa · begin here', 'Viazi Karai', 'Golden spiced potatoes, fresh parsley, pili pili', 520, 'V', 'photo-1633959639799-6d3f66e05710', 'Golden spiced potatoes', 0),
  ('Swahili Coast', 'Mombasa · begin here', 'Swahili Beef Samosa', 'Golden pastry, green chilli, pomegranate', 480, NULL, 'photo-1601050690597-df0568f70950', 'Golden samosas', 1),
  ('Swahili Coast', 'Mombasa · begin here', 'Mombasa Mishkaki', 'Grilled beef skewers, fries, tomato, red onion', 850, NULL, 'photo-1603360946369-dc9bb6258143', 'Grilled meat skewers', 2),
  ('Swahili Coast', 'Mombasa · begin here', 'Kachumbari', 'Fresh tomato and red onion salad, coriander, lime', 420, 'V', 'photo-1665332962395-055bc5e562bc', 'Fresh tomato and onion salad', 3),
  ('Africa & Indian Ocean', 'Regional favourites', 'Mombasa Chicken Biryani', 'Fragrant basmati, slow-cooked chicken, warm spices', 1650, NULL, 'photo-1589302168068-964664d93dc0', 'Chicken biryani', 0),
  ('Africa & Indian Ocean', 'Regional favourites', 'Swahili Beef Pilau', 'Spiced rice served with tender beef', 1450, NULL, 'photo-1516714435131-44d6b64dc6a2', 'Spiced rice and tender beef', 1),
  ('Africa & Indian Ocean', 'Regional favourites', 'Spiced Chicken Curry', 'Tender chicken simmered in a rich curry sauce', 1850, NULL, 'photo-1603894584373-5ac82b2ae398', 'Chicken curry', 2),
  ('Africa & Indian Ocean', 'Regional favourites', 'West African Jollof & Grilled Fish', 'Tomato-seasoned rice, grilled fish, fresh vegetables', 2150, NULL, 'photo-1665332195309-9d75071138f0', 'Jollof rice with grilled fish', 3),
  ('Mediterranean & European', 'Classics · carefully made', 'Truffle Mushroom Tagliatelle', 'Fresh pasta, mushrooms, greens, parmesan', 2250, 'V', 'photo-1473093226795-af9932fe5856', 'Pasta with mushrooms and greens', 0),
  ('Mediterranean & European', 'Classics · carefully made', 'Charcoal-Grilled Steak', 'Grilled steak, pan sauce, garden herbs', 3450, NULL, 'photo-1663530761401-15eefb544889', 'Grilled steak', 1),
  ('Mediterranean & European', 'Classics · carefully made', 'Salmon with Quinoa & Broccoli', 'Salmon fillet, quinoa, roasted broccoli, herbs', 2850, NULL, 'photo-1539136788836-5699e78bfc75', 'Salmon with quinoa and broccoli', 2),
  ('Mediterranean & European', 'Classics · carefully made', 'Tomato & Mozzarella Salad', 'Ripe tomato, mozzarella, fresh basil', 1950, 'V', 'photo-1610817153377-e54299ffdb1e', 'Tomato and mozzarella salad', 3),
  ('Asian table', 'East · South · Southeast', 'Salmon & Avocado Sushi', 'Hand-rolled salmon, ripe avocado, pickled ginger', 2250, NULL, 'photo-1579871494447-9811cf80d66c', 'Salmon sushi rolls', 0),
  ('Asian table', 'East · South · Southeast', 'Grilled Fish & Vegetable Salad', 'Grilled fish, fresh chopped vegetables, seasonal greens', 3100, NULL, 'photo-1792460238613-d01ce70cb95b', 'Grilled fish and vegetable salad', 1),
  ('Asian table', 'East · South · Southeast', 'Thai Green Curry', 'Green curry, coconut, beef, vegetables, jasmine rice', 1950, NULL, 'photo-1707056924965-2c687206af67', 'Thai green curry', 2),
  ('Asian table', 'East · South · Southeast', 'Pad Thai', 'Rice noodles, tamarind, vegetables, peanuts, lime', 1700, NULL, 'photo-1637806930600-37fa8892069d', 'Pad Thai noodles', 3),
  ('Plant-forward', 'Garden-led · full of flavour', 'Roasted Cauliflower & Herb Sauce', 'Colourful cauliflower, green sauce, edible flowers, nuts', 1550, 'V', 'photo-1584638487253-d7e4ba628f73', 'Cauliflower with green herb sauce', 0),
  ('Plant-forward', 'Garden-led · full of flavour', 'Wild Mushroom Risotto', 'Mushroom risotto with green vegetables', 1950, 'V', 'photo-1609770424775-39ec362f2d94', 'Mushroom risotto', 1),
  ('Plant-forward', 'Garden-led · full of flavour', 'Garden Greens Salad', 'Fresh mixed greens, seasonal vegetables, citrus dressing', 1450, 'V', 'photo-1512621776951-a57141f2eefd', 'Fresh mixed greens', 2),
  ('Plant-forward', 'Garden-led · full of flavour', 'Chickpea & Couscous Curry', 'Chickpeas, couscous, greens, warming spices', 1650, 'V', 'photo-1582576163090-09d3b6f8a969', 'Chickpea couscous curry', 3),
  ('Sweet endings', 'A little something sweet', 'Chocolate Mousse Cake', 'Layered chocolate mousse, dark ganache, sugar pearls', 950, NULL, 'photo-1602351447937-745cb720612f', 'Chocolate mousse cake', 0),
  ('Sweet endings', 'A little something sweet', 'Mango Cheesecake', 'Cheesecake, whipped cream, fresh mango', 850, NULL, 'photo-1688458297155-228a3b1e5b49', 'Mango cheesecake', 1),
  ('Sweet endings', 'A little something sweet', 'Classic Tiramisu', 'Coffee-soaked sponge, mascarpone cream, cocoa', 900, NULL, 'photo-1571877227200-a0d98ea607e9', 'Classic tiramisu', 2),
  ('Sweet endings', 'A little something sweet', 'Carrot Halwa & Cashew', 'Carrot halwa topped with cashews and raisin', 750, NULL, 'photo-1794125342522-c49409ed54c9', 'Carrot halwa', 3),
  ('Coffee, tea & coolers', 'From Kenya · served your way', 'Kenyan Chai', 'Black tea steeped with ginger and warming spices', 350, NULL, 'photo-1567922045116-2a00fae2ed03', 'Kenyan spiced tea', 0),
  ('Coffee, tea & coolers', 'From Kenya · served your way', 'Kenyan Coffee', 'Freshly brewed coffee, ask for today’s roast', 450, NULL, 'photo-1506372023823-741c83b836fe', 'Freshly brewed coffee', 1),
  ('Coffee, tea & coolers', 'From Kenya · served your way', 'Fresh Madafu', 'Young coconut water, freshly cracked and served chilled', 500, NULL, 'photo-1588413336009-1f4219f2d5dd', 'Fresh coconut water', 2),
  ('Coffee, tea & coolers', 'From Kenya · served your way', 'Passion Fruit & Lime Soda', 'Passion fruit, lime, sparkling water', 480, NULL, 'photo-1621248472004-6f966857d368', 'Passion fruit drink', 3),
  ('Juices & soft drinks', 'Freshly poured · all non-alcoholic', 'Fresh Orange Juice', 'Freshly squeezed oranges, served chilled', 650, NULL, 'photo-1600271886742-f049cd451bba', 'Fresh orange juice', 0),
  ('Juices & soft drinks', 'Freshly poured · all non-alcoholic', 'Watermelon & Lime Cooler', 'Watermelon, fresh lime and crushed ice', 650, NULL, 'photo-1683531658992-b78c311900a3', 'Watermelon and lime cooler', 1),
  ('Juices & soft drinks', 'Freshly poured · all non-alcoholic', 'Sparkling Lemon & Lime', 'Fresh lemon, lime and chilled soda water', 550, NULL, 'photo-1623084921164-4a8c5c37a912', 'Sparkling lemon and lime', 2),
  ('Juices & soft drinks', 'Freshly poured · all non-alcoholic', 'Cola with Lime', 'Chilled cola, fresh lime and ice', 400, NULL, 'photo-1581636625402-29b2a704ef13', 'Cola with lime', 3)
ON CONFLICT (category, name) DO NOTHING;

UPDATE public.menu_items
SET image_url = 'https://images.unsplash.com/' || image_url || '?auto=format&fit=crop&w=1800&h=1350&q=88'
WHERE image_url NOT LIKE 'http%';

ALTER TABLE public.order_requests
  DROP CONSTRAINT IF EXISTS order_requests_status_check;
ALTER TABLE public.order_requests
  ADD CONSTRAINT order_requests_status_check CHECK (status IN ('new', 'confirmed', 'preparing', 'ready', 'served', 'cancelled'));

GRANT SELECT ON public.order_requests TO authenticated;
GRANT UPDATE (status) ON public.order_requests TO authenticated;

DROP POLICY IF EXISTS "Restaurant admins can read order requests" ON public.order_requests;
CREATE POLICY "Restaurant admins can read order requests"
ON public.order_requests FOR SELECT
TO authenticated
USING (public.is_restaurant_admin());

DROP POLICY IF EXISTS "Restaurant admins can update order requests" ON public.order_requests;
CREATE POLICY "Restaurant admins can update order requests"
ON public.order_requests FOR UPDATE
TO authenticated
USING (public.is_restaurant_admin())
WITH CHECK (public.is_restaurant_admin());

ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new'
  CHECK (status IN ('new', 'confirmed', 'cancelled'));

REVOKE INSERT ON public.reservations FROM anon, authenticated;
GRANT INSERT (reservation_date, reservation_time, guest_count, name, email, phone, special_requests)
ON public.reservations TO anon, authenticated;
GRANT SELECT ON public.reservations TO authenticated;
GRANT UPDATE (status) ON public.reservations TO authenticated;

DROP POLICY IF EXISTS "Restaurant admins can read reservations" ON public.reservations;
CREATE POLICY "Restaurant admins can read reservations"
ON public.reservations FOR SELECT
TO authenticated
USING (public.is_restaurant_admin());

DROP POLICY IF EXISTS "Restaurant admins can update reservations" ON public.reservations;
CREATE POLICY "Restaurant admins can update reservations"
ON public.reservations FOR UPDATE
TO authenticated
USING (public.is_restaurant_admin())
WITH CHECK (public.is_restaurant_admin());
