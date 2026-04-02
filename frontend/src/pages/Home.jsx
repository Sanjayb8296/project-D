import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaTimes, FaHeart, FaStar, FaUndo, FaBolt, FaMapMarkerAlt, FaCrown, FaVideo, FaEye, FaInfinity } from 'react-icons/fa';
import { HiViewGrid } from 'react-icons/hi';
import { RiFireFill } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import SwipeCard from '../components/SwipeCard';
import AnimatedBackground from '../components/AnimatedBackground';
import API from '../api/axios';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('swipe');
  const [profiles, setProfiles] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchPopup, setMatchPopup] = useState(null);
  const [swiping, setSwiping] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showPremium, setShowPremium] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const lastSwipedRef = useRef(null);
  const cardContainerRef = useRef(null);

  useEffect(() => {
    if (user && !user.profile) navigate('/profile/setup');
  }, [user, navigate]);

  // Parallax mouse tracking
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Show premium popup on first visit
  useEffect(() => {
    const dismissed = sessionStorage.getItem('premiumDismissed');
    if (!dismissed && user?.profile && !user?.profile?.is_premium) {
      const timer = setTimeout(() => setShowPremium(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const fetchProfiles = useCallback(async () => {
    try {
      const { data } = await API.get('/matching/discover/');
      setProfiles(data);
    } catch (err) {
      console.error('Failed to fetch profiles:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllProfiles = useCallback(async () => {
    try {
      const { data } = await API.get('/matching/all-profiles/');
      setAllProfiles(data);
    } catch (err) {
      console.error('Failed to fetch all profiles:', err);
    }
  }, []);

  useEffect(() => {
    fetchProfiles();
    fetchAllProfiles();
  }, [fetchProfiles, fetchAllProfiles]);

  const handleSwipe = async (direction) => {
    if (profiles.length === 0 || swiping) return;
    setSwiping(true);
    const currentProfile = profiles[0];
    setProfiles((prev) => prev.slice(1));
    try {
      const { data } = await API.post('/matching/swipe/', { swiped_id: currentProfile.user, direction });
      lastSwipedRef.current = currentProfile;
      if (data.is_match) setMatchPopup({ profile: currentProfile, match: data.match });
    } catch (err) {
      if (err.response?.status === 400 && direction === 'superlike') {
        alert(err.response.data?.detail || 'No super likes remaining today!');
        setProfiles((prev) => [currentProfile, ...prev]);
      }
    } finally {
      setSwiping(false);
    }
    if (profiles.length <= 3) fetchProfiles();
  };

  const handleUndo = async () => {
    if (undoing) return;
    setUndoing(true);
    try {
      const { data } = await API.post('/matching/undo/');
      if (data.profile) { setProfiles((prev) => [data.profile, ...prev]); lastSwipedRef.current = null; }
    } catch (err) {
      console.error('Undo failed');
    } finally {
      setUndoing(false);
    }
  };

  const handleBrowseLike = async (profile) => {
    try {
      const { data } = await API.post('/matching/swipe/', { swiped_id: profile.user, direction: 'like' });
      if (data.is_match) setMatchPopup({ profile, match: data.match });
      setProfiles((prev) => prev.filter((p) => p.user !== profile.user));
      setAllProfiles((prev) => prev.map((p) => p.user === profile.user ? { ...p, _swiped: 'like' } : p));
    } catch (err) {
      if (err.response?.status === 400) {
        setAllProfiles((prev) => prev.map((p) => p.user === profile.user ? { ...p, _swiped: 'already' } : p));
      }
    }
  };

  const dismissPremium = () => {
    setShowPremium(false);
    sessionStorage.setItem('premiumDismissed', 'true');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
        <AnimatedBackground />
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-12 h-12 border-4 border-tinder-pink border-t-transparent rounded-full relative z-10" />
        <p className="mt-4 text-gray-400 text-sm relative z-10">Finding people near you...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-14 pb-20 md:pb-4 relative overflow-hidden">
      {/* Animated background layer */}
      <AnimatedBackground />

      {/* Tab switcher - glassmorphism */}
      <div className="max-w-[500px] mx-auto px-4 pt-3 pb-2 relative z-10">
        <div className="flex glass rounded-xl p-1">
          <button onClick={() => setTab('swipe')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
              tab === 'swipe' ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white shadow-lg shadow-tinder-pink/25' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}>
            <RiFireFill size={18} /> Swipe
          </button>
          <button onClick={() => setTab('browse')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
              tab === 'browse' ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white shadow-lg shadow-tinder-pink/25' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}>
            <HiViewGrid size={18} /> Browse All
          </button>
        </div>
      </div>

      {/* Swipe Tab */}
      {tab === 'swipe' && (
        <div className="max-w-[375px] mx-auto px-2 pt-2 relative z-10">
          {/* Swipe card container with glassmorphism and glow */}
          <div ref={cardContainerRef}
            className="relative w-full rounded-2xl parallax-card"
            style={{
              height: 'min(70vh, 560px)',
              transform: `perspective(1000px) rotateY(${mousePos.x * 2}deg) rotateX(${-mousePos.y * 2}deg)`,
            }}>
            {/* Glow behind the card */}
            <div className="absolute -inset-4 rounded-3xl opacity-60 blur-2xl -z-10"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(253,38,122,0.15) 0%, rgba(255,96,54,0.1) 40%, transparent 70%)',
              }} />

            {profiles.length > 0 ? (
              <AnimatePresence>
                {profiles.slice(0, 2).map((profile, index) => (
                  <SwipeCard key={profile.id} profile={profile} isTop={index === 0} onSwipe={handleSwipe} />
                ))}
              </AnimatePresence>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center glass rounded-2xl card-glow">
                <img src="/images/tinder-flame.svg" alt="" className="w-16 h-16 mb-4 opacity-20" />
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-1">No more profiles</h3>
                <p className="text-sm text-gray-400 text-center px-8 mb-5">Check the Browse tab to see all profiles.</p>
                <button onClick={() => { setLoading(true); fetchProfiles(); }}
                  className="px-8 py-2.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full text-sm hover:opacity-90 hover:shadow-lg hover:shadow-tinder-pink/30 transition-all">
                  Refresh
                </button>
              </motion.div>
            )}
          </div>

          {/* Action buttons with glassmorphism */}
          {profiles.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="flex items-center justify-center gap-4 mt-5">
              <button onClick={handleUndo} disabled={undoing}
                className="w-11 h-11 rounded-full glass card-glow flex items-center justify-center text-yellow-500 hover:scale-110 active:scale-90 transition-all disabled:opacity-30">
                <FaUndo size={16} />
              </button>
              <button onClick={() => handleSwipe('dislike')}
                className="w-14 h-14 rounded-full glass card-glow flex items-center justify-center text-tinder-red hover:scale-110 active:scale-90 transition-all hover:shadow-red-500/20">
                <FaTimes size={28} />
              </button>
              <button onClick={() => handleSwipe('superlike')}
                className="w-11 h-11 rounded-full glass card-glow flex items-center justify-center text-blue-500 hover:scale-110 active:scale-90 transition-all">
                <FaStar size={18} />
              </button>
              <button onClick={() => handleSwipe('like')}
                className="w-14 h-14 rounded-full glass card-glow flex items-center justify-center text-tinder-green hover:scale-110 active:scale-90 transition-all hover:shadow-green-500/20">
                <FaHeart size={24} />
              </button>
              <button onClick={() => fetchProfiles()}
                className="w-11 h-11 rounded-full glass card-glow flex items-center justify-center text-purple-500 hover:scale-110 active:scale-90 transition-all">
                <FaBolt size={18} />
              </button>
            </motion.div>
          )}
        </div>
      )}

      {/* Browse Tab */}
      {tab === 'browse' && (
        <div className="max-w-3xl mx-auto px-4 pt-2 relative z-10">
          <p className="text-gray-400 text-xs font-medium mb-3">{allProfiles.length} profiles</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {allProfiles.map((profile, i) => (
              <motion.div key={profile.id} initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: i * 0.04, type: 'spring', damping: 20 }}
                className={`relative rounded-xl overflow-hidden card-glow hover:scale-[1.02] transition-all duration-300 cursor-pointer group ${profile._swiped ? 'opacity-60' : ''}`}
                onClick={() => !profile._swiped && setSelectedProfile(profile)}>
                <div className="aspect-[3/4] relative">
                  <img src={profile.photo_urls?.[0] || '/profiles/Arjun.jpg'} alt={profile.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-white font-bold text-sm">{profile.name}, {profile.age}</h3>
                    {profile.location && (
                      <p className="text-white/70 text-[11px] flex items-center gap-1 mt-0.5"><FaMapMarkerAlt size={8} /> {profile.location}</p>
                    )}
                  </div>
                  {profile._swiped && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="bg-tinder-green text-white text-xs font-bold px-3 py-1 rounded-full">Liked</span>
                    </div>
                  )}
                </div>
                {!profile._swiped && (
                  <button onClick={(e) => { e.stopPropagation(); handleBrowseLike(profile); }}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 backdrop-blur shadow flex items-center justify-center text-tinder-pink opacity-0 group-hover:opacity-100 transition-all hover:scale-110">
                    <FaHeart size={14} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Profile detail modal */}
      <AnimatePresence>
        {selectedProfile && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-center justify-center z-[100] p-4"
            onClick={() => setSelectedProfile(null)}>
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30, opacity: 0 }}
              className="bg-white dark:bg-dark-card rounded-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto card-glow" onClick={(e) => e.stopPropagation()}>
              <div className="relative">
                <img src={selectedProfile.photo_urls?.[0] || '/profiles/Arjun.jpg'} alt={selectedProfile.name}
                  className="w-full aspect-[3/4] object-cover rounded-t-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-t-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h2 className="text-white text-2xl font-bold">{selectedProfile.name}, {selectedProfile.age}</h2>
                  {selectedProfile.location && (
                    <p className="text-white/80 text-sm flex items-center gap-1 mt-1"><FaMapMarkerAlt size={10} /> {selectedProfile.location}</p>
                  )}
                </div>
                <button onClick={() => setSelectedProfile(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center hover:bg-black/60 transition">
                  <FaTimes size={14} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                {selectedProfile.bio && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-1">About</h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{selectedProfile.bio}</p>
                  </div>
                )}
                {selectedProfile.interests?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProfile.interests.map((interest, i) => (
                        <span key={i} className="px-3 py-1 bg-pink-50 dark:bg-[#2d1a24] text-tinder-pink text-xs font-medium rounded-full border border-pink-100 dark:border-pink-900/30">{interest}</span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedProfile.photo_urls?.[1] && (
                  <img src={selectedProfile.photo_urls[1]} alt="" className="w-full rounded-xl object-cover aspect-[4/3]" />
                )}
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setSelectedProfile(null)}
                    className="flex-1 py-3 rounded-full border-2 border-gray-200 dark:border-dark-border text-gray-400 font-bold text-sm hover:bg-gray-50 dark:hover:bg-dark transition flex items-center justify-center gap-2">
                    <FaTimes size={14} /> NOPE
                  </button>
                  <button onClick={() => { handleBrowseLike(selectedProfile); setSelectedProfile(null); }}
                    className="flex-1 py-3 rounded-full bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold text-sm hover:opacity-90 hover:shadow-lg hover:shadow-tinder-pink/30 transition-all flex items-center justify-center gap-2">
                    <FaHeart size={14} /> LIKE
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Upgrade Popup */}
      <AnimatePresence>
        {showPremium && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center z-[90] p-4"
            onClick={dismissPremium}>
            <motion.div
              initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white dark:bg-dark-card rounded-2xl max-w-sm w-full shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}>
              <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 p-6 text-center relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full" />
                <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-white/10 rounded-full" />
                <FaCrown className="text-white/90 mx-auto mb-2" size={32} />
                <h2 className="text-white text-xl font-black">Get FlameMatch Gold</h2>
                <p className="text-white/80 text-xs mt-1">Unlock the full experience</p>
              </div>
              <div className="p-5">
                <div className="space-y-3 mb-5">
                  {[
                    { icon: <FaInfinity />, label: 'Unlimited Swipes', desc: 'Like as many profiles as you want' },
                    { icon: <FaVideo />, label: 'Unlimited Video Calls', desc: 'Face-to-face with your matches' },
                    { icon: <FaEye />, label: 'See Who Likes You', desc: 'Match instantly with people who liked you' },
                    { icon: <FaStar />, label: '5 Super Likes / Day', desc: 'Stand out from everyone else' },
                  ].map((f, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-yellow-50 dark:bg-[#2d2a1a] flex items-center justify-center text-yellow-500 flex-shrink-0">
                        {f.icon}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{f.label}</p>
                        <p className="text-[10px] text-gray-400">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/payment?plan=gold" onClick={dismissPremium}
                  className="block w-full py-3.5 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white font-bold rounded-full text-sm text-center hover:opacity-90 transition shadow-md shadow-yellow-500/20">
                  Upgrade to Gold — ₹999/mo
                </Link>
                <button onClick={dismissPremium}
                  className="w-full mt-2 py-2 text-gray-400 text-xs font-medium hover:text-gray-600 transition">
                  Maybe later
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Match popup */}
      <AnimatePresence>
        {matchPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gradient-to-b from-tinder-pink/95 to-tinder-orange/95 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
            onClick={() => setMatchPopup(null)}>
            <motion.div initial={{ scale: 0.5, y: 60 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 60, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="text-center text-white max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
              <p className="text-white/70 font-medium text-lg mb-1">IT'S A</p>
              <h2 className="text-6xl font-black mb-8 tracking-tight" style={{ textShadow: '0 2px 20px rgba(0,0,0,0.2)' }}>MATCH</h2>
              <p className="text-white/80 mb-6 text-sm">You and {matchPopup.profile.name} have liked each other.</p>
              <div className="flex items-center justify-center mb-10 -space-x-6">
                <img src={user?.profile?.photo_urls?.[0] || `/profiles/Arjun.jpg`} alt="You"
                  className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-2xl z-10" />
                <img src={matchPopup.profile.photo_urls?.[0] || `/profiles/Priya.jpg`} alt={matchPopup.profile.name}
                  className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-2xl" />
              </div>
              <button onClick={() => {
                const matchId = matchPopup.match?.id;
                setMatchPopup(null);
                if (matchId) navigate(`/chat/${matchId}`);
                else navigate('/matches');
              }} className="w-full py-3.5 bg-white text-tinder-pink font-bold rounded-full text-base mb-3 hover:bg-gray-50 transition shadow-lg">
                SEND A MESSAGE
              </button>
              <button onClick={() => setMatchPopup(null)}
                className="w-full py-3 border-2 border-white/40 text-white font-semibold rounded-full hover:bg-white/10 transition">
                KEEP SWIPING
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
