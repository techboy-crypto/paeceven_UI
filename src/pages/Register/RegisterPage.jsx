import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      showToast({
        title: 'Account created',
        message: `Welcome to DukaTech, ${form.firstName.trim()}!`,
      });
      navigate('/account');
    } catch (err) {
      const { message } = extractApiError(err, 'Could not create account.');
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
        <span className="text-gray-800 font-medium">Create account</span>
      </nav>

      <div className="max-w-lg mx-auto rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-[24px] font-extrabold text-gray-900 mb-1">
          Create your account
        </h1>
        <p className="text-[13px] text-gray-500 mb-6">
          Track orders, manage saved addresses, and sync your wishlist across devices.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-[#AC2629] text-[12.5px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="First name"
                className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Last name"
                className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+254 700 123 456"
              className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 8 characters"
                className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] disabled:opacity-60 text-white font-semibold text-[13.5px] transition-colors cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-[13px] text-gray-600 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#1B4289] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
