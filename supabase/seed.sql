-- Repeatable development seed for Supabase PostgreSQL.
-- Apply after running all migrations in supabase/migrations/.

insert into public.institution_settings (
  id, institution_name, allowed_email_domains, item_expiry_days,
  expiry_reminder_days_before, unclaimed_retention_days,
  weight_category, weight_name, weight_location, weight_date, weight_description,
  threshold_high, threshold_possible
) values (
  'default', 'Campus Lost & Found', array['campus.edu', 'university.edu'], 30,
  5, 60,
  35, 25, 20, 10, 10,
  75, 50
) on conflict (id) do nothing;

insert into public.departments (name, code) values
  ('Computer Science & Engineering', 'CSE'),
  ('Electronics & Communication', 'ECE'),
  ('Mechanical Engineering', 'MECH'),
  ('School of Management', 'SOM'),
  ('Biotechnology', 'BIO'),
  ('Campus Security & Operations', 'OPS')
on conflict (code) do nothing;

insert into public.categories (name, slug, icon, requires_deposit) values
  ('ID Cards', 'id-cards', 'id-card', true),
  ('Electronics', 'electronics', 'smartphone', true),
  ('Books and Notes', 'books-and-notes', 'book', false),
  ('Bags', 'bags', 'backpack', false),
  ('Wallets', 'wallets', 'wallet', true),
  ('Keys', 'keys', 'key', true),
  ('Water Bottles', 'water-bottles', 'cup', false),
  ('Accessories', 'accessories', 'headphones', false),
  ('Clothing', 'clothing', 'shirt', false),
  ('Other', 'other', 'package', false)
on conflict (slug) do nothing;

-- Hierarchical locations
do $$
declare
  v_main uuid;
  v_north uuid;
  v_lib uuid;
  v_eng uuid;
  v_union uuid;
begin
  insert into public.locations (name, building_code) values ('Main Campus', 'MAIN') returning id into v_main;
  insert into public.locations (name, building_code) values ('North Campus', 'NORTH') returning id into v_north;

  insert into public.locations (name, parent_id, building_code) values ('Central Library', v_main, 'LIB') returning id into v_lib;
  insert into public.locations (name, parent_id, building_code) values ('Engineering Block A', v_main, 'ENG-A') returning id into v_eng;
  insert into public.locations (name, parent_id, building_code) values ('Student Union', v_main, 'SU') returning id into v_union;

  insert into public.locations (name, parent_id) values
    ('Ground Floor Reading Room', v_lib),
    ('2nd Floor Quiet Zone', v_lib),
    ('Printing Desk', v_lib),
    ('Room A-104', v_eng),
    ('CS Lab 3', v_eng),
    ('Cafeteria Seating', v_union),
    ('Auditorium Lobby', v_union);
end $$;
