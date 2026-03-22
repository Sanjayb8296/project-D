import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCamera, FaTimes, FaInstagram, FaSpotify, FaArrowRight, FaArrowLeft, FaCheck, FaPlus, FaCloudUploadAlt } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';
import API from '../api/axios';

const INTEREST_OPTIONS = [
  'Travel', 'Music', 'Cooking', 'Fitness', 'Photography', 'Reading',
  'Gaming', 'Movies', 'Hiking', 'Art', 'Dancing', 'Yoga',
  'Coffee', 'Sports', 'Fashion', 'Technology', 'Animals', 'Foodie',
  'Nature', 'Writing', 'Meditation', 'Beach', 'Comedy', 'Science',
];

const PROMPT_OPTIONS = [
  'Two truths and a lie...',
  'My ideal first date would be...',
  'The way to my heart is...',
  'A fun fact about me...',
  'I geek out on...',
  'My most controversial opinion...',
  'The best travel story I have...',
  "I won't shut up about...",
];

const STEPS = [
  { title: 'Basic Info', subtitle: 'Tell us about yourself' },
  { title: 'Profile Details', subtitle: 'Show your personality' },
  { title: 'Social & Preferences', subtitle: 'Connect & discover' },
  { title: 'Your Photos', subtitle: 'Add at least 3 photos' },
];

