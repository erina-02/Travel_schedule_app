-- Create the images bucket for storing itinerary images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'images',
  'images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
);

-- Allow public access to view images
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'images');

-- Allow anyone to upload images to the itinerary-images folder
CREATE POLICY "Allow uploads to itinerary-images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'images' AND 
  (storage.foldername(name))[1] = 'itinerary-images'
);

-- Allow anyone to update images in the itinerary-images folder
CREATE POLICY "Allow updates to itinerary-images" ON storage.objects FOR UPDATE WITH CHECK (
  bucket_id = 'images' AND 
  (storage.foldername(name))[1] = 'itinerary-images'
);

-- Allow anyone to delete images in the itinerary-images folder
CREATE POLICY "Allow deletes from itinerary-images" ON storage.objects FOR DELETE USING (
  bucket_id = 'images' AND 
  (storage.foldername(name))[1] = 'itinerary-images'
);
