import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaShieldAlt } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/profile/setup');
    } catch (err) {
      const data = err.response?.data;
      if (data) { setError(Object.values(data).flat().join(', ')); }
      else { setError('Registration failed'); }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - gradient */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-tinder-orange via-tinder-red to-tinder-pink relative overflow-hidden">
        <div className="absolute inset-0 bg-black/5" />
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12 text-white">
          <img src="/images/tinder-flame.svg" alt="" className="w-20 h-20 brightness-0 invert mb-6" />
          <h1 className="text-5xl font-black tracking-tight mb-4">FlameMatch</h1>
          <p className="text-xl font-light text-white/80 text-center max-w-sm">Start something new</p>
          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            <div><p className="text-3xl font-black">10k+</p><p className="text-white/60 text-sm">Active Users</p></div>
            <div><p className="text-3xl font-black">5k+</p><p className="text-white/60 text-sm">Matches</p></div>
            <div><p className="text-3xl font-black">98%</p><p className="text-white/60 text-sm">Satisfaction</p></div>
          </div>
        </div>
      </div>

      {/* Right - form */}
      <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
        <AnimatedBackground />
        <div className="w-full max-w-md relative z-10">
          <div className="lg:hidden text-center mb-8">
            <img src="/images/tinder-flame.svg" alt="" className="w-14 h-14 mx-auto mb-3" />
            <h1 className="text-3xl font-black tinder-gradient-text">FlameMatch</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Create account</h2>
            <p className="text-gray-400 text-sm">Start finding your match</p>
          </div>

          {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Username</label>
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={13} />
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition-all text-sm"
                  placeholder="Choose a username" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={13} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition-all text-sm"
                  placeholder="your@email.com" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={12} />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition-all text-sm"
                    placeholder="6+ chars" required minLength={6} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">Confirm</label>
                <div className="relative">
                  <FaShieldAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={12} />
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition-all text-sm"
                    placeholder="Repeat" required />
                </div>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 text-sm uppercase tracking-wider mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  Creating...
                </span>
              ) : 'CREATE ACCOUNT'}
            </button>
          </form>

          <p className="text-center mt-6 text-gray-400 text-sm">
            Already have an account? <Link to="/login" className="text-tinder-pink font-bold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