export default function ProfileSetup() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile;
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  // Step 1: Basic Info
  const [name, setName] = useState(profile?.name || '');
  const [age, setAge] = useState(profile?.age || 20);
  const [birthdate, setBirthdate] = useState(profile?.birthdate || '');
  const [gender, setGender] = useState(profile?.gender || 'other');
  const [location, setLocation] = useState(profile?.location || '');

  // Step 2: Profile Details
  const [bio, setBio] = useState(profile?.bio || '');
  const [promptQuestion, setPromptQuestion] = useState(profile?.prompt_question || '');
  const [promptAnswer, setPromptAnswer] = useState(profile?.prompt_answer || '');

  // Step 3: Social & Preferences
  const [interests, setInterests] = useState(profile?.interests || []);
  const [instagramUrl, setInstagramUrl] = useState(profile?.instagram_url || '');
  const [spotifyUrl, setSpotifyUrl] = useState(profile?.spotify_url || '');
  const [preferredGender, setPreferredGender] = useState(profile?.preferred_gender || 'any');
  const [minAge, setMinAge] = useState(profile?.min_age_pref || 18);
  const [maxAge, setMaxAge] = useState(profile?.max_age_pref || 50);

  // Step 4: Photos
  const [photoUrls, setPhotoUrls] = useState(profile?.photo_urls || []);
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest)
        : prev.length < 6 ? [...prev, interest] : prev
    );
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (photoUrls.length + files.length > 6) {
      setError('Maximum 6 photos allowed');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('photos', files[i]);
      }
      const { data } = await API.post('/auth/upload-photos/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPhotoUrls((prev) => [...prev, ...data.urls]);
    } catch (err) {
      setError('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const addPhotoUrl = () => {
    if (photoUrl && photoUrls.length < 6) {
      setPhotoUrls([...photoUrls, photoUrl]);
      setPhotoUrl('');
    }
  };

  const removePhoto = (index) => setPhotoUrls(photoUrls.filter((_, i) => i !== index));

  const validateStep = () => {
    setError('');
    if (step === 0) {
      if (!name.trim()) { setError('Name is required'); return false; }
      if (!gender) { setError('Please select your gender'); return false; }
    }
    if (step === 3) {
      if (photoUrls.length < 3) { setError('Please add at least 3 photos'); return false; }
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    if (step < 3) { setDirection(1); setStep(step + 1); }
  };

  const prevStep = () => {
    if (step > 0) { setDirection(-1); setStep(step - 1); }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    setError('');
    try {
      const payload = {
        name, age, birthdate: birthdate || null, gender, bio,
        prompt_question: promptQuestion, prompt_answer: promptAnswer,
        interests, photo_urls: photoUrls, location,
        instagram_url: instagramUrl, spotify_url: spotifyUrl,
        preferred_gender: preferredGender, min_age_pref: minAge, max_age_pref: maxAge,
      };
      const method = profile ? 'put' : 'post';
      const { data } = await API[method]('/auth/profile/', payload);
      updateProfile(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: (d) => ({ x: d > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d) => ({ x: d > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 transition-colors duration-300 relative overflow-hidden">
      <AnimatedBackground />
      <div className="w-full max-w-lg relative z-10">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{STEPS[step].title}</h1>
              <p className="text-xs text-gray-400">{STEPS[step].subtitle}</p>
            </div>
            <span className="text-xs font-bold text-tinder-pink bg-pink-50 px-3 py-1 rounded-full">
              {step + 1} / 4
            </span>
          </div>
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                i <= step ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange' : 'bg-gray-200'
              }`} />
            ))}
          </div>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm font-medium">
            {error}
          </motion.div>
        )}

        {/* Step content with animation */}
        <div className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-xl rounded-2xl shadow-lg overflow-hidden min-h-[420px] transition-colors duration-300 border border-white/30 dark:border-white/5">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="p-6"
            >
              {/* STEP 1: Basic Info */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-gradient-to-r from-tinder-pink to-tinder-orange rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-white text-3xl font-black">{name ? name[0].toUpperCase() : '?'}</span>
                    </div>
                    <p className="text-xs text-gray-400">Your profile avatar</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Name *</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition text-sm"
                      placeholder="What's your name?" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Birthday</label>
                    <input type="date" value={birthdate} onChange={(e) => {
                      setBirthdate(e.target.value);
                      if (e.target.value) { setAge(Math.floor((Date.now() - new Date(e.target.value).getTime()) / (365.25 * 24 * 60 * 60 * 1000))); }
                    }} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Gender *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[['male', 'Man'], ['female', 'Woman'], ['other', 'More']].map(([val, label]) => (
                        <button key={val} type="button" onClick={() => setGender(val)}
                          className={`py-3 rounded-xl text-sm font-semibold transition ${
                            gender === val
                              ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white shadow-md'
                              : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'
                          }`}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Location</label>
                    <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition text-sm"
                      placeholder="Your city" />
                  </div>
                </div>
              )}

              {/* STEP 2: Profile Details */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">About Me</label>
                      <span className="text-[10px] text-gray-300">{bio.length}/500</span>
                    </div>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} rows={4}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink focus:bg-white outline-none transition resize-none text-sm"
                      placeholder="Write something interesting about yourself... What makes you unique?" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Icebreaker Prompt</label>
                    <select value={promptQuestion} onChange={(e) => setPromptQuestion(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink outline-none transition text-sm mb-2">
                      <option value="">Choose a prompt...</option>
                      {PROMPT_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    {promptQuestion && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <input type="text" value={promptAnswer} onChange={(e) => setPromptAnswer(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink outline-none transition text-sm"
                          placeholder="Your answer..." maxLength={300} />
                      </motion.div>
                    )}
                  </div>
                  <div className="bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl p-4">
                    <p className="text-xs text-gray-500 font-medium">
                      💡 Tip: Profiles with bios get 3x more matches! Be genuine and fun.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 3: Social & Preferences */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                      Interests ({interests.length}/6)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map((interest) => (
                        <button key={interest} type="button" onClick={() => toggleInterest(interest)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                            interests.includes(interest)
                              ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white shadow-sm'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}>{interest}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Social Links</label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          <FaInstagram className="text-white" size={16} />
                        </div>
                        <input type="text" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)}
                          className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink outline-none transition text-sm"
                          placeholder="Instagram username" />
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-green-500 flex items-center justify-center">
                          <FaSpotify className="text-white" size={16} />
                        </div>
                        <input type="text" value={spotifyUrl} onChange={(e) => setSpotifyUrl(e.target.value)}
                          className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink outline-none transition text-sm"
                          placeholder="Spotify profile link" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Discovery</label>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-gray-400 mb-1 uppercase font-semibold">Show Me</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[['any', 'Everyone'], ['male', 'Men'], ['female', 'Women']].map(([val, label]) => (
                            <button key={val} type="button" onClick={() => setPreferredGender(val)}
                              className={`py-2.5 rounded-xl text-xs font-semibold transition ${
                                preferredGender === val
                                  ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white'
                                  : 'bg-gray-50 text-gray-500 border border-gray-200'
                              }`}>{label}</button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 mb-1 uppercase font-semibold">Age Range: {minAge} - {maxAge}</label>
                        <div className="grid grid-cols-2 gap-3">
                          <input type="range" min={18} max={60} value={minAge} onChange={(e) => setMinAge(parseInt(e.target.value))} className="accent-tinder-pink" />
                          <input type="range" min={18} max={60} value={maxAge} onChange={(e) => setMaxAge(parseInt(e.target.value))} className="accent-tinder-pink" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: Photos */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {[...Array(6)].map((_, i) => {
                      const url = photoUrls[i];
                      return (
                        <div key={i} className={`aspect-[3/4] rounded-xl overflow-hidden relative ${
                          url ? 'shadow-sm' : 'border-2 border-dashed border-gray-200 bg-gray-50'
                        }`}>
                          {url ? (
                            <>
                              <img src={url} alt="" className="w-full h-full object-cover" />
                              <button type="button" onClick={() => removePhoto(i)}
                                className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-red-500 transition">
                                <FaTimes size={8} />
                              </button>
                              {i === 0 && (
                                <div className="absolute bottom-1.5 left-1.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white text-[8px] font-bold px-2 py-0.5 rounded-full">
                                  MAIN
                                </div>
                              )}
                              {i < 3 && (
                                <div className="absolute top-1.5 left-1.5">
                                  <div className="w-4 h-4 rounded-full bg-tinder-green flex items-center justify-center">
                                    <FaCheck size={7} className="text-white" />
                                  </div>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 cursor-pointer hover:text-tinder-pink hover:border-tinder-pink transition"
                              onClick={() => fileInputRef.current?.click()}>
                              <FaPlus size={16} />
                              <span className="text-[9px] mt-1 font-medium">
                                {i < 3 ? 'Required' : 'Optional'}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Upload button */}
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || photoUrls.length >= 6}
                    className="w-full py-3 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:border-tinder-pink hover:text-tinder-pink transition flex items-center justify-center gap-2 disabled:opacity-40">
                    <FaCloudUploadAlt size={16} />
                    {uploading ? 'Uploading...' : 'Upload from device'}
                  </button>
                  <input ref={fileInputRef} type="file" accept="image/*" multiple
                    onChange={handleFileUpload} className="hidden" />

                  {/* URL input fallback */}
                  <div className="flex gap-2">
                    <input type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPhotoUrl())}
                      className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:border-tinder-pink outline-none transition text-sm"
                      placeholder="Or paste image URL" />
                    <button type="button" onClick={addPhotoUrl} disabled={!photoUrl || photoUrls.length >= 6}
                      className="px-4 py-2.5 bg-tinder-pink text-white rounded-xl hover:opacity-90 disabled:opacity-30 transition font-bold text-sm">
                      Add
                    </button>
                  </div>

                  <div className={`rounded-xl p-3 text-xs font-medium ${
                    photoUrls.length >= 3 ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {photoUrls.length >= 3
                      ? `✓ ${photoUrls.length} photos added — looking great!`
                      : `⚠ Add ${3 - photoUrls.length} more photo${3 - photoUrls.length > 1 ? 's' : ''} (minimum 3 required)`
                    }
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3 mt-4">
          {step > 0 && (
            <button onClick={prevStep}
              className="flex-1 py-3.5 bg-white text-gray-600 font-bold rounded-full hover:bg-gray-50 transition flex items-center justify-center gap-2 text-sm shadow-sm">
              <FaArrowLeft size={12} /> Back
            </button>
          )}
          {step < 3 ? (
            <button onClick={nextStep}
              className="flex-1 py-3.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full hover:opacity-90 active:scale-[0.98] transition-all text-sm shadow-md flex items-center justify-center gap-2">
              Next <FaArrowRight size={12} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading}
              className="flex-1 py-3.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 text-sm shadow-md flex items-center justify-center gap-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  Saving...
                </span>
              ) : (
                <><FaCheck size={12} /> {profile ? 'Update Profile' : 'Create Profile'}</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
