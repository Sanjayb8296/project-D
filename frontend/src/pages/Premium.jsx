import { Link } from 'react-router-dom';
import { FaArrowLeft, FaCrown, FaCheck, FaInfinity, FaStar, FaEyeSlash, FaUndo, FaVideo } from 'react-icons/fa';
import AnimatedBackground from '../components/AnimatedBackground';

const plans = [
  {
    name: 'Basic', price: 'Free', priceLabel: 'Free', period: '', color: 'bg-gray-100', planKey: 'free',
    features: [
      { text: 'Limited swipes per day', ok: true },
      { text: '3 Super Likes per day', ok: true },
      { text: 'Basic matching', ok: true },
      { text: 'Video Calls', ok: false },
      { text: 'Incognito Mode', ok: false },
      { text: 'Unlimited Rewinds', ok: false },
      { text: 'See who liked you', ok: false },
    ],
  },
  {
    name: 'FlameMatch Gold', price: '₹999', priceLabel: '₹999', period: '/mo', color: 'bg-gradient-to-r from-tinder-gold to-yellow-500', popular: true, planKey: 'gold',
    features: [
      { text: 'Unlimited swipes', ok: true },
      { text: '5 Super Likes per day', ok: true },
      { text: 'AI matching', ok: true },
      { text: 'Unlimited Video Calls', ok: true },
      { text: 'Incognito Mode', ok: true },
      { text: 'Unlimited Rewinds', ok: true },
      { text: 'See who liked you', ok: false },
    ],
  },
  {
    name: 'FlameMatch Platinum', price: '₹1499', priceLabel: '₹1499', period: '/mo', color: 'bg-gradient-to-r from-tinder-pink to-tinder-orange', planKey: 'platinum',
    features: [
      { text: 'Unlimited swipes', ok: true },
      { text: 'Unlimited Super Likes', ok: true },
      { text: 'AI matching', ok: true },
      { text: 'Unlimited Video Calls', ok: true },
      { text: 'Incognito Mode', ok: true },
      { text: 'Unlimited Rewinds', ok: true },
      { text: 'See who liked you', ok: true },
    ],
  },
];

export default function Premium() {
  return (
    <div className="min-h-screen pt-14 pb-20 md:pb-8 px-4 transition-colors duration-300 relative overflow-hidden">
      <AnimatedBackground />
      <div className="max-w-3xl mx-auto pt-4 relative z-10">
        <Link to="/profile" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-600 mb-4 text-xs font-medium">
          <FaArrowLeft size={11} /> Back
        </Link>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-tinder-gold to-yellow-500 rounded-2xl mb-3">
            <FaCrown className="text-white text-2xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Get FlameMatch Gold</h1>
          <p className="text-gray-400 text-sm">Unlock premium features</p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-5 gap-2 mb-6">
          {[
            { icon: FaInfinity, label: 'Unlimited', color: 'text-tinder-pink' },
            { icon: FaStar, label: 'Super Likes', color: 'text-blue-500' },
            { icon: FaVideo, label: 'Video Call', color: 'text-green-500' },
            { icon: FaEyeSlash, label: 'Incognito', color: 'text-purple-500' },
            { icon: FaUndo, label: 'Rewind', color: 'text-yellow-500' },
          ].map(({ icon: Icon, label, color }) => (
            <div key={label} className="bg-white dark:bg-dark-card rounded-xl p-3 text-center transition-colors duration-300">
              <Icon className={`text-xl mx-auto mb-1 ${color}`} />
              <p className="text-[10px] font-semibold text-gray-600">{label}</p>
            </div>
          ))}
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-3">
          {plans.map((plan) => (
            <div key={plan.name} className={`bg-white dark:bg-dark-card rounded-xl p-5 relative transition-colors duration-300 ${plan.popular ? 'ring-2 ring-tinder-gold' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-tinder-gold to-yellow-500 text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase">
                  Most Popular
                </div>
              )}
              <h3 className="text-base font-bold text-gray-900 mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-0.5 mb-4">
                <span className="text-2xl font-black text-gray-900">{plan.priceLabel}</span>
                <span className="text-xs text-gray-400">{plan.period}</span>
              </div>
              <div className="space-y-2.5 mb-5">
                {plan.features.map((f) => (
                  <div key={f.text} className="flex items-center gap-2">
                    <FaCheck className={`flex-shrink-0 ${f.ok ? 'text-tinder-green' : 'text-gray-200 dark:text-gray-600'}`} size={10} />
                    <span className={`text-xs ${f.ok ? 'text-gray-600' : 'text-gray-300 dark:text-gray-600 line-through'}`}>{f.text}</span>
                  </div>
                ))}
              </div>
              {plan.planKey === 'free' ? (
                <button className="w-full py-2.5 rounded-full font-bold text-xs uppercase tracking-wider bg-gray-100 dark:bg-dark text-gray-400 cursor-default">
                  Current Plan
                </button>
              ) : (
                <Link to={`/payment?plan=${plan.planKey}`}
                  className={`block w-full py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-center transition ${
                    plan.popular
                      ? 'bg-gradient-to-r from-tinder-gold to-yellow-500 text-white hover:opacity-90'
                      : 'bg-gradient-to-r from-tinder-pink to-tinder-orange text-white hover:opacity-90'
                  }`}>
                  Subscribe Now
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
