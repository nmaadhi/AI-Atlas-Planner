import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Train, Bus, Users, Calendar, Wallet, Compass } from 'lucide-react';

const steps = [
  {
    id: 'age',
    title: 'What is your age group?',
    options: ['Under 18', '18–25', '26–40', '40+'],
    icon: <Users className="w-6 h-6" />,
  },
  {
    id: 'interests',
    title: 'What defines your ideal trip?',
    options: ['Nightlife & Parties', 'Photography & Vibe', 'History & Culture', 'Relaxation & Spa', 'Trekking & Hiking'],
    icon: <Compass className="w-6 h-6" />,
  },
  {
    id: 'pace',
    title: 'What is your travel pace?',
    options: ['Fast & Packed', 'Moderate', 'Slow & Relaxed'],
    icon: <Calendar className="w-6 h-6" />,
  },
  {
    id: 'diet',
    title: 'Dietary preferences?',
    options: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain', 'Anything goes'],
    icon: <Compass className="w-6 h-6" />,
  },
  {
    id: 'style',
    title: 'Primary destination style?',
    options: ['Adventure', 'Heritage', 'Nature', 'Beach', 'Religious'],
    icon: <Compass className="w-6 h-6" />,
  },
  {
    id: 'budget',
    title: 'Daily budget (per person)?',
    options: ['Budget (₹500-1500)', 'Mid-range (₹1500-4000)', 'Luxury (₹4000+)'],
    icon: <Wallet className="w-6 h-6" />,
  },
];


export default function OnboardingQuiz({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const handleSelect = (option) => {
    const newAnswers = { ...answers, [steps[currentStep].id]: option };
    setAnswers(newAnswers);

    if (currentStep === 0 && option === 'Under 18') {
      alert("We're sorry, you must be 18 or older to use this app.");
      return;
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(newAnswers);
    }
  };

  return (
    <div className="max-w-md w-full glass p-8 rounded-3xl animate-fade-in">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center space-x-3 text-primary-500">
            {steps[currentStep].icon}
            <span className="text-sm font-medium uppercase tracking-wider">Step {currentStep + 1} of {steps.length}</span>
          </div>
          
          <h2 className="text-2xl font-bold">{steps[currentStep].title}</h2>
          
          <div className="grid grid-cols-1 gap-3">
            {steps[currentStep].options.map((option) => (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                className="w-full text-left p-4 rounded-xl border border-white/10 hover:bg-primary-500 hover:text-white transition-all duration-200 font-medium"
              >
                {option}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
