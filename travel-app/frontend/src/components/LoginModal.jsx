import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, User, ArrowRight, Phone, Calendar } from 'lucide-react';
import axios from 'axios';

export default function LoginModal({ isOpen, onClose, onLoginSuccess, required = false }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    dob: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form;
      const res = await axios.post(`http://localhost:8000${endpoint}`, payload);
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onLoginSuccess(res.data.user);
      if (!required) onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#0ea5e933,transparent_34%),linear-gradient(135deg,#020617,#082f49_55%,#020617)]" />

      <motion.form
        onSubmit={submit}
        initial={{ scale: 0.96, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-white p-8 shadow-2xl dark:bg-slate-900"
      >
        {!required && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
          >
            x
          </button>
        )}

        <div className="space-y-7">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500 text-2xl font-black text-white shadow-xl shadow-primary-500/30">
              A
            </div>
            <h1 className="text-3xl font-black text-slate-950 dark:text-white">
              {mode === 'login' ? 'Login to Atlas' : 'Create Account'}
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-500">
              {mode === 'login' ? 'Use your registered email and password.' : 'Register once, then login by password next time.'}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 px-5 py-4 text-center text-sm font-bold text-red-600 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {mode === 'register' && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  placeholder="Full name"
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  className="w-full rounded-2xl bg-slate-50 py-4 pl-12 pr-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                className="w-full rounded-2xl bg-slate-50 py-4 pl-12 pr-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="password"
                minLength={6}
                placeholder="Password"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                className="w-full rounded-2xl bg-slate-50 py-4 pl-12 pr-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    placeholder="Phone optional"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    className="w-full rounded-2xl bg-slate-50 py-4 pl-12 pr-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(event) => updateField('dob', event.target.value)}
                    className="w-full rounded-2xl bg-slate-50 py-4 pl-12 pr-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary-500 py-4 font-black text-white shadow-xl shadow-primary-500/20 transition-all hover:bg-primary-600 disabled:opacity-60"
          >
            <span>{loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}</span>
            {!loading && <ArrowRight className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={switchMode}
            className="w-full text-center text-sm font-black text-slate-500 transition-colors hover:text-primary-500"
          >
            {mode === 'login' ? 'New user? Register first' : 'Already registered? Login'}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
