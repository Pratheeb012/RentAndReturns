import { supabase } from './supabase';

export async function submitRequest(kind, values, files = []) {
  if (!supabase) throw new Error('Supabase is not configured. Add your environment variables.');

  const uploadedPhotos = [];
  for (const file of files) {
    const safeName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const path = `${kind}/${safeName}`;
    const { error: uploadError } = await supabase.storage.from('product-photos').upload(path, file);
    if (uploadError) throw uploadError;
    uploadedPhotos.push(path);
  }

  const table = kind === 'owner' ? 'owner_listings' : 'rental_requests';
  const payload = kind === 'owner'
    ? {
        full_name: values.fullName, mobile: values.mobile, email: values.email || null,
        category: values.category, product_name: values.productName, details: values.details,
        location: values.location, expected_price: values.expectedPrice ? Number(values.expectedPrice) : null,
        price_unit: values.priceUnit, availability: values.availability, photo_paths: uploadedPhotos
      }
    : {
        full_name: values.fullName, mobile: values.mobile, email: values.email || null,
        category: values.category, product_name: values.productName, details: values.details,
        location: values.location, required_from: values.requiredFrom || null,
        required_to: values.requiredTo || null, budget: values.budget ? Number(values.budget) : null
      };

  const { data, error } = await supabase.from(table).insert(payload).select('id').single();
  if (error) throw error;
  return data;
}
