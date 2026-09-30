/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, Scale, Info, Check, ShoppingCart, Ruler } from 'lucide-react';
import { ModelFit, Product, PRODUCTS } from '../data';

interface GetTheFitAssistantProps {
  products?: Product[];
  isOpen: boolean;
  onClose: () => void;
  fit: ModelFit | null;
  onAddMultipleToCart: (productsToAdd: { product: Product, size: string, color: string }[]) => void;
}

const VIBE_OPTIONS = [
  { id: 'boxy', label: 'Avant-garde structure', description: 'Dramatic envelope volume with beautiful cascading drapes.' },
  { id: 'slouchy', label: 'Laidback Fluidity', description: 'Graceful relaxed flow with long pooling hems.' },
  { id: 'tailored', label: 'Bespoke Contour', description: 'Sharp shoulders, precise contours, and architectural geometry.' }
];

export function GetTheFitAssistant({
  products,
  isOpen,
  onClose,
  fit,
  onAddMultipleToCart
}: GetTheFitAssistantProps) {
  const [heightCm, setHeightCm] = useState(175);
  const [sizePreference, setSizePreference] = useState('M');
  const [vibe, setVibe] = useState('tailored');
  const [isLoading, setIsLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Retrieve products in this fit
  const catalogList = products || PRODUCTS;
  const fitProducts = fit 
    ? catalogList.filter((p) => fit.itemIds.includes(p.id))
    : [];

  // Reset inputs when fit changes
  useEffect(() => {
    if (fit) {
      const defaultHeight = parseInt(fit.modelHeight) || 175;
      setHeightCm(defaultHeight);
      setSizePreference(fit.size);
      setAiAdvice('');
    }
  }, [fit]);

  // Loading screen sentences
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 4);
      }, 750);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const loadingMessages = [
    "Analyzing custom haute couture drape files...",
    "Querying virtual model sizing metrics...",
    "Draping signature luxury layers on grid...",
    "Securing immaculate aesthetic review..."
  ];

  const handleGetAdvice = async () => {
    if (!fit) return;
    setIsLoading(true);
    setAiAdvice('');
    setLoadingStep(0);

    const itemNames = fitProducts.map(p => p.name).join(', ');

    try {
      const response = await fetch('/api/get-fit-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heightCm,
          preferredSize: sizePreference,
          fitTitle: fit.title,
          itemNames,
          vibe: VIBE_OPTIONS.find(v => v.id === vibe)?.label || vibe
        })
      });

      const data = await response.json();
      if (data.advice) {
        setAiAdvice(data.advice);
      } else {
        setAiAdvice("Failed to retrieve style data. Make sure process.env.GEMINI_API_KEY is configured.");
      }
    } catch (e) {
      console.error(e);
      setAiAdvice("Connection offset. Showing standard premium atelier sizing guidelines instead.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddEntireFit = () => {
    if (fitProducts.length === 0) return;
    
    const itemsPayload = fitProducts.map(product => ({
      product,
      size: product.sizes.includes(sizePreference) ? sizePreference : product.sizes[0],
      color: product.colors[0]
    }));

    onAddMultipleToCart(itemsPayload);
    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && fit && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-[80] pointer-events-auto"
          />

          {/* Assistant Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full md:max-w-xl bg-white text-black z-[80] shadow-2xl flex flex-col pointer-events-auto border-l border-neutral-200"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-[#FAF9F6]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B58A3D]" />
                <h2 className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-neutral-800">
                  ATELIER AI STYLIST & SIZING
                </h2>
              </div>
              <button 
                onClick={onClose}
                className="text-[9px] font-mono tracking-widest px-3 py-1 bg-neutral-100 hover:bg-neutral-950 hover:text-white rounded-none transition uppercase"
              >
                CLOSE
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FAF9F6]">
              {/* Fit Overview Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-neutral-950 text-white p-4 border border-neutral-900 shadow">
                <div className="sm:col-span-4 h-36 bg-neutral-900 overflow-hidden">
                  <img 
                    src={fit.image} 
                    alt={fit.title} 
                    className="w-full h-full object-cover grayscale"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="sm:col-span-8 flex flex-col justify-between py-1 text-left">
                  <div>
                    <span className="text-[8px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">
                      CURRENT REFERENCE LOOK
                    </span>
                    <h3 className="text-sm font-sans font-bold tracking-wider mt-1 text-white uppercase">
                      {fit.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-1 pb-1 leading-relaxed font-sans">
                      {fit.tagline}
                    </p>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-500 mt-2 flex items-center gap-3 border-t border-neutral-900 pt-2">
                    <span>Model: <strong className="text-white">{fit.modelHeight}</strong></span>
                    <span>•</span>
                    <span>Sample: <strong className="text-white">SIZE {fit.size}</strong></span>
                  </div>
                </div>
              </div>

              {/* Styled Items Included Checklist */}
              <div className="text-left">
                <h4 className="text-[10px] font-mono tracking-[0.2em] font-bold text-neutral-500 uppercase mb-3">
                  ITEMS INCLUDED IN LOOK
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {fitProducts.map(p => (
                    <div key={p.id} className="flex items-center gap-3 p-2.5 bg-white border border-neutral-100 shadow-sm rounded-none">
                      <div className="w-10 h-12 bg-neutral-100 overflow-hidden rounded-none flex-shrink-0">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-neutral-800 truncate uppercase tracking-wide">{p.name}</div>
                        <div className="text-[10px] text-neutral-400 font-mono tracking-wider">${p.price}</div>
                      </div>
                      <div className="p-1 px-3 bg-neutral-50 border border-neutral-200 text-[10px] font-mono rounded-none">
                        {p.sizes.includes(sizePreference) ? sizePreference : p.sizes[0]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sizing Interactive Panel */}
              <div className="p-5 bg-white border border-neutral-200/60 shadow-sm space-y-4 text-left rounded-none">
                <h4 className="text-[10px] font-mono tracking-[0.2em] font-bold text-neutral-800 uppercase flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-[#B58A3D]" /> CALIBRATE YOUR BODY PROFILE
                </h4>

                {/* Range Slider for Height */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-mono text-neutral-600">
                    <span>HEIGHT SETTINGS</span>
                    <span className="font-bold text-neutral-900 text-sm font-mono">{heightCm} CM</span>
                  </div>
                  <input 
                    type="range" 
                    min="150" 
                    max="210" 
                    value={heightCm}
                    onChange={(e) => setHeightCm(parseInt(e.target.value))}
                    className="w-full h-1 bg-neutral-200 rounded-none appearance-none cursor-pointer accent-neutral-900"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-neutral-400 uppercase tracking-wider">
                    <span>150 CM (4'11")</span>
                    <span>180 CM (5'11")</span>
                    <span>210 CM (6'11")</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Normal Sizing */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-neutral-400 uppercase font-bold tracking-widest block">
                      USUAL PREFERRED SIZE
                    </label>
                    <div className="flex gap-1">
                      {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                        <button
                          key={s}
                          onClick={() => setSizePreference(s)}
                          className={`flex-1 py-1.5 border font-mono text-[10px] font-bold rounded-none transition ${
                            sizePreference === s 
                              ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm' 
                              : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Vibe selection */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-neutral-400 uppercase font-bold tracking-widest block">
                      SILHOUETTE PREFERENCE
                    </label>
                    <select
                      value={vibe}
                      onChange={(e) => setVibe(e.target.value)}
                      className="w-full bg-white border border-neutral-200 rounded-none px-2 py-1.5 font-mono text-[11px] focus:outline-none focus:border-neutral-900 text-neutral-800"
                    >
                      {VIBE_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleGetAdvice}
                  disabled={isLoading}
                  className="w-full mt-2 bg-neutral-900 hover:bg-neutral-800 text-white py-3 px-4 font-mono text-[10px] font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition shadow rounded-none"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#B58A3D]" /> 
                  {isLoading ? "ADVISING FIT & PROPORTIONS..." : "AI ATELIER CALIBRATION DIRECTIVE"}
                </button>
              </div>

              {/* AI Advice Output Display */}
              <AnimatePresence mode="wait">
                {isLoading && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-8 bg-neutral-950 text-white border border-neutral-900 text-center flex flex-col items-center justify-center space-y-4 shadow-xl rounded-none"
                  >
                    <div className="w-8 h-8 rounded-full border border-white/20 border-t-[#B58A3D] animate-spin" />
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono font-medium tracking-wide text-neutral-300">
                        {loadingMessages[loadingStep]}
                      </p>
                      <p className="text-[9px] text-[#B58A3D] font-mono tracking-wider uppercase">
                        ATELIER ENGINE ONLINE
                      </p>
                    </div>
                  </motion.div>
                )}

                {!isLoading && aiAdvice && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-neutral-950 text-[#FAF9F6] border border-neutral-900 space-y-3.5 shadow-md text-left rounded-none"
                  >
                    <div className="flex items-center gap-1.5 text-[9px] font-mono bg-[#B58A3D]/10 border border-[#B58A3D]/30 text-[#B58A3D] px-2.5 py-1 rounded-none w-max font-bold tracking-widest uppercase">
                      <Sparkles className="w-3.5 h-3.5" /> BHƎИDƎ ATELIER RECONSTRUCT DIRECTIVE
                    </div>
                    {/* Rendered Advice formatted simply */}
                    <div className="text-xs font-sans text-neutral-300 leading-relaxed space-y-3.5">
                      {aiAdvice.split('\n\n').map((para, pi) => {
                        if (para.startsWith('###')) {
                          return <h5 key={pi} className="text-[10px] font-mono font-bold tracking-widest text-[#B58A3D] uppercase mt-2">{para.replace('###', '').trim()}</h5>;
                        }
                        if (para.startsWith('-') || para.startsWith('*')) {
                          return (
                            <ul key={pi} className="list-disc list-inside space-y-1 text-neutral-300">
                              {para.split('\n').map((li, lii) => {
                                const cleanLi = li.replace(/^[-*]\s*/, '');
                                return <li key={lii}>{cleanLi}</li>;
                              })}
                            </ul>
                          );
                        }
                        return <p key={pi}>{para}</p>;
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer action */}
            <div className="p-6 border-t border-neutral-100 bg-[#FAF9F6] text-left">
              {addedSuccess ? (
                <div className="w-full bg-[#B58A3D] text-white py-3.5 px-4 font-mono text-[10px] font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition">
                  <Check className="w-3.5 h-3.5" /> COUTURE LOOK SUCCESSFULLY ADDED!
                </div>
              ) : (
                <button
                  onClick={handleAddEntireFit}
                  className="w-full bg-neutral-950 text-white hover:bg-neutral-800 py-3.5 px-4 font-mono text-[10px] font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2.5 transition shadow"
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-neutral-400" /> ADD DESIGNER LOOK [${fitProducts.reduce((acc, curr) => acc + curr.price, 0)}]
                </button>
              )}
              <div className="text-center text-[8px] text-neutral-400 font-mono mt-2.5 uppercase tracking-wider">
                LOVER SIZE PROFILES WILL AUTO-ALIGN TO SIZE {sizePreference} IN CART LOGS.
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
