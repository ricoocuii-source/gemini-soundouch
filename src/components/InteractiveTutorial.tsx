/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Music, Sparkles, HelpCircle, ArrowRight, X, Disc, Globe, Radio 
} from 'lucide-react';

interface InteractiveTutorialProps {
  onClose: () => void;
  isOpen: boolean;
}

export default function InteractiveTutorial({ onClose, isOpen }: InteractiveTutorialProps) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: 'Welcome to EchoOrbit',
      icon: <Compass className="w-10 h-10 text-violet-400 animate-spin" style={{ animationDuration: '25s' }} />,
      description: 'EchoOrbit is an interactive Cosmic Knowledge Graph designed to map, explore, and synthesize the relationships between global music metadata. This universe organizes legendary global songs into a celestial network based on sonic similarities, shared artists, genres, and key modulations.',
      tips: 'Drag or zoom the graph anytime using your mouse or trackpad to explore the constellations.'
    },
    {
      title: 'Stellar Views & Orbits',
      icon: <Globe className="w-10 h-10 text-blue-400" />,
      description: 'Switch between multi-dimensional orbit views to analyze associations:',
      subList: [
        { label: 'All Orbits', desc: 'Floating organic graph showing cross-genre stylistic connections.', icon: <Sparkles className="w-4 h-4 text-slate-400" /> },
        { label: 'Region Views', desc: 'Foci on Mainland China, South Korea, and Western charts.', icon: <Globe className="w-4 h-4 text-blue-400" /> },
        { label: 'Genre Tracks', desc: 'Concentric ring orbits representing Pop, R&B, Hip Hop, and Jazz.', icon: <Radio className="w-4 h-4 text-rose-400" /> }
      ],
      tips: 'Changing views pulls the nodes into planetary orbits in real-time!'
    },
    {
      title: 'Generative Audio DNA',
      icon: <Music className="w-10 h-10 text-emerald-400" />,
      description: 'No copyright? No problem. EchoOrbit integrates a live Web Audio API Synthesizer. Selecting any song star triggers custom synthesized arpeggios crafted to match that song\'s signature BPM, key, scale, and emotional mood.',
      tips: 'Ensure your system sound is enabled, click Play on the bottom player bar, and watch the waves sweep!'
    },
    {
      title: 'Double Star Alignment',
      icon: <Sparkles className="w-10 h-10 text-amber-400 animate-pulse" />,
      description: 'Curious how K-Pop R&B relates to Western Hip Hop or Mandarin Acoustic ballads? Hold "Shift" and click or drag between any two nodes. EchoOrbit activates the server-side Gemini AI model to analyze and explain their deep stylistic ties, outputting shared aesthetic tags and a similarity rating.',
      tips: 'Ensure your Gemini API Key is loaded in Settings > Secrets for real-time generative connections!'
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/95 flex items-center justify-center p-4 z-50">
      
      {/* Background radial glow */}
      <div className="absolute inset-0 nebula-glow opacity-60 pointer-events-none" />

      {/* Main Card Modal */}
      <motion.div 
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="relative w-full max-w-lg bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 md:p-8 flex flex-col shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
      >
        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white cursor-pointer transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Dynamic step rendering */}
        <div className="flex-1 space-y-6">
          
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-3 bg-slate-950/60 rounded-full border border-slate-800/80 shadow-md">
              {steps[step].icon}
            </div>
            <div>
              <span className="text-[9px] font-mono font-bold tracking-widest text-violet-400 uppercase">
                COSMIC MANIFEST • STAGE {step + 1} OF {steps.length}
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight mt-1">{steps[step].title}</h2>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm md:text-base text-slate-300 leading-relaxed text-center">
              {steps[step].description}
            </p>

            {/* Custom List Rendering for Step 2 */}
            {steps[step].subList && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {steps[step].subList.map((item, idx) => (
                  <div key={idx} className="flex gap-2 p-2 bg-slate-950/40 rounded-lg border border-slate-850">
                    <span className="mt-0.5">{item.icon}</span>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{item.label}</h4>
                      <p className="text-[10px] text-slate-400 leading-normal">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tips bubble */}
          <div className="p-3.5 bg-slate-950/60 border border-slate-800/40 rounded-xl">
            <span className="text-[9px] font-mono font-bold text-slate-400 block uppercase mb-1">ASTRO TIP</span>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{steps[step].tips}</p>
          </div>

        </div>

        {/* Card Footer controllers */}
        <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between">
          
          {/* Progress dots */}
          <div className="flex gap-1.5">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? 'w-5 bg-violet-500' : 'w-1.5 bg-slate-800'}`} 
              />
            ))}
          </div>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={handlePrev}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800 hover:border-slate-700 rounded-xl transition-all cursor-pointer"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-5 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-xl shadow-lg active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>{step === steps.length - 1 ? 'Begin Exploration' : 'Continue'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </motion.div>
    </div>
  );
}
