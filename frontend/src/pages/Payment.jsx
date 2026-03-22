import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaCreditCard, FaMobileAlt, FaCheckCircle, FaLock, FaArrowLeft, FaCrown } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';

const PLANS = {
  gold: { name: 'Tinder Gold', price: '₹999', period: '/month', color: 'from-yellow-400 to-yellow-600' },
  platinum: { name: 'Tinder Platinum', price: '₹1499', period: '/month', color: 'from-gray-700 to-gray-900' },
};

export default function Payment() {
  const navigate = useNavigate();
  const [plan] = useState(new URLSearchParams(window.location.search).get('plan') || 'gold');
  const [method, setMethod] = useState(null);
  const [screen, setScreen] = useState('method');

  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const selectedPlan = PLANS[plan] || PLANS.gold;

  const formatCard = (val) => {
    const nums = val.replace(/\D/g, '').slice(0, 16);
    return nums.replace(/(\d{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const nums = val.replace(/\D/g, '').slice(0, 4);
    if (nums.length > 2) return nums.slice(0, 2) + '/' + nums.slice(2);
    return nums;
  };

  const handleProceed = () => {
    if (method === 'upi' && !upiId.includes('@')) return;
    if (method === 'card' && (cardNumber.replace(/\s/g, '').length < 16 || cardCvv.length < 3)) return;
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setScreen('otp');
  };

  const handleVerifyOtp = () => {
    if (otp === generatedOtp) {
      setScreen('success');
    } else {
      setOtpError('Invalid OTP. Try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 transition-colors duration-300 relative overflow-hidden">
      <AnimatedBackground />
      <div className="w-full max-w-md relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white dark:bg-dark-card shadow-sm flex items-center justify-center hover:bg-gray-50 dark:hover:bg-dark transition-colors">
            <FaArrowLeft size={14} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Payment</h1>
            <p className="text-xs text-gray-400">{selectedPlan.name} - {selectedPlan.price}{selectedPlan.period}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {screen === 'method' && (
            <motion.div key="method" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className={`bg-gradient-to-r ${selectedPlan.color} rounded-2xl p-5 text-white mb-6 shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <FaCrown size={16} />
                  <span className="font-bold text-sm">{selectedPlan.name}</span>
                </div>
                <p className="text-3xl font-black">{selectedPlan.price}<span className="text-sm font-normal opacity-80">{selectedPlan.period}</span></p>
              </div>

              <p className="text-sm font-bold text-gray-700 mb-3">Choose payment method</p>
              <div className="space-y-3">
                <button onClick={() => { setMethod('upi'); setScreen('details'); }}
                  className="w-full bg-white dark:bg-dark-card rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition border border-gray-100 dark:border-dark-border">
                  <div className="w-12 h-12 bg-green-50 dark:bg-[#1a2d20] rounded-xl flex items-center justify-center">
                    <FaMobileAlt className="text-green-600" size={20} />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-gray-900 text-sm">UPI</p>
                    <p className="text-xs text-gray-400">Pay using UPI ID or QR code</p>
                  </div>
                  <div className="flex gap-1">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/80px-UPI-Logo-vector.svg.png" alt="UPI" className="h-5" onError={(e) => e.target.style.display='none'} />
                  </div>
                </button>

                <button onClick={() => { setMethod('card'); setScreen('details'); }}
                  className="w-full bg-white dark:bg-dark-card rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition border border-gray-100 dark:border-dark-border">
                  <div className="w-12 h-12 bg-blue-50 dark:bg-[#1a1f2d] rounded-xl flex items-center justify-center">
                    <FaCreditCard className="text-blue-600" size={20} />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-bold text-gray-900 text-sm">Credit / Debit Card</p>
                    <p className="text-xs text-gray-400">Visa, Mastercard, RuPay</p>
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 mt-6 text-gray-300 text-[10px]">
                <FaLock size={8} /> Secured by Razorpay
              </div>
            </motion.div>
          )}

          {screen === 'details' && (
            <motion.div key="details" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="bg-white dark:bg-dark-card rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-dark-border transition-colors">
                <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100 dark:border-dark-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                      <span className="text-white text-xs font-black">R</span>
                    </div>
                    <span className="text-xs font-bold text-gray-500">Razorpay</span>
                  </div>
                  <p className="font-bold text-gray-900">{selectedPlan.price}</p>
                </div>

                {method === 'upi' && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-gray-800 flex items-center gap-2">
                      <FaMobileAlt className="text-green-600" /> UPI Payment
                    </h3>
                    <div className="bg-gray-50 dark:bg-dark rounded-xl p-6 flex flex-col items-center">
                      <div className="w-40 h-40 bg-white dark:bg-dark-card rounded-lg border-2 border-gray-200 dark:border-dark-border flex items-center justify-center mb-3 p-2">
                        <div className="w-full h-full" style={{
                          backgroundImage: `repeating-conic-gradient(#333 0% 25%, #fff 0% 50%)`,
                          backgroundSize: '8px 8px',
                          borderRadius: '4px',
                          opacity: 0.7,
                        }} />
                      </div>
                      <p className="text-[10px] text-gray-400">Scan QR code with any UPI app</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-gray-200 dark:bg-dark-border" />
                      <span className="text-xs text-gray-400">or enter UPI ID</span>
                      <div className="flex-1 h-px bg-gray-200 dark:bg-dark-border" />
                    </div>
                    <input type="text" value={upiId} onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-blue-500 outline-none transition text-sm"
                      placeholder="username@paytm / username@upi" />
                  </div>
                )}

                {method === 'card' && (
                  <div className="space-y-3">
                    <h3 className="font-bold text-sm text-gray-800 flex items-center gap-2">
                      <FaCreditCard className="text-blue-600" /> Card Details
                    </h3>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase">Card Number</label>
                      <input type="text" value={cardNumber} onChange={(e) => setCardNumber(formatCard(e.target.value))}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-blue-500 outline-none transition text-sm font-mono tracking-wider"
                        placeholder="1234 5678 9012 3456" maxLength={19} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase">Cardholder Name</label>
                      <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-blue-500 outline-none transition text-sm"
                        placeholder="Name on card" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase">Expiry</label>
                        <input type="text" value={cardExpiry} onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-blue-500 outline-none transition text-sm font-mono"
                          placeholder="MM/YY" maxLength={5} />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 mb-1 uppercase">CVV</label>
                        <input type="password" value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:border-blue-500 outline-none transition text-sm font-mono"
                          placeholder="•••" maxLength={4} />
                      </div>
                    </div>
                  </div>
                )}

                <button onClick={handleProceed}
                  className="w-full mt-5 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm flex items-center justify-center gap-2">
                  <FaLock size={10} /> Pay {selectedPlan.price}
                </button>
              </div>

              <button onClick={() => setScreen('method')} className="w-full mt-3 py-2 text-gray-400 text-xs font-medium hover:text-gray-600 transition">
                ← Change payment method
              </button>
            </motion.div>
          )}

          {screen === 'otp' && (
            <motion.div key="otp" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-border text-center transition-colors">
                <div className="w-16 h-16 bg-blue-50 dark:bg-[#1a1f2d] rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaMobileAlt className="text-blue-600" size={24} />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1">OTP Verification</h3>
                <p className="text-xs text-gray-400 mb-2">Enter the OTP sent to your {method === 'upi' ? 'UPI app' : 'phone'}</p>

                <div className="bg-green-50 dark:bg-[#1a2d20] text-green-700 dark:text-green-400 rounded-lg px-3 py-2 text-xs font-mono mb-5">
                  Demo OTP: <span className="font-bold text-base">{generatedOtp}</span>
                </div>

                <div className="flex justify-center gap-2 mb-4">
                  {[...Array(6)].map((_, i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      value={otp[i] || ''}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        const newOtp = otp.split('');
                        newOtp[i] = val;
                        setOtp(newOtp.join(''));
                        setOtpError('');
                        if (val && e.target.nextElementSibling) e.target.nextElementSibling.focus();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && e.target.previousElementSibling) {
                          e.target.previousElementSibling.focus();
                        }
                      }}
                      className="w-11 h-13 text-center text-xl font-bold rounded-xl border-2 border-gray-200 dark:border-dark-border focus:border-blue-500 outline-none transition bg-gray-50 dark:bg-dark"
                      autoFocus={i === 0}
                    />
                  ))}
                </div>

                {otpError && <p className="text-red-500 text-xs font-medium mb-3">{otpError}</p>}

                <button onClick={handleVerifyOtp} disabled={otp.length < 6}
                  className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm disabled:opacity-40">
                  Verify & Pay
                </button>

                <button onClick={() => {
                  const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
                  setGeneratedOtp(newOtp);
                  setOtp('');
                }} className="mt-3 text-blue-600 text-xs font-semibold hover:underline">
                  Resend OTP
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <div className="bg-white dark:bg-dark-card rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-dark-border text-center transition-colors">
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 10, delay: 0.2 }}
                  className="w-20 h-20 bg-green-100 dark:bg-[#1a2d20] rounded-full flex items-center justify-center mx-auto mb-5"
                >
                  <FaCheckCircle className="text-green-500" size={40} />
                </motion.div>

                <h2 className="text-2xl font-black text-gray-900 mb-2">Payment Successful!</h2>
                <p className="text-sm text-gray-400 mb-6">
                  Welcome to {selectedPlan.name}! Enjoy unlimited features.
                </p>

                <div className="bg-gray-50 dark:bg-dark rounded-xl p-4 mb-6 text-left space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Plan</span>
                    <span className="font-bold text-gray-700">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Amount</span>
                    <span className="font-bold text-gray-700">{selectedPlan.price}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Payment</span>
                    <span className="font-bold text-gray-700">{method === 'upi' ? 'UPI' : 'Card'}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Transaction ID</span>
                    <span className="font-bold text-gray-700 font-mono">TXN{Date.now().toString().slice(-8)}</span>
                  </div>
                </div>

                <button onClick={() => navigate('/')}
                  className="w-full py-3.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full hover:opacity-90 transition text-sm">
                  Start Exploring
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
