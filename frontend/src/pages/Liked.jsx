import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaCheck, FaLock } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';
import API from '../api/axios';

export default function Liked() {
  const [liked, setLiked] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLiked = async () => {
      try {
        const { data } = await API.get('/matching/liked/');
        setLiked(data);
      } catch (err) {
        console.error('Failed to fetch liked users:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLiked();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden transition-colors">
        <AnimatedBackground />
        <div className="w-12 h-12 border-4 border-tinder-pink border-t-transparent rounded-full animate-spin relative z-10" />
      </div>
    );
  }

  const matched = liked.filter(p => p.is_matched);
  const pending = liked.filter(p => !p.is_matched);

  return (
    <div className="min-h-screen pt-14 pb-20 md:pb-4 transition-colors duration-300 relative overflow-hidden">
      <AnimatedBackground />
      <div className="max-w-2xl mx-auto px-4 pt-4 relative z-10">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-gray-900">{liked.length} Like{liked.length !== 1 ? 's' : ''}</h1>
          <Link to="/premium" className="px-4 py-2 bg-gradient-to-r from-tinder-gold to-yellow-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
            See who likes you
          </Link>
        </div>

        {liked.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 dark:bg-dark-card rounded-full flex items-center justify-center mx-auto mb-4">
              <FaHeart className="text-3xl text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-1">No likes yet</h3>
            <p className="text-sm text-gray-400 mb-5">Start swiping to like people!</p>
            <Link to="/" className="inline-block px-8 py-2.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full text-sm">
              Start Swiping
            </Link>
          </div>
        ) : (
          <>
            {matched.length > 0 && (
              <div className="mb-6">
                <h2 className="text-xs font-bold text-tinder-green uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <FaCheck size={10} /> Matched ({matched.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {matched.map((profile) => <ProfileCard key={profile.id} profile={profile} isMatched />)}
                </div>
              </div>
            )}

            {pending.length > 0 && (
              <div>
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <FaHeart size={10} /> Liked ({pending.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {pending.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ProfileCard({ profile, isMatched }) {
  const photo = profile.photo_urls?.[0]
    || `/profiles/${profile.gender === 'male' ? 'Arjun' : 'Priya'}.jpg`;

  return (
    <div className="relative rounded-xl overflow-hidden group">
      <div className="aspect-[3/4] relative">
        <img src={photo} alt={profile.name} className="w-full h-full object-cover" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
          <p className="font-bold text-sm">{profile.name}, {profile.age}</p>
          {profile.location && <p className="text-[10px] text-white/60">{profile.location}</p>}
        </div>
        {isMatched && (
          <div className="absolute top-2 right-2 bg-tinder-green text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <FaCheck size={7} /> Match
          </div>
        )}
        {!isMatched && (
          <div className="absolute top-2 right-2 bg-tinder-pink text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <FaHeart size={7} /> Liked
          </div>
        )}
      </div>
    </div>
  );
}
