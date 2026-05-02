-- Add sidebar_ctas column to places table
-- Each CTA object contains: title, description (optional), buttonLabel, buttonUrl, imageUrl (optional)

ALTER TABLE places
ADD COLUMN IF NOT EXISTS sidebar_ctas JSONB DEFAULT '[]'::jsonb;

-- Add comment to describe the column structure
COMMENT ON COLUMN places.sidebar_ctas IS 'Array of sidebar CTA cards: [{title, description?, buttonLabel, buttonUrl, imageUrl?}]';
