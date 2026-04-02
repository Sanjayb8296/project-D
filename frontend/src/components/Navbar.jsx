import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaFire, FaHeart, FaComments, FaUser, FaMoon, FaSun, FaCrown } from 'react-icons/fa';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const location = useLocation();

  if (!user) return null;
  if (location.pathname.startsWith('/chat/')) return null;
  if (location.pathname === '/welcome') return null;
  if (location.pathname === '/login') return null;
  if (location.pathname === '/register') return null;

  const navItems = [
    { path: '/', icon: FaFire, label: 'Discover' },
    { path: '/liked', icon: FaHeart, label: 'Likes' },
    { path: '/matches', icon: FaComments, label: 'Chat' },
    { path: '/premium', icon: FaCrown, label: 'Premium' },
    { path: '/profile', icon: FaUser, label: 'Profile' },
  ];

  return (
    <>
      {/* Desktop top navbar */}
      <nav className="hidden md:block fixed top-0 left-0 right-0 bg-white dark:bg-dark-card z-50 shadow-sm transition-colors duration-300">
        <div className="max-w-5xl mx-auto flex items-center justify-between h-14 px-6">
          <Link to="/" className="flex items-center gap-2">
            <img src="/images/tinder-flame.svg" alt="" className="w-8 h-8" />
            <span className="text-xl font-extrabold tinder-gradient-text">FlameMatch</span>
          </Link>

          <div className="flex items-center gap-8">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              const isPremium = path === '/premium';
              return (
                <Link key={path} to={path}
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                    isPremium ? 'text-yellow-500 hover:text-yellow-600' :
                    isActive ? 'text-tinder-pink' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                  title={label}>
                  <Icon size={22} />
                  {isActive && (
                    <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-tinder-pink rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {/* Dark mode toggle */}
            <button onClick={toggleTheme}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
              style={{
                background: dark
                  ? 'linear-gradient(135deg, #1a1d23, #2a2d35)'
                  : 'linear-gradient(135deg, #fef3c7, #fde68a)',
              }}
              title={dark ? 'Light mode' : 'Dark mode'}>
              {dark ? <FaSun size={14} className="text-yellow-400" /> : <FaMoon size={14} className="text-amber-600" />}
            </button>

            <button onClick={logout}
              className="text-xs font-semibold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition uppercase tracking-wider">
              Log out
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile bottom navbar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-card border-t border-gray-100 dark:border-dark-border z-50 transition-colors duration-300">
        <div className="flex items-center justify-around h-14 px-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link key={path} to={path}
                className={`flex flex-col items-center justify-center py-1 px-3 transition ${
                  isActive ? 'text-tinder-pink' : 'text-gray-400'
                }`}>
                <Icon size={22} />
                <span className="text-[9px] font-semibold mt-0.5 uppercase tracking-wider">{label}</span>
              </Link>
            );
          })}
          {/* Mobile dark mode toggle */}
          <button onClick={toggleTheme}
            className="flex flex-col items-center justify-center py-1 px-3 text-gray-400 transition">
            {dark ? <FaSun size={22} className="text-yellow-400" /> : <FaMoon size={22} />}
            <span className="text-[9px] font-semibold mt-0.5 uppercase tracking-wider">
              {dark ? 'Light' : 'Dark'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
