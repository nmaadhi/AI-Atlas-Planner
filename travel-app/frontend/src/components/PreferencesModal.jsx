import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Compass, Utensils, Wallet, Calendar } from 'lucide-react';

const questions = [
  {
    id: 'relationship',
    title: 'What is your relationship status?',
    options: ['Single', 'Married', 'Couple', 'Family', 'Friends group'],
    icon: Heart,
  },
  {
    id: 'likes',
    title: 'What do you like most while travelling?',
    options: ['Adventure', 'Beaches', 'Heritage', 'Nature', 'Religious places', 'Food trails'],
    icon: Compass,
  },
  {
    id: 'food',
    title: 'What food style should we plan around?',
    options: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'Local specials'],
    icon: Utensils,
  },
  {
    id: 'pace',
    title: 'How packed should your trip feel?',
    options: ['Relaxed', 'Balanced', 'Very active'],
    icon: Calendar,
  },
  {
    id: 'budget',
    title: 'What is your daily budget per person?',
    options: ['Budget', 'Mid-range', 'Luxury'],
    icon: Wallet,
  },
];

export default function PreferencesModal({ isOpen, onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  if (!isOpen) return null;

  const question = questions[step];
  const Icon = question.icon;

  const selectAnswer = (option) => {
    const nextAnswers = { ...answers, [question.id]: option };
    setAnswers(nextAnswers);

    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      onComplete(nextAnswers);
      setStep(0);
      setAnswers({});
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl dark:bg-slate-900"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 text-primary-500">
              <Icon className="h-6 w-6" />
              <span className="text-sm font-bold uppercase tracking-widest">
                Question {step + 1} of {questions.length}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-950 dark:text-white">{question.title}</h2>
              <p className="mt-2 text-sm font-medium text-slate-500">
                These answers tune recommendations, search answers, and trip pricing.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((option) => (
                <button
                  key={option}
                  onClick={() => selectAnswer(option)}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-left font-bold text-slate-700 transition-all hover:border-primary-500 hover:bg-primary-500 hover:text-white dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
