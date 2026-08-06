-- ============================================================
-- KamerMarketplace — initial schema
-- Managed by Flyway. Do NOT edit manually.
-- ============================================================

-- ── Users ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    firebase_uid    VARCHAR(128)    PRIMARY KEY,
    phone           VARCHAR(20)     NOT NULL UNIQUE,
    display_name    VARCHAR(60),
    city            VARCHAR(60),
    bio             VARCHAR(300),
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ
);

-- ── Categories ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id              BIGSERIAL       PRIMARY KEY,
    name            VARCHAR(60)     NOT NULL UNIQUE,
    icon            VARCHAR(10),
    description     VARCHAR(200),
    created_by      VARCHAR(128)    REFERENCES users(firebase_uid) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ── Listings ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS listings (
    id              BIGSERIAL       PRIMARY KEY,
    title           VARCHAR(100)    NOT NULL,
    description     TEXT            NOT NULL,
    price           NUMERIC(15, 2)  NOT NULL CHECK (price >= 0),
    condition       VARCHAR(20)     NOT NULL
                        CHECK (condition IN ('NEUF','TRES_BON_ETAT','BON_ETAT','ETAT_CORRECT','POUR_PIECES')),
    city            VARCHAR(60)     NOT NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE'
                        CHECK (status IN ('ACTIVE','SOLD','PAUSED','DELETED')),
    category_id     BIGINT          NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    seller_uid      VARCHAR(128)    NOT NULL REFERENCES users(firebase_uid) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ
);

-- ── Listing images ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS listing_images (
    id              BIGSERIAL       PRIMARY KEY,
    listing_id      BIGINT          NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    cloudinary_url  TEXT            NOT NULL,
    public_id       VARCHAR(255)    NOT NULL,
    position        SMALLINT        NOT NULL DEFAULT 0,
    CONSTRAINT listing_images_min_check CHECK (position >= 0)
);

-- Enforce minimum 3 images per listing via a trigger
CREATE OR REPLACE FUNCTION check_min_images()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    img_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO img_count
    FROM listing_images
    WHERE listing_id = COALESCE(OLD.listing_id, NEW.listing_id);

    IF img_count < 3 THEN
        RAISE EXCEPTION 'Au moins 3 photos sont requises par annonce (actuellement: %)', img_count;
    END IF;
    RETURN OLD;
END;
$$;

-- Trigger fires on DELETE only (inserts are validated in the service layer first)
CREATE TRIGGER trg_check_min_images
AFTER DELETE ON listing_images
FOR EACH ROW EXECUTE FUNCTION check_min_images();

-- ── Indexes ───────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_listings_seller      ON listings(seller_uid);
CREATE INDEX IF NOT EXISTS idx_listings_category    ON listings(category_id);
CREATE INDEX IF NOT EXISTS idx_listings_city        ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_status      ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_created_at  ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listing_images_lid   ON listing_images(listing_id);

-- Full-text search index on title + description
ALTER TABLE listings ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
        to_tsvector('french', coalesce(title, '') || ' ' || coalesce(description, ''))
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_listings_fts ON listings USING GIN(search_vector);

-- ── Seed: default categories ──────────────────────────────────
INSERT INTO categories (name, icon, description, created_by) VALUES
    ('Électronique',      '📱', 'Téléphones, ordinateurs, TV et accessoires',     NULL),
    ('Vêtements',         '👗', 'Habits, chaussures, accessoires de mode',         NULL),
    ('Maison & Jardin',   '🏠', 'Meubles, électroménager, décoration',            NULL),
    ('Voitures & Motos',  '🚗', 'Véhicules, pièces détachées, accessoires',       NULL),
    ('Sports & Loisirs',  '⚽', 'Équipements sportifs et articles de loisirs',     NULL),
    ('Livres & Éducation','📚', 'Manuels scolaires, livres, matériel éducatif',    NULL),
    ('Beauté & Santé',    '💄', 'Cosmétiques, soins, santé',                       NULL),
    ('Bébé & Enfants',    '🧸', 'Jouets, vêtements enfants, puériculture',         NULL)
ON CONFLICT (name) DO NOTHING;
