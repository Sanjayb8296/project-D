import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaComments, FaSearch } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';
import API from '../api/axios';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const { data } = await API.get('/matching/matches/');
        setMatches(data);
      } catch (err) {
        console.error('Failed to fetch matches:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const filtered = matches.filter(m =>
    m.other_user?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden transition-colors">
        <AnimatedBackground />
        <div className="w-12 h-12 border-4 border-tinder-pink border-t-transparent rounded-full animate-spin relative z-10" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-14 pb-20 md:pb-4 transition-colors duration-300 relative overflow-hidden">
      <AnimatedBackground />
      <div className="max-w-lg mx-auto relative z-10">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        </div>

        <div className="px-4 pb-3">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={13} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-100 dark:bg-dark-card rounded-full text-sm outline-none focus:ring-2 focus:ring-tinder-pink/20 transition"
              placeholder="Search matches" />
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 bg-gray-100 dark:bg-dark-card rounded-full flex items-center justify-center mx-auto mb-4">
              <FaComments className="text-3xl text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-1">No matches yet</h3>
            <p className="text-sm text-gray-400 max-w-xs mx-auto mb-5">
              When you and someone else both like each other, you'll be able to chat here
            </p>
            <Link to="/" className="inline-block px-8 py-2.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full text-sm">
              Start Swiping
            </Link>
          </div>
        ) : (
          <>
            <div className="px-4 mb-4">
              <h2 className="text-xs font-bold text-tinder-gold uppercase tracking-widest mb-3">New Matches</h2>
              <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
                {matches.map((match) => {
                  const other = match.other_user;
                  if (!other) return null;
                  const photo = other.photo_urls?.[0]
                    || `/profiles/${other.gender === 'male' ? 'Arjun' : 'Priya'}.jpg`;
                  return (
                    <Link key={match.id} to={`/chat/${match.id}`} className="flex-shrink-0 text-center">
                      <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-tinder-pink to-tinder-orange">
                        <img src={photo} alt={other.name} className="w-full h-full rounded-full object-cover border-2 border-white dark:border-dark" />
                      </div>
                      <p className="text-[11px] font-medium text-gray-700 mt-1 truncate w-16">{other.name?.split(' ')[0]}</p>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-gray-100 dark:bg-dark-border mx-4" />

            <div className="px-4 pt-3">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Messages</h2>
              <div className="divide-y divide-gray-50 dark:divide-dark-border">
                {filtered.map((match) => {
                  const other = match.other_user;
                  if (!other) return null;
                  const photo = other.photo_urls?.[0]
                    || `/profiles/${other.gender === 'male' ? 'Arjun' : 'Priya'}.jpg`;
                  return (
                    <Link key={match.id} to={`/chat/${match.id}`}
                      className="flex items-center gap-3 py-3 hover:bg-gray-50 dark:hover:bg-dark-card -mx-4 px-4 transition">
                      <div className="relative flex-shrink-0">
                        <img src={photo} alt={other.name} className="w-14 h-14 rounded-full object-cover" />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-tinder-green rounded-full border-2 border-white dark:border-dark" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 text-sm">{other.name}</h3>
                        <p className="text-xs text-gray-400 truncate">Tap to start chatting...</p>
                      </div>
                      <span className="text-[10px] text-gray-300">Now</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
