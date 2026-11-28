import { useState } from 'react';
import { submitRequest } from '../lib/requests';
import { isSupabaseConfigured } from '../lib/supabase';

const categories = ['Vehicles','Electronics & Gadgets','Fashion & Cosmetics','Home Appliances','Other'];
const initial = { fullName:'', mobile:'', email:'', category:'', productName:'', details:'', location:'',
  expectedPrice:'', priceUnit:'day', availability:'', requiredFrom:'', requiredTo:'', budget:'' };

export default function RequestForm({ kind, onClose }) {
  const owner = kind === 'owner';
  const [values,setValues] = useState(initial);
  const [photos,setPhotos] = useState([]);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const update = e => setValues(v => ({...v,[e.target.name]:e.target.value}));
  async function handleSubmit(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const result = await submitRequest(kind, values, photos);
      setMessage(`Submitted successfully. Reference ID: ${result.id}`);
      setValues(initial); setPhotos([]);
    } catch (err) {
      setMessage(isSupabaseConfigured ? err.message : 'Demo mode: connect Supabase and run supabase/schema.sql to save submissions.');
    } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="request-modal"><button className="modal-close" onClick={onClose}>×</button>
      <p className="eyebrow">{owner ? 'LIST YOUR PRODUCT' : 'FIND A RENTAL'}</p>
      <h2>{owner ? 'Earn from what you own.' : 'Tell us what you need.'}</h2>
      <p className="muted">{owner ? 'Share your product details. Our team will review your listing.' : 'Share your requirement and our team will help connect you with an owner.'}</p>
      <form onSubmit={handleSubmit} className="form-grid">
        <label>Full name *<input name="fullName" value={values.fullName} onChange={update} required /></label>
        <label>Mobile number *<input name="mobile" value={values.mobile} onChange={update} required pattern="[+0-9 ()-]{8,18}" /></label>
        <label>Email address<input type="email" name="email" value={values.email} onChange={update}/></label>
        <label>Product category *<select name="category" value={values.category} onChange={update} required><option value="">Select category</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Product name / item needed *<input name="productName" value={values.productName} onChange={update} required /></label>
        <label>Rental location *<input name="location" value={values.location} onChange={update} placeholder="City / area" required /></label>
        <label className="span-two">Product details<textarea name="details" value={values.details} onChange={update} rows="3" placeholder="Condition, brand/model, specifications or preferred item details"/></label>
        {owner ? <>
          <label>Expected rental price<input type="number" min="0" name="expectedPrice" value={values.expectedPrice} onChange={update} placeholder="Amount in ₹"/></label>
          <label>Pricing unit<select name="priceUnit" value={values.priceUnit} onChange={update}><option value="hour">Per hour</option><option value="day">Per day</option><option value="week">Per week</option></select></label>
          <label>Availability<input name="availability" value={values.availability} onChange={update} placeholder="Available dates / general availability"/></label>
          <label>Product photos (1–5)<input type="file" accept="image/*" multiple onChange={e=>setPhotos(Array.from(e.target.files || []).slice(0,5))}/></label>
        </> : <>
          <label>Required from<input type="date" name="requiredFrom" value={values.requiredFrom} onChange={update}/></label>
          <label>Required until<input type="date" name="requiredTo" value={values.requiredTo} onChange={update}/></label>
          <label>Budget (₹)<input type="number" min="0" name="budget" value={values.budget} onChange={update}/></label>
        </>}
        <label className="consent span-two"><input type="checkbox" required/> I confirm that the information provided is accurate and agree to be contacted by Rent & Return.</label>
        <button className="btn btn-red span-two" disabled={busy}>{busy ? 'Submitting…' : owner ? 'Submit Product Details →' : 'Submit Rental Request →'}</button>
        {message && <p className="form-message span-two" role="status">{message}</p>}
      </form>
    </section>
  </div>;
}
