CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  service_id TEXT NOT NULL,
  session_date TEXT NOT NULL,
  session_time TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  stripe_session_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS bookings_date_idx ON bookings(session_date);
CREATE INDEX IF NOT EXISTS bookings_email_idx ON bookings(email);

INSERT OR IGNORE INTO services (id, name, description, price_cents) VALUES
('contest', 'Individual Contest Coverage', 'One exhibitor, one contest, professionally edited digital images, and a private gallery after the show.', 1500),
('showmanship', 'Showmanship Collection', 'One exhibitor, Showmanship coverage, professionally edited digital images, and a private gallery after the show.', 2500),
('show-ring', 'The Show Ring', 'Coverage of one scheduled class, professionally edited images, and a private gallery after the show.', 3500),
('champion', 'The Champion Experience', 'Hot shots, show-ring action, pop-up studio portraits, candid moments, and a private digital gallery.', 7500),
('portrait', 'The Portrait Experience', 'Pop-up studio session, individual portraits with animal, professionally edited digital images, and a private gallery.', 2500),
('hotshots-1', 'Hotshots — 1 Digital Image', 'One selected digital image.', 1000),
('hotshots-3', 'Hotshots — 3 Digital Images', 'Three selected digital images.', 2500),
('hotshots-5', 'Hotshots — 5 Digital Images', 'Five selected digital images.', 3500),
('hotshots-gallery', 'Hotshots — Full Individual Gallery', 'Full individual gallery with more than five digital images.', 5500);
