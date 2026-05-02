-- Add google_map_config JSONB column to places table
ALTER TABLE places ADD COLUMN google_map_config JSONB DEFAULT NULL;

-- Comment on the column
COMMENT ON COLUMN places.google_map_config IS 'Configuration for Google Maps embed card. Contains enabled boolean and optional map embed URL.';
