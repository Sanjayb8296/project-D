import { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { FaMapMarkerAlt, FaCheckCircle, FaInstagram, FaSpotify } from 'react-icons/fa';

export default function SwipeCard({ profile, onSwipe, isTop }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-12, 0, 12]);
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);

  const photos = profile.photo_urls?.length > 0
    ? profile.photo_urls
    : [`/profiles/${profile.gender === 'male' ? 'Arjun' : 'Priya'}.jpg`];

  const nextPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x > 100) onSwipe('like');
    else if (info.offset.x < -100) onSwipe('dislike');
  };

  if (!isTop) {
    return (
      <div className="absolute inset-0 rounded-xl overflow-hidden z-0" style={{ transform: 'scale(0.95) translateY(12px)' }}>
        <img src={photos[0]} alt={profile.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
      </div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing select-none bg-gray-200 z-10"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      exit={{
        x: x.get() > 0 ? 500 : -500,
        opacity: 0,
        transition: { duration: 0.3 },
      }}
    >
      <div className="relative w-full h-full">
        <img
          src={photos[photoIndex]}
          alt={profile.name}
          className="w-full h-full object-cover"
          draggable={false}
          onLoad={() => setImgLoaded(true)}
          style={{ opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.3s' }}
        />

        {/* Photo nav + indicators */}
        {photos.length > 1 && (
          <>
            <div className="absolute left-0 top-0 w-1/3 h-2/3 z-10 cursor-pointer" onClick={prevPhoto} />
            <div className="absolute right-0 top-0 w-1/3 h-2/3 z-10 cursor-pointer" onClick={nextPhoto} />
            <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
              {photos.map((_, i) => (
                <div key={i} className={`h-[3px] flex-1 rounded-full transition-colors ${i === photoIndex ? 'bg-white' : 'bg-white/30'}`} />
              ))}
            </div>
          </>
        )}

        {/* LIKE / NOPE stamps - Tinder style */}
        <motion.div className="absolute top-24 left-6 z-30 -rotate-[30deg] pointer-events-none" style={{ opacity: likeOpacity }}>
          <div className="border-[3px] border-tinder-green rounded-md px-4 py-1">
            <span className="text-tinder-green text-4xl font-black tracking-wider">LIKE</span>
          </div>
        </motion.div>
        <motion.div className="absolute top-24 right-6 z-30 rotate-[30deg] pointer-events-none" style={{ opacity: nopeOpacity }}>
          <div className="border-[3px] border-tinder-red rounded-md px-4 py-1">
            <span className="text-tinder-red text-4xl font-black tracking-wider">NOPE</span>
          </div>
        </motion.div>

        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-2/5 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />

        {/* Profile info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-20 cursor-pointer" onClick={() => setShowDetails(!showDetails)}>
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-2xl font-bold">{profile.name}</h2>
            <span className="text-2xl font-light">{profile.age}</span>
            {profile.is_verified && <FaCheckCircle className="text-blue-400 text-base" />}
          </div>

          {profile.location && (
            <p className="flex items-center gap-1 text-sm text-white/80 mb-1">
              <FaMapMarkerAlt size={10} /> {profile.location}
            </p>
          )}

          {showDetails && (
            <div className="mt-2 space-y-2 animate-bounce-in">
              {(profile.instagram_url || profile.spotify_url) && (
                <div className="flex items-center gap-3">
                  {profile.instagram_url && (
                    <a href={profile.instagram_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 text-white/80 hover:text-white text-xs">
                      <FaInstagram size={14} /> Instagram
                    </a>
                  )}
                  {profile.spotify_url && (
                    <a href={profile.spotify_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 text-white/80 hover:text-white text-xs">
                      <FaSpotify size={14} /> Spotify
                    </a>
                  )}
                </div>
              )}

              {profile.bio && <p className="text-sm text-white/90 leading-relaxed">{profile.bio}</p>}

              {profile.prompt_question && profile.prompt_answer && (
                <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2">
                  <p className="text-[11px] text-white/60 font-semibold mb-0.5">{profile.prompt_question}</p>
                  <p className="text-sm text-white">{profile.prompt_answer}</p>
                </div>
              )}

              {profile.interests?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.slice(0, 5).map((interest, idx) => (
                    <span key={idx} className="px-3 py-1 bg-white/15 backdrop-blur rounded-full text-xs font-medium">{interest}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {!showDetails && profile.bio && (
            <p className="text-sm text-white/70 line-clamp-1 mt-0.5">{profile.bio}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
