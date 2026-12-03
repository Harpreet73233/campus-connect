import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createEvent, getEvent, updateEvent } from '../api';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams(); // present on /events/:id/edit

  useEffect(() => {
    if (!id) return;
    getEvent(id)
      .then((e) => setForm({ title: e.title, club: e.club, category: e.category, date: e.date, seats: String(e.seats) }))
      .catch((err) => setError(err.message));
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault(); // no page reload
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Please fill all fields. Seats must be more than 0.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const body = { ...form, seats: Number(form.seats) };
      if (id) await updateEvent(id, body);
      else await createEvent({ ...body, registered: 0 });
      navigate(id ? `/events/${id}` : '/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='wrap'>
      <div className='split'>
        <div className='split-intro'>
          <span className='eyebrow'><i className='pulse-dot' />Admin Studio</span>
          <h1 className='title'>{id ? 'Edit event' : 'Create an event'}</h1>
          <p className='muted'>It goes live on the home page as soon as you save.</p>
          <div className={`studio-card ${form.category}`}>
            <strong>Live Preview · {form.category}</strong>
            <h3 style={{ fontSize: 22 }}>{form.title.trim() || 'Untitled Campus Event'}</h3>
            <p>{form.club.trim() || 'Organizing Club'} · {form.date || 'Date TBD'} · {form.seats ? `${form.seats} seats` : 'Capacity TBD'}</p>
          </div>
        </div>
        <form className='form' onSubmit={handleSubmit}>
          <label>Title<input name='title' placeholder='e.g. AI Hackathon 2026' value={form.title} onChange={handleChange} /></label>
          <label>Club<input name='club' placeholder='e.g. Coding Club' value={form.club} onChange={handleChange} /></label>
          <div className='form-grid-2'>
            <label>Category
              <select name='category' value={form.category} onChange={handleChange}>
                <option>Tech</option><option>Cultural</option><option>Sports</option>
              </select>
            </label>
            <label>Seats<input type='number' name='seats' placeholder='100' value={form.seats} onChange={handleChange} /></label>
          </div>
          <label>Date<input type='date' name='date' value={form.date} onChange={handleChange} /></label>
          {error && <p role='alert' className='error'>{error}</p>}
          <button className='btn y' type='submit' disabled={saving}>{saving ? 'Saving...' : id ? 'Save changes' : 'Create event'}<span>→</span></button>
        </form>
      </div>
    </main>
  );
}
