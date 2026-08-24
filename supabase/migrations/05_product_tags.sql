-- Migration: Add tags array column to products table for enhanced search
-- This enables keyword-based search beyond just the product name

-- Add tags column as a text array
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Create GIN index for fast array search on tags
CREATE INDEX IF NOT EXISTS idx_products_tags ON products USING GIN (tags);

-- Create a full-text search index combining name, description, and brand
-- This enables PostgreSQL full-text search across multiple columns
ALTER TABLE products ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Create function to automatically update search_vector
CREATE OR REPLACE FUNCTION products_search_vector_update() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('simple', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(NEW.brand, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW.model, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW.description, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(array_to_string(NEW.tags, ' '), '')), 'A');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update search_vector on insert/update
DROP TRIGGER IF EXISTS products_search_vector_trigger ON products;
CREATE TRIGGER products_search_vector_trigger
  BEFORE INSERT OR UPDATE OF name, brand, model, description, tags
  ON products
  FOR EACH ROW
  EXECUTE FUNCTION products_search_vector_update();

-- Create GIN index on search_vector for fast full-text search
CREATE INDEX IF NOT EXISTS idx_products_search_vector ON products USING GIN (search_vector);

-- Backfill existing products' search_vector
UPDATE products SET search_vector =
  setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
  setweight(to_tsvector('simple', coalesce(brand, '')), 'B') ||
  setweight(to_tsvector('simple', coalesce(model, '')), 'B') ||
  setweight(to_tsvector('simple', coalesce(description, '')), 'C') ||
  setweight(to_tsvector('simple', coalesce(array_to_string(tags, ' '), '')), 'A');

-- Enable RLS for the new columns (existing policies already cover products table)
COMMENT ON COLUMN products.tags IS 'Array of search tags/keywords for enhanced discovery';
COMMENT ON COLUMN products.search_vector IS 'Auto-generated tsvector for full-text search';
