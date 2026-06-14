/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, MapPin, Feather, Compass, CompassIcon } from 'lucide-react';

interface AboutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutDrawer({ isOpen, onClose }: AboutDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 pointer-events-auto"
          />

          {/* Left Drawer Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-full sm:max-w-md bg-[#FAF9F6] text-black z-50 shadow-2xl flex flex-col pointer-events-auto border-r border-neutral-200"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-neutral-200 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2.5 text-left">
                <Compass className="w-5 h-5 text-[#B58A3D]" />
                <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-neutral-800">
                  OUR BRAND STORY
                </h2>
              </div>
              <button 
                onClick={onClose}
                className="p-1 px-3 py-1 bg-neutral-100 hover:bg-neutral-950 hover:text-white rounded text-[10px] uppercase font-mono tracking-widest transition"
                aria-label="Close About Us"
              >
                CLOSE
              </button>
            </div>

            {/* Inner Content */}
            <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 text-left">
              {/* Rich visual banner */}
              <div className="relative h-44 bg-neutral-200 rounded overflow-hidden shadow-sm">
                <img 
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600" 
                  alt="Craftsmanship workshop" 
                  className="w-full h-full object-cover brightness-[0.85]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/50 via-transparent to-transparent" />
                <span className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-xs px-2 py-0.5 text-[8px] font-mono tracking-[0.25em] uppercase text-neutral-805">
                  ATELIER WORKSHOP / NO. 04
                </span>
              </div>

              {/* Editorial Statement */}
              <div className="space-y-4 font-serif leading-relaxed text-sm text-neutral-600 italic">
                <p>
                  Established with a rigor for structural purity and raw light-refracting minerals, <strong className="font-sans not-italic font-semibold text-neutral-900 tracking-wider">AORA</strong> represents the intersection of luxury architectural drapery and geometric statement jewelry.
                </p>
                <p>
                  Every piece in our couture collections is engineered and tailored in micro-allocations within our private studio chambers. By doing so, we bypass the mass-production cycle entirely, ensuring that both material density and individual lock stability are pristine and singular.
                </p>
                <p>
                  Our digital styling modules and interactive sizers extend tactile bespoke services worldwide, ensuring that each garment commission falls precisely on the wearer in custom alignments.
                </p>
              </div>

              {/* Three Pillars Section */}
              <div className="space-y-4 pt-4 border-t border-neutral-200">
                <h3 className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#B58A3D] uppercase">
                  OUR COMMITTED COUTURE CHARTER
                </h3>

                <div className="space-y-4">
                  <div className="flex gap-3.5">
                    <Feather className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-sans font-bold uppercase tracking-wider text-neutral-800">
                        100% Certified Circularity
                      </h4>
                      <p className="text-[11px] font-sans text-neutral-500 font-light leading-relaxed">
                        We prioritize heavy Italian-washed silks, organic handspun hemp yarn, and certified post-consumer recycled gold to ensure neutral trace coordinates.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <MapPin className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-sans font-bold uppercase tracking-wider text-neutral-800">
                        Hyper-Localized Manufacture
                      </h4>
                      <p className="text-[11px] font-sans text-neutral-500 font-light leading-relaxed">
                        We design and distribute close to origin points, providing clean living wages for all master-craft weavers, metalsmiths, and atelier handlers.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3.5">
                    <Sparkles className="w-5 h-5 text-neutral-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-sans font-bold uppercase tracking-wider text-neutral-800">
                        Personalized Sizing Diagnostics
                      </h4>
                      <p className="text-[11px] font-sans text-neutral-500 font-light leading-relaxed">
                        Through interactive grid projection parameters, we assist in aligning proportions to avoid waste return packages.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Brand Credentials */}
            <div className="p-6 border-t border-neutral-200 bg-white flex flex-col items-center text-center space-y-1.5 selection:bg-neutral-800 selection:text-white pb-8">
              <span className="font-display text-lg tracking-[0.25em] uppercase text-neutral-900 leading-tight">
                AORA
              </span>
              <div className="text-[8px] font-mono text-neutral-405 uppercase tracking-[0.15em] flex gap-2">
                <span>EST. 2026</span>
                <span>•</span>
                <span>MUMBAI / MILAN / NY</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
