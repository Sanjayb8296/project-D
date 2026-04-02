import { Link } from 'react-router-dom';

// Phone cards organized in columns — will be tilted as a group
const COLUMNS = [
  [
    { name: 'Aisha', age: 22, img: '/profiles/Aisha.jpg' },
    { name: 'Arjun', age: 25, img: '/profiles/Arjun.jpg' },
    { name: 'Priya', age: 23, img: '/profiles/Priya.jpg' },
    { name: 'Dhruv', age: 25, img: '/profiles/Dhruv.jpg' },
  ],
  [
    { name: 'Kavya', age: 24, img: '/profiles/Kavya.jpg' },
    { name: 'Avinash', age: 26, img: '/profiles/Avinash.jpg' },
    { name: 'Deepa', age: 24, img: '/profiles/Deepa.jpg' },
    { name: 'Rudra', age: 24, img: '/profiles/Rudra.jpg' },
  ],
  [
    { name: 'Anusha', age: 25, img: '/profiles/Anusha.jpg' },
    { name: 'Vijay', age: 25, img: '/profiles/Vijay.jpg' },
    { name: 'Bhoomika', age: 22, img: '/profiles/Bhoomika.jpg' },
    { name: 'Krishna', age: 25, img: '/profiles/Krishna.jpg' },
  ],
  [
    { name: 'Shahul', age: 25, img: '/profiles/Shahul.jpg' },
    { name: 'Anushree', age: 22, img: '/profiles/Anushree.jpg' },
    { name: 'Sheetal', age: 25, img: '/profiles/Sheetal.jpg', special: true },
    { name: 'Sandeep', age: 26, img: '/profiles/Sandeep.jpg' },
  ],
  [
    { name: 'Keerthi', age: 23, img: '/profiles/Keerthi.jpg' },
    { name: 'Nandan', age: 26, img: '/profiles/Nandan.jpg' },
    { name: 'Shashank', age: 26, img: '/profiles/Shashank.jpg', special: true },
    { name: 'Shreaya', age: 22, img: '/profiles/Shreaya.jpg' },
  ],
  [
    { name: 'Hitesh', age: 27, img: '/profiles/Hitesh.jpg' },
    { name: 'Chitra', age: 25, img: '/profiles/Chitra.jpg' },
    { name: 'Pavan', age: 24, img: '/profiles/Pavan.jpg' },
    { name: 'Shilpa', age: 24, img: '/profiles/Shilpa.jpg' },
  ],
  [
    { name: 'Gouthami', age: 22, img: '/profiles/Gouthami.jpg' },
    { name: 'Sujay', age: 24, img: '/profiles/Sujay.jpg' },
    { name: 'Vedika', age: 24, img: '/profiles/Vedika.jpg' },
    { name: 'Rajath', age: 25, img: '/profiles/Rajath.jpg' },
  ],
  [
    { name: 'Vishwas', age: 26, img: '/profiles/Vishwas.jpg' },
    { name: 'Rohini', age: 25, img: '/profiles/Rohini.jpg' },
    { name: 'Aslam', age: 24, img: '/profiles/Aslam.jpg' },
    { name: 'Hanitha', age: 25, img: '/profiles/Hanitha.jpg' },
  ],
  [
    { name: 'Pooja', age: 24, img: '/profiles/Pooja.jpg' },
    { name: 'Zahid', age: 25, img: '/profiles/Zahid.jpg' },
    { name: 'Darshini', age: 22, img: '/profiles/Darshini.jpg' },
    { name: 'Supreeth', age: 27, img: '/profiles/Supreeth.jpg' },
  ],
];

