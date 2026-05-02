import { useState } from 'react';
import { X, CalendarDays, MapPin, Users, Wallet } from 'lucide-react';

const budgetOptions = [
  { label: 'Budget', value: 'Budget', helper: 'Simple stays and shared/local transport' },
  { label: 'Mid-range', value: 'Mid-range', helper: 'Comfort stays and balanced activities' },
  { label: 'Luxury', value: 'Luxury', helper: 'Premium stays and private transfers' },
];

export default function TripDetailsModal({ place, isOpen, onClose, onGenerate }) {
  const [days, setDays] = useState(4);
  const [budget, setBudget] = useState('Mid-range');
  const [travelers, setTravelers] = useState(2);
  const [startCity, setStartCity] = useState('Chennai');

  if (!isOpen || !place) return null;

  const submit = (event) => {
    event.preventDefault();
    onGenerate(place, {
      days: Math.max(1, Number(days) || 1),
      budget,
      travelers: Math.max(1, Number(travelers) || 1),
      startCity: startCity.trim() || 'Your city',
    });
  };

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-7">
          <div>
            <div className="mb-2 text-sm font-black uppercase tracking-widest text-primary-500">Plan {place.name}</div>
            <h2 className="text-3xl font-black text-slate-950 dark:text-white">Tell us your trip details</h2>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Days and budget change the plan, hotel tier, activities, transport, and payment total.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-500">
                <CalendarDays className="h-4 w-4" />
                How many days?
              </span>
              <input
                type="number"
                min="1"
                max="14"
                value={days}
                onChange={(event) => setDays(event.target.value)}
                className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800"
              />
            </label>

            <label className="space-y-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-500">
                <Users className="h-4 w-4" />
                Travelers
              </span>
              <input
                type="number"
                min="1"
                max="12"
                value={travelers}
                onChange={(event) => setTravelers(event.target.value)}
                className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800"
              />
            </label>
          </div>

          <label className="space-y-2">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-500">
              <MapPin className="h-4 w-4" />
              Starting city
            </span>
            <input
              value={startCity}
              onChange={(event) => setStartCity(event.target.value)}
              className="w-full rounded-2xl bg-slate-50 px-5 py-4 font-bold outline-none transition-all focus:ring-2 focus:ring-primary-500 dark:bg-slate-800"
            />
          </label>

          <div className="space-y-3">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-500">
              <Wallet className="h-4 w-4" />
              Budget per person per day
            </span>
            <div className="grid gap-3 sm:grid-cols-3">
              {budgetOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setBudget(option.value)}
                  className={`rounded-2xl border px-4 py-4 text-left transition-all ${
                    budget === option.value
                      ? 'border-primary-500 bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-primary-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-100'
                  }`}
                >
                  <div className="font-black">{option.label}</div>
                  <div className={`mt-1 text-xs font-bold ${budget === option.value ? 'text-white/80' : 'text-slate-500'}`}>
                    {option.helper}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-primary-500 px-6 py-4 font-black text-white shadow-xl shadow-primary-500/20 transition-all hover:bg-primary-600"
          >
            Generate Detailed Plan
          </button>
        </div>
      </form>
    </div>
  );
}
