-- Existing Kinely analytics D1 upgrade: add only city-level location fields.
-- Existing rows are preserved and these nullable columns remain NULL for them.
-- Run once against an existing database whose events table lacks these columns.
ALTER TABLE events ADD COLUMN region TEXT;
ALTER TABLE events ADD COLUMN city TEXT;