export default function Welcome() {
  return (
    <div className="min-h-screen bg-[#111111] flex flex-col relative overflow-hidden">
      {/* ===== DIAGONAL PHONE COLUMNS BACKGROUND ===== */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <div
          className="flex gap-3"
          style={{
            transform: 'rotate(-15deg) scale(1.4)',
            transformOrigin: 'center center',
          }}
        >
          {COLUMNS.map((col, ci) => (
            <div
              key={ci}
              className="flex flex-col gap-3"
              style={{ marginTop: ci % 2 === 0 ? '0px' : '-80px' }}
            >
              {col.map((card, i) => (
                <div key={i} className="flex-shrink-0" style={{ width: '160px' }}>
                  <div className="relative rounded-[20px] overflow-hidden bg-gray-900 shadow-xl"
                    style={{ aspectRatio: '9/16' }}>
                    {/* Phone notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-5 bg-black rounded-b-2xl z-10" />
                    {/* Photo */}
                    <img
                      src={card.img}
                      alt={card.name}
                      className="w-full h-full object-cover"
                      loading={ci > 4 ? 'lazy' : 'eager'}
                    />
                    {/* Bottom gradient + name */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-10">
                      <p className="text-white text-xs font-bold">
                        {card.name} <span className="font-light opacity-80">{card.age}</span>
                      </p>
                    </div>
                    {/* Photo indicator bars */}
                    <div className="absolute top-6 left-2.5 right-2.5 flex gap-[2px]">
                      <div className="h-[2px] flex-1 bg-white/60 rounded-full" />
                      <div className="h-[2px] flex-1 bg-white/20 rounded-full" />
                    </div>
                    {/* Like/heart buttons at bottom */}
                    <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-tinder-pink/70 backdrop-blur-sm flex items-center justify-center">
                        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                        </svg>
                      </div>
                    </div>
                    {/* Verified badge for Disha & Sanjay */}
                    {card.special && (
                      <div className="absolute top-7 right-2.5">
                        <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ===== DARK OVERLAY ===== */}
      <div className="absolute inset-0 z-10" style={{
        background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.15) 100%)',
      }} />
      <div className="absolute inset-x-0 top-0 h-20 z-10 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 z-10 bg-gradient-to-t from-black/70 to-transparent" />

      {/* ===== CONTENT ===== */}
      <div className="relative z-20 flex flex-col min-h-screen">
        {/* Top nav */}
        <nav className="flex items-center justify-between px-6 md:px-10 py-4">
          <div className="flex items-center gap-2">
            <img src="/images/tinder-flame.svg" alt="" className="w-7 h-7" />
            <span className="text-white text-xl font-bold tracking-tight">FlameMatch</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-white text-sm font-semibold hover:opacity-80 transition px-4 py-2">
              Log in
            </Link>
            <Link to="/register"
              className="bg-gradient-to-r from-tinder-pink to-tinder-orange text-white text-sm font-bold px-6 py-2.5 rounded-full hover:opacity-90 transition">
              Create account
            </Link>
          </div>
        </nav>

        {/* Hero text */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <h1 className="text-white text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6"
              style={{ textShadow: '0 4px 30px rgba(0,0,0,0.5)' }}>
              Start something epic.
            </h1>

            <div className="flex justify-center mb-8">
              <img src="/images/tinder-flame.svg" alt="Tinder"
                className="w-10 h-10 md:w-12 md:h-12"
                style={{ filter: 'drop-shadow(0 4px 20px rgba(253,38,122,0.4))' }} />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
              <Link to="/register"
                className="w-full sm:w-auto px-10 py-3.5 bg-gradient-to-r from-tinder-pink to-tinder-orange text-white font-bold rounded-full text-sm hover:opacity-90 transition text-center shadow-lg shadow-tinder-pink/25">
                Create account
              </Link>
              <Link to="/login"
                className="w-full sm:w-auto px-10 py-3.5 border-2 border-white/40 text-white font-bold rounded-full text-sm hover:bg-white/10 transition text-center backdrop-blur-sm">
                Log in
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/10 backdrop-blur-md bg-black/40">
          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-6">
              {[
                { label: 'Legal', to: '/privacy' },
                { label: 'Privacy', to: '/privacy' },
                { label: 'Consumer Health Data Privacy Policy', to: '/privacy' },
                { label: 'Terms', to: '/privacy' },
                { label: 'Cookie Policy', to: '/privacy' },
                { label: 'Intellectual Property', to: '/privacy' },
                { label: 'Accessibility Statement', to: '/privacy' },
              ].map((link) => (
                <Link key={link.label} to={link.to} className="text-gray-400 hover:text-gray-200 text-xs transition">
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="text-center space-y-2">
              <p className="text-gray-500 text-xs">
                Founded by <span className="text-gray-300 font-semibold">Disha</span>
              </p>
              <div className="flex items-center justify-center gap-2">
                <img src="/images/tinder-flame.svg" alt="" className="w-4 h-4 opacity-40" />
                <p className="text-gray-500 text-[11px]">
                  &copy; {new Date().getFullYear()} FlameMatch. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
