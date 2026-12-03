import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthShell from '../components/AuthShell';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AuthShell title='Join the crowd.'>
      <form className='form' onSubmit={handleSubmit}>
        <h2 style={{ fontSize: 28, marginBottom: 4 }}>Create account</h2>
        <label>Name<input placeholder='Alex Rivera' value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>Email<input type='email' placeholder='you@campus.edu' value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password (at least 8 characters)<input type='password' placeholder='Minimum 8 characters' value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p role='alert' className='error'>{error}</p>}
        <button className='btn y' type='submit' disabled={saving}>{saving ? 'Creating...' : 'Register'}<span>→</span></button>
        <p className='muted'>Already have an account? <Link to='/login'>Login</Link></p>
      </form>
    </AuthShell>
  );
}
