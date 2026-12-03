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
      <header className='hero-bento'>
        <div className='hero-main'>
          <div>
            <span className='eyebrow'>
              <i className='pulse-dot' />
              {!loading && !error ? `${events.length} events live` : 'Campus feed'}
            </span>
            <h1>Where campus <em>comes alive.</em></h1>
            <p className='lead'>Discover what is happening on campus and RSVP in a tap.</p>
          </div>
          <div className='hero-actions'>
            <a className='btn y' href='#events'>Browse events <span>→</span></a>
            <Link className='btn ghost' to='/predict'>Placement Predictor <span>→</span></Link>
          </div>
        </div>

        {next && (
          <Link className={`spotlight ${next.category}`} to={`/events/${next.id}`}>
            <div className='spotlight-top'>
              <span className='spotlight-tag'>Up next · {next.category}</span>
              <span className='spotlight-date'>{fmt(next.date).day} {fmt(next.date).mon} {fmt(next.date).year}</span>
            </div>
            <div className='spotlight-body'>
              <h2>{next.title}</h2>
              <p className='spotlight-club'>{next.club}</p>
            </div>
            <div>
              <div className='seat-meta'>
                <span>Seats reserved</span>
                <strong>{next.registered} / {next.seats}</strong>
              </div>
              <div className='seat' style={{ marginBottom: 16 }}>
                <i style={{ '--w': `${Math.min(100, Math.round((next.registered / next.seats) * 100))}%` }} />
              </div>
              <div className='spotlight-foot'>
                <span>Open event pass</span>
                <span>View details →</span>
              </div>
            </div>
          </Link>
        )}
      </header>

      <div className='ticker' aria-hidden='true'>
        <div className='ticker-track'>
          {[...words, ...words, ...words, ...words].map((w, i) => <span key={i}>{w}</span>)}
        </div>
      </div>

      <section className='stats'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard label='My RSVPs' value={myIds.length} />
      </section>

      <section className='controls' id='events'>
        <div className='search-box'>
          <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
            <circle cx='11' cy='11' r='8' />
            <path d='m21 21-4.3-4.3' />
          </svg>
          <input type='text' placeholder='Search events...' value={search} onChange={(e) => setSearch(e.target.value)} aria-label='Search events' />
        </div>
        <div className='chips'>
          {categories.map((c) => (
            <button key={c} className={c === category ? `chip active ${c}` : `chip ${c}`} onClick={() => setCategory(c)}>
              {c !== 'All' && <i className='chip-dot' />}
              {c}
            </button>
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
