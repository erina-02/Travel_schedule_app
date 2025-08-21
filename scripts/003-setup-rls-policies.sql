-- Enable Row Level Security on tables
ALTER TABLE itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedule_items ENABLE ROW LEVEL SECURITY;

-- Allow public access to create itineraries
CREATE POLICY "Allow public insert on itineraries" ON itineraries FOR INSERT WITH CHECK (true);

-- Allow public access to read itineraries
CREATE POLICY "Allow public select on itineraries" ON itineraries FOR SELECT USING (true);

-- Allow public access to update itineraries (for editing with password)
CREATE POLICY "Allow public update on itineraries" ON itineraries FOR UPDATE USING (true);

-- Allow public access to delete itineraries
CREATE POLICY "Allow public delete on itineraries" ON itineraries FOR DELETE USING (true);

-- Allow public access to create schedule items
CREATE POLICY "Allow public insert on schedule_items" ON schedule_items FOR INSERT WITH CHECK (true);

-- Allow public access to read schedule items
CREATE POLICY "Allow public select on schedule_items" ON schedule_items FOR SELECT USING (true);

-- Allow public access to update schedule items
CREATE POLICY "Allow public update on schedule_items" ON schedule_items FOR UPDATE USING (true);

-- Allow public access to delete schedule items
CREATE POLICY "Allow public delete on schedule_items" ON schedule_items FOR DELETE USING (true);
