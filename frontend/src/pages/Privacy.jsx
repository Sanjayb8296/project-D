import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

export default function Privacy() {
  return (
    <div className="min-h-screen bg-white pt-14 pb-10 px-4">
      <div className="max-w-2xl mx-auto pt-4">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-600 mb-6 text-xs font-medium">
          <FaArrowLeft size={11} /> Back
        </Link>

        <div className="mb-6">
          <img src="/images/tinder-flame.svg" alt="" className="w-10 h-10 mb-3" />
          <h1 className="text-2xl font-bold text-gray-900 mb-0.5">Privacy Policy</h1>
          <p className="text-xs text-gray-400">Last updated: March 2026</p>
        </div>

        <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">1. Information We Collect</h2>
            <p>We collect information you provide when creating your account, including your name, email, date of birth, gender, photos, bio, interests, and location. We also collect usage data such as swipe history and chat messages to improve your matching experience.</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">2. How We Use Your Data</h2>
            <p>Your data is used to provide personalized match recommendations, facilitate conversations between matches, and improve our AI-powered matching algorithms. We never sell your personal data to third parties.</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">3. Data Protection</h2>
            <p>We implement industry-standard encryption and security measures to protect your data. All communications are encrypted in transit. We comply with GDPR and DPDP Act regulations.</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">4. Your Rights</h2>
            <p>You have the right to access, modify, or delete your personal data at any time through your profile settings. You can enable Incognito Mode to browse without being visible to others. You can also request a complete data export or account deletion.</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">5. Safety & Reporting</h2>
            <p>We take user safety seriously. You can report any profile for fake content, harassment, or inappropriate behavior. Our moderation team reviews all reports within 24 hours.</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-900 mb-2">6. Contact</h2>
            <p>For privacy concerns, contact us at privacy@flamematch.app</p>
          </section>
        </div>
      </div>
    </div>
  );
}
