import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../components/Toast';
import { fmt } from '../format';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import Reveal from '../components/Reveal';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

export default function Home() {
  const { user } = useAuth();
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  async function loadData() {
    try {
      const eventList = await getEvents();
      setEvents(eventList);
      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((e) => e.id));
      } else {
        setMyIds([]);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function toggleRegister(id) {
    try {
      const was = myIds.includes(id);
      if (was) await cancelRsvp(id);
      else await rsvpEvent(id);
      await loadData();
      toast(was ? 'RSVP cancelled' : "You're in! See you there 🎉");
    } catch (err) {
      toast(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteEvent(id);
      await loadData();
      toast('Event deleted');
    } catch (err) {
      toast(err.message);
    }
  }

  const filtered = events.filter(
    (e) => e.title.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || e.category === category)
  );
  const today = new Date().toISOString().slice(0, 10);
  const next = [...events].filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0] || events[0];
  const words = ['Hackathons', 'Cultural nights', 'Sports', 'Workshops', 'Bootcamps'];

  return (
    <main className='wrap'>
      <header className='hero'>
        <div>
          <h1>Where campus <em>comes alive.</em>{!loading && !error && <span className='sticker'>{events.length} events live</span>}</h1>
          <p className='lead'>Discover what is happening on campus and RSVP in a tap.</p>
          <a className='btn y' href='#events'>Browse events <span>→</span></a>
        </div>
        {next && (
          <Link className={`frame ${next.category}`} to={`/events/${next.id}`}>
            <div className='in'>
              <span className='pill' style={{ alignSelf: 'flex-start', marginBottom: 'auto' }}>Up next · {fmt(next.date).day} {fmt(next.date).mon} {fmt(next.date).year}</span>
              <h2>{next.title}</h2>
              <p style={{ margin: '6px 0 0' }}>{next.club}</p>
            </div>
            <div className='ring'>
              <svg viewBox='0 0 100 100'><defs><path id='c' d='M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0' /></defs><text><textPath href='#c'>SEE YOU THERE • SEE YOU THERE •</textPath></text></svg>
            </div>
          </Link>
        )}
      </header>

      <div className='marquee' aria-hidden='true'><div>{[...words, ...words, ...words, ...words].map((w, i) => <span key={i}>{w} ✺</span>)}</div></div>

      <section className='stats'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard label='My RSVPs' value={myIds.length} />
      </section>

      <section className='controls' id='events'>
        <input type='text' placeholder='Search events...' value={search} onChange={(e) => setSearch(e.target.value)} aria-label='Search events' />
        <div className='chips'>
          {categories.map((c) => (
            <button key={c} className={c === category ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </section>

      {loading ? (
        <section className='grid'>{[1, 2, 3].map((i) => <div key={i} className='sk' />)}</section>
      ) : error ? (
        <div className='empty'><h2>Could not load events</h2><p role='alert' className='error'>{error}</p><button className='btn y' onClick={loadData}>Try again</button></div>
      ) : filtered.length === 0 ? (
        <div className='empty'><h2>No events found</h2><p className='muted'>Try a different search or category.</p></div>
      ) : (
        <section className='grid'>
          {filtered.map((e, i) => (
            <Reveal key={e.id} d={i % 3}>
              <EventCard event={e} isRegistered={myIds.includes(e.id)} onToggle={user ? toggleRegister : null} isAdmin={user?.role === 'admin'} onDelete={handleDelete} />
            </Reveal>
          ))}
        </section>
      )}
    </main>
  );
}
