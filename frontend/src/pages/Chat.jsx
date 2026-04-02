import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPaperPlane, FaEllipsisV, FaFlag, FaTimes, FaShieldAlt, FaVideo, FaPhoneSlash, FaMicrophoneSlash, FaMicrophone, FaVideoSlash, FaPhone, FaPaperclip, FaImage, FaMapMarkerAlt, FaCalendarAlt, FaCheck } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';
import API from '../api/axios';

export default function Chat() {
  const { matchId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [matchInfo, setMatchInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [callStatus, setCallStatus] = useState('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callType, setCallType] = useState('video'); // 'audio' or 'video'
  const [showAttach, setShowAttach] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [dateRequests, setDateRequests] = useState([]);
  const [proposedDate, setProposedDate] = useState('');
  const [proposedLocation, setProposedLocation] = useState('');
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);
  const inputRef = useRef(null);
  const prevMsgCountRef = useRef(0);
  const callTimerRef = useRef(null);
  const chatImageRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const fetchMessages = async () => {
    try {
      const { data } = await API.get(`/chat/${matchId}/messages/`);
      if (data.length > prevMsgCountRef.current) {
        const latest = data[data.length - 1];
        if (latest.sender !== user?.id) setTyping(false);
      }
      prevMsgCountRef.current = data.length;
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  const fetchMatchInfo = async () => {
    try {
      const { data } = await API.get('/matching/matches/');
      const match = data.find((m) => m.id === parseInt(matchId));
      if (match) setMatchInfo(match.other_user);
    } catch (err) {
      console.error('Failed to fetch match info:', err);
    }
  };

  useEffect(() => {
    Promise.all([fetchMessages(), fetchMatchInfo(), fetchDateRequests()]).then(() => setLoading(false));
    pollRef.current = setInterval(fetchMessages, 5000);
    return () => { clearInterval(pollRef.current); clearInterval(callTimerRef.current); };
  }, [matchId]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const text = newMessage;
    setNewMessage('');
    const temp = { id: `t-${Date.now()}`, sender: user?.id, content: text, created_at: new Date().toISOString() };
    setMessages((prev) => [...prev, temp]);
    try {
      const { data } = await API.post(`/chat/${matchId}/messages/`, { content: text });
      setMessages((prev) => prev.map((m) => (m.id === temp.id ? data : m)));
      setTyping(true);
      setTimeout(() => setTyping(false), 10000);
      setTimeout(fetchMessages, 3000);
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== temp.id));
      setNewMessage(text);
    }
    inputRef.current?.focus();
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setShowAttach(false);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) formData.append('photos', files[i]);
      const { data: uploadData } = await API.post('/auth/upload-photos/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (uploadData.urls?.length) {
        const imgUrl = uploadData.urls[0];
        const temp = { id: `t-${Date.now()}`, sender: user?.id, message_type: 'image', image_url: imgUrl, content: '', created_at: new Date().toISOString() };
        setMessages((prev) => [...prev, temp]);
        const { data } = await API.post(`/chat/${matchId}/messages/`, { message_type: 'image', image_url: imgUrl, content: '' });
        setMessages((prev) => prev.map((m) => (m.id === temp.id ? data : m)));
      }
    } catch {
      console.error('Image upload failed');
    }
  };

  const handleShareLocation = () => {
    setShowAttach(false);
    if (!navigator.geolocation) { alert('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const temp = { id: `t-${Date.now()}`, sender: user?.id, message_type: 'location', latitude, longitude, content: '', created_at: new Date().toISOString() };
        setMessages((prev) => [...prev, temp]);
        try {
          const { data } = await API.post(`/chat/${matchId}/messages/`, { message_type: 'location', latitude, longitude, content: '' });
          setMessages((prev) => prev.map((m) => (m.id === temp.id ? data : m)));
        } catch {
          setMessages((prev) => prev.filter((m) => m.id !== temp.id));
        }
      },
      () => alert('Could not get your location. Please enable location access.'),
      { enableHighAccuracy: true }
    );
  };

  const fetchDateRequests = async () => {
    try {
      const { data } = await API.get(`/matching/matches/${matchId}/dates/`);
      setDateRequests(data);
    } catch { /* ignore */ }
  };

  const handleProposeDateRequest = async () => {
    if (!proposedDate) return;
    try {
      await API.post(`/matching/matches/${matchId}/dates/`, {
        proposed_datetime: proposedDate,
        location: proposedLocation,
      });
      setShowDateModal(false);
      setProposedDate('');
      setProposedLocation('');
      fetchDateRequests();
    } catch {
      alert('Failed to send date request');
    }
  };

  const handleDateResponse = async (dateId, newStatus) => {
    try {
      await API.patch(`/matching/dates/${dateId}/update/`, { status: newStatus });
      fetchDateRequests();
    } catch {
      alert('Failed to update date request');
    }
  };

  const handleReport = async () => {
    if (!reportReason || !matchInfo) return;
    try {
      await API.post('/matching/report/', {
        reported_user_id: matchInfo.user || matchInfo.id,
        reason: reportReason, description: reportDesc,
      });
      setReportSent(true);
      setTimeout(() => { setShowReport(false); setReportSent(false); setReportReason(''); setReportDesc(''); }, 2000);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit report');
    }
  };

  const startCall = (type) => {
    setCallType(type);
    setShowVideoCall(true);
    setCallStatus('ringing');
    setTimeout(() => {
      setCallStatus('connected');
      setCallDuration(0);
      callTimerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
    }, 3000);
  };

  const endVideoCall = () => {
    setCallStatus('ended');
    clearInterval(callTimerRef.current);
    setTimeout(() => { setShowVideoCall(false); setCallStatus('idle'); setCallDuration(0); }, 1500);
  };

  const formatCallTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const otherPhoto = matchInfo?.photo_urls?.[0] || `/profiles/Arjun.jpg`;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center relative overflow-hidden transition-colors">
        <AnimatedBackground />
        <div className="w-12 h-12 border-4 border-tinder-pink border-t-transparent rounded-full animate-spin relative z-10" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col relative overflow-hidden transition-colors duration-300">
      <AnimatedBackground />
      {/* Header */}
      <div className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-xl border-b border-gray-100/50 dark:border-dark-border/50 px-3 py-2 flex items-center justify-between flex-shrink-0 transition-colors duration-300 relative z-10">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/matches')} className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark rounded-full transition">
            <FaArrowLeft className="text-tinder-pink" size={16} />
          </button>
          {matchInfo && (
            <div className="flex items-center gap-2.5">
              <img src={otherPhoto} alt={matchInfo.name} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h2 className="font-bold text-gray-900 text-sm leading-tight">{matchInfo.name}</h2>
                <p className="text-[10px] text-green-500 font-medium">Online now</p>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => startCall('audio')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-tinder-pink hover:bg-pink-50 dark:hover:bg-[#2d1a24] rounded-full transition text-xs font-semibold"
            title="Audio Call">
            <FaPhone size={14} /> Call
          </button>
          <button onClick={() => startCall('video')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-tinder-pink hover:bg-pink-50 dark:hover:bg-[#2d1a24] rounded-full transition text-xs font-semibold"
            title="Video Call">
            <FaVideo size={14} /> Video
          </button>
          <button onClick={() => setShowDateModal(true)}
            className="w-9 h-9 flex items-center justify-center text-yellow-500 hover:bg-yellow-50 dark:hover:bg-[#2d2a1a] rounded-full transition"
            title="Schedule a Date">
            <FaCalendarAlt size={16} />
          </button>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="w-9 h-9 flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-dark rounded-full transition">
              <FaEllipsisV size={14} />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-10 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-gray-100 dark:border-dark-border py-1 w-40 z-50 transition-colors">
                <button onClick={() => { setShowMenu(false); setShowReport(true); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-500 hover:bg-red-50 dark:hover:bg-[#2d1a1a] flex items-center gap-2">
                  <FaFlag size={12} /> Report
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 relative z-10">
        {/* Date Request Banners */}
        {dateRequests.length > 0 && (
          <div className="space-y-2 mb-4">
            {dateRequests.map((dr) => (
              <div key={dr.id} className={`rounded-xl p-3 border ${
                dr.status === 'accepted' ? 'bg-green-50 dark:bg-[#1a2d20] border-green-200 dark:border-green-900/30' :
                dr.status === 'declined' ? 'bg-red-50 dark:bg-[#2d1a1a] border-red-200 dark:border-red-900/30' :
                'bg-yellow-50 dark:bg-[#2d2a1a] border-yellow-200 dark:border-yellow-900/30'
              }`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FaCalendarAlt size={14} className={
                      dr.status === 'accepted' ? 'text-green-500' :
                      dr.status === 'declined' ? 'text-red-400' : 'text-yellow-500'
                    } />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        {dr.requester === user?.id ? 'You' : dr.requester_name} proposed a date
                      </p>
                      <p className="text-[11px] text-gray-500 truncate">
                        {new Date(dr.proposed_datetime).toLocaleString()} {dr.location && `· ${dr.location}`}
                      </p>
                    </div>
                  </div>
                  {dr.status === 'pending' && dr.requester !== user?.id ? (
                    <div className="flex gap-1.5 flex-shrink-0">
                      <button onClick={() => handleDateResponse(dr.id, 'accepted')}
                        className="px-3 py-1 bg-green-500 text-white text-[10px] font-bold rounded-full hover:bg-green-600 transition">
                        Accept
                      </button>
                      <button onClick={() => handleDateResponse(dr.id, 'declined')}
                        className="px-3 py-1 bg-red-400 text-white text-[10px] font-bold rounded-full hover:bg-red-500 transition">
                        Decline
                      </button>
                    </div>
                  ) : (
                    <span className={`text-[10px] font-bold uppercase ${
                      dr.status === 'accepted' ? 'text-green-500' :
                      dr.status === 'declined' ? 'text-red-400' : 'text-yellow-500'
                    }`}>{dr.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {messages.length === 0 && matchInfo && (
          <div className="text-center py-10">
            <img src={otherPhoto} alt={matchInfo.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-gray-100 dark:border-dark-border" />
            <h3 className="text-sm font-bold text-gray-900 mb-0.5">You matched with {matchInfo.name}!</h3>
            <p className="text-xs text-gray-400">Say something nice to break the ice</p>
          </div>
        )}
        <div className="space-y-1.5">
          {messages.map((msg) => {
            const isMe = msg.sender === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!isMe && <img src={otherPhoto} alt="" className="w-7 h-7 rounded-full object-cover mr-2 mt-auto flex-shrink-0" />}
                <div className="max-w-[70%]">
                  {msg.message_type === 'image' ? (
                    <div className={`rounded-[20px] overflow-hidden ${isMe ? 'rounded-br-sm' : 'rounded-bl-sm'}`}>
                      <img src={msg.image_url} alt="Shared" className="max-w-full rounded-[20px] cursor-pointer hover:opacity-90 transition" onClick={() => window.open(msg.image_url, '_blank')} />
                    </div>
                  ) : msg.message_type === 'location' ? (
                    <div className={`px-4 py-2.5 text-[14px] leading-relaxed ${
                      isMe
                        ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white rounded-[20px] rounded-br-sm'
                        : 'bg-gray-100 dark:bg-dark-card text-gray-800 rounded-[20px] rounded-bl-sm'
                    }`}>
                      <div className="flex items-center gap-2">
                        <FaMapMarkerAlt size={14} />
                        <a href={`https://www.google.com/maps?q=${msg.latitude},${msg.longitude}`} target="_blank" rel="noopener noreferrer"
                          className={`underline font-medium ${isMe ? 'text-white' : 'text-tinder-pink'}`}>
                          View Location
                        </a>
                      </div>
                    </div>
                  ) : (
                  <div className={`px-4 py-2.5 text-[14px] leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white rounded-[20px] rounded-br-sm'
                      : 'bg-gray-100 dark:bg-dark-card text-gray-800 rounded-[20px] rounded-bl-sm'
                  }`}>{msg.content}</div>
                  )}
                  <p className={`text-[10px] mt-0.5 px-1 ${isMe ? 'text-right' : ''} text-gray-300`}>
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {typing && (
          <div className="flex justify-start mt-2">
            <img src={otherPhoto} alt="" className="w-7 h-7 rounded-full object-cover mr-2 mt-auto flex-shrink-0" />
            <div className="bg-gray-100 dark:bg-dark-card rounded-[20px] rounded-bl-sm px-4 py-3 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-xl border-t border-gray-100/50 dark:border-dark-border/50 px-3 py-2 flex-shrink-0 transition-colors duration-300 relative z-10">
        <form onSubmit={sendMessage} className="flex items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setShowAttach(!showAttach)}
              className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-tinder-pink rounded-full hover:bg-gray-100 dark:hover:bg-dark transition flex-shrink-0">
              <FaPaperclip size={16} />
            </button>
            {showAttach && (
              <div className="absolute bottom-12 left-0 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-gray-100 dark:border-dark-border py-1 w-44 z-50">
                <button type="button" onClick={() => chatImageRef.current?.click()}
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark flex items-center gap-2">
                  <FaImage size={14} className="text-tinder-pink" /> Photo
                </button>
                <button type="button" onClick={handleShareLocation}
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark flex items-center gap-2">
                  <FaMapMarkerAlt size={14} className="text-green-500" /> Location
                </button>
              </div>
            )}
            <input ref={chatImageRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
          <input ref={inputRef} type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-dark rounded-full outline-none text-sm focus:ring-1 focus:ring-tinder-pink/30 transition"
            autoFocus />
          <button type="submit" disabled={!newMessage.trim()}
            className="w-10 h-10 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white rounded-full flex items-center justify-center disabled:opacity-30 hover:opacity-90 active:scale-90 transition-all flex-shrink-0">
            <FaPaperPlane size={14} />
          </button>
        </form>
      </div>

      {/* Video Call Fullscreen */}
      <AnimatePresence>
        {showVideoCall && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900 z-[200] flex flex-col">
            <div className="flex-1 relative overflow-hidden">
              {callType === 'video' ? (
                <>
                  <img src={otherPhoto} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute top-4 right-4 w-28 h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-xl z-10">
                    {isCameraOff ? (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center"><FaVideoSlash className="text-gray-500" size={20} /></div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-r from-tinder-pink to-tinder-orange flex items-center justify-center">
                          <span className="text-white text-xl font-black">{user?.profile?.name?.[0] || 'Y'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  <div className="text-center">
                    <img src={otherPhoto} alt="" className="w-28 h-28 rounded-full object-cover mx-auto border-4 border-white/20 shadow-2xl" />
                  </div>
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                {callStatus === 'ringing' && (
                  <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
                      className="w-24 h-24 rounded-full border-4 border-white/30 flex items-center justify-center mx-auto mb-4">
                      <img src={otherPhoto} alt="" className="w-20 h-20 rounded-full object-cover" />
                    </motion.div>
                    <p className="text-white text-lg font-bold">{matchInfo?.name}</p>
                    <p className="text-white/60 text-sm mt-1">Ringing...</p>
                  </motion.div>
                )}
                {callStatus === 'connected' && (
                  <div className="absolute top-6 left-0 right-0 text-center">
                    <p className="text-white/80 text-xs font-medium">{matchInfo?.name}</p>
                    <p className="text-white text-sm font-bold font-mono">{formatCallTime(callDuration)}</p>
                  </div>
                )}
                {callStatus === 'ended' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                    <p className="text-white text-lg font-bold">Call Ended</p>
                    <p className="text-white/60 text-sm">{formatCallTime(callDuration)}</p>
                  </motion.div>
                )}
              </div>
            </div>
            <div className="bg-gradient-to-t from-black/80 to-transparent absolute bottom-0 left-0 right-0 pb-10 pt-16">
              <div className="flex items-center justify-center gap-6">
                <button onClick={() => setIsMuted(!isMuted)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition ${isMuted ? 'bg-white text-gray-900' : 'bg-white/20 text-white backdrop-blur-sm'}`}>
                  {isMuted ? <FaMicrophoneSlash size={20} /> : <FaMicrophone size={20} />}
                </button>
                <button onClick={endVideoCall}
                  className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition shadow-lg">
                  <FaPhoneSlash size={22} />
                </button>
                {callType === 'video' && (
                  <button onClick={() => setIsCameraOff(!isCameraOff)}
                    className={`w-14 h-14 rounded-full flex items-center justify-center transition ${isCameraOff ? 'bg-white text-gray-900' : 'bg-white/20 text-white backdrop-blur-sm'}`}>
                    {isCameraOff ? <FaVideoSlash size={18} /> : <FaVideo size={18} />}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Date scheduling modal */}
      {showDateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4" onClick={() => setShowDateModal(false)}>
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 max-w-sm w-full shadow-xl transition-colors" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaCalendarAlt className="text-yellow-500" /> Schedule a Date
              </h3>
              <button onClick={() => setShowDateModal(false)} className="text-gray-400 hover:text-gray-600"><FaTimes size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">When</label>
                <input type="datetime-local" value={proposedDate} onChange={(e) => setProposedDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark focus:border-tinder-pink outline-none transition text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Where (optional)</label>
                <input type="text" value={proposedLocation} onChange={(e) => setProposedLocation(e.target.value)}
                  placeholder="e.g. Coffee Bean, MG Road"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark focus:border-tinder-pink outline-none transition text-sm" />
              </div>
              <button onClick={handleProposeDateRequest} disabled={!proposedDate}
                className="w-full py-3 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full text-sm disabled:opacity-40 hover:opacity-90 transition mt-2">
                Send Date Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report modal */}
      {showReport && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4" onClick={() => setShowReport(false)}>
          <div className="bg-white dark:bg-dark-card rounded-2xl p-6 max-w-sm w-full shadow-xl transition-colors" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Report {matchInfo?.name}</h3>
              <button onClick={() => setShowReport(false)} className="text-gray-400 hover:text-gray-600"><FaTimes size={18} /></button>
            </div>
            {reportSent ? (
              <div className="text-center py-6">
                <div className="w-14 h-14 bg-green-100 dark:bg-[#1a2d20] rounded-full flex items-center justify-center mx-auto mb-3">
                  <FaShieldAlt className="text-green-500 text-xl" />
                </div>
                <p className="text-gray-700 font-semibold">Report submitted</p>
                <p className="text-sm text-gray-400 mt-1">We'll review this shortly</p>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {[{ value: 'fake', label: 'Fake Profile' }, { value: 'inappropriate', label: 'Inappropriate Content' },
                    { value: 'harassment', label: 'Harassment' }, { value: 'spam', label: 'Spam' }, { value: 'other', label: 'Other' }
                  ].map((r) => (
                    <button key={r.value} onClick={() => setReportReason(r.value)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                        reportReason === r.value ? 'bg-red-50 dark:bg-[#2d1a1a] text-red-600 border-2 border-red-200 dark:border-red-900/30' : 'bg-gray-50 dark:bg-dark text-gray-600 border-2 border-transparent hover:bg-gray-100 dark:hover:bg-dark-card'
                      }`}>{r.label}</button>
                  ))}
                </div>
                <textarea value={reportDesc} onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Additional details (optional)"
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-dark rounded-xl text-sm outline-none resize-none h-20 border border-gray-200 dark:border-dark-border focus:border-tinder-pink transition mb-4" />
                <button onClick={handleReport} disabled={!reportReason}
                  className="w-full py-3 bg-red-500 text-white font-bold rounded-full text-sm disabled:opacity-40 hover:bg-red-600 transition">
                  Submit Report
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
