import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Lock, Mail } from 'lucide-react';
import { extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const profile = await login({ email: email.trim(), password });
      showToast({
        title: 'Signed in',
        message: `Welcome back, ${profile.firstName || profile.email}!`,
      });
      navigate('/account');
    } catch (err) {
      const { message } = extractApiError(err, 'Invalid email or password.');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="dt-container py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-6">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Sign in</span>
      </nav>

      <div className="max-w-md mx-auto rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-[24px] font-extrabold text-gray-900 mb-1">
          Sign in to DukaTech
        </h1>
        <p className="text-[13px] text-gray-500 mb-6">
          Access your orders, saved wishlist, and shipping address book.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-[#AC2629] text-[12.5px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-full bg-[#1B4289] hover:bg-[#14336b] disabled:opacity-60 text-white font-semibold text-[13.5px] transition-colors cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-center text-[13px] text-gray-600">
            New to DukaTech?{' '}
            <Link to="/register" className="font-semibold text-[#1B4289] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
