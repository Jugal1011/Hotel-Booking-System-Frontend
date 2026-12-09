import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../api/client';
import { useToast } from '../context/ToastContext';

export const SignupPage: React.FC = () => {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      showToast('Account created! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2">
      {/* Visual Panel */}
      <div className="relative hidden lg:flex flex-col justify-between bg-[#141619] p-12 text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141619] via-[#141619]/40 to-transparent" />
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C2593F] text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-semibold">StayFinder</span>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="font-display text-3xl font-semibold leading-snug">
            Create your StayFinder passport in seconds.
          </p>
          <p className="mt-3 text-sm text-stone-300">
            Save travel companions, hold rooms instantly, and manage your reservations
            with seamless Stripe refunds when plans change.
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-6 animate-fade-slide">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
              Get Started
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#141619]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[#5A606D]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#C2593F] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Full Name
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 focus-within:border-[#C2593F]">
                <User className="h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={100}
                  placeholder="Aarav Sharma"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Email Address
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 focus-within:border-[#C2593F]">
                <Mail className="h-4 w-4 text-stone-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A606D] mb-1">
                Password (min. 8 characters)
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 focus-within:border-[#C2593F]">
                <Lock className="h-4 w-4 text-stone-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="text-stone-400 hover:text-[#141619]"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#C2593F] py-3 text-sm font-semibold text-white hover:bg-[#A8462E] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
