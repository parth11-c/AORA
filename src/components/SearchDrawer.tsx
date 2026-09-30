/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Sparkles, Sliders, ChevronRight } from 'lucide-react';
import { Product, PRODUCTS } from '../data';

interface SearchDrawerProps {
  products?: Product[];
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchDrawer({ products, isOpen, onClose, onSelectProduct }: SearchDrawerProps) {
  const [query, setQuery] = useState('');
  
  // Dynamic search filtering
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const normalized = query.toLowerCase();
    const list = products || PRODUCTS;
    return list.filter(p => 
      p.name.toLowerCase().includes(normalized) || 
      p.category.toLowerCase().includes(normalized) ||
      (p.description && p.description.toLowerCase().includes(normalized))
    );
  }, [query, products]);

  // Quick searches handler
  const handleQuickSearch = (term: string) => {
    setQuery(term);
  };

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
                <Search className="w-5 h-5 text-neutral-800" />
                <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-neutral-800">
                  SEARCH COUTURE
                </h2>
              </div>
              <button 
                onClick={onClose}
                className="p-1 px-3 py-1 bg-neutral-100 hover:bg-neutral-950 hover:text-white rounded-none text-[10px] uppercase font-mono tracking-widest transition"
                aria-label="Close Search"
              >
                CLOSE
              </button>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-left">
              {/* Input field */}
              <div className="relative border-b border-neutral-300 focus-within:border-neutral-900 transition-colors py-2 flex items-center">
                <Search className="w-4 h-4 text-neutral-400 mr-2.5" />
                <input 
                  type="text"
                  placeholder="SEARCH BY DESIGN, MATERIAL, SILK..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent text-xs text-neutral-900 focus:outline-none tracking-widest placeholder:text-neutral-300 font-sans uppercase"
                  autoFocus
                />
                {query && (
                  <button 
                    onClick={() => setQuery('')}
                    className="p-1 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-none text-[9px] font-mono"
                  >
                    CLEAR
                  </button>
                )}
              </div>

              {/* Quick tags section */}
              <div className="space-y-2.5">
                <h3 className="text-[9px] font-mono tracking-[0.2em] uppercase text-neutral-400 font-semibold">
                  POPULAR COLLECTION LINKS
                </h3>
                <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-wider font-sans font-medium">
                  {['Silk', 'Coat', 'Linen', 'Women', 'Men', 'Blazer', 'Blouse'].map((tag) => (
                    <button
                       key={tag}
                       onClick={() => handleQuickSearch(tag)}
                       className={`px-3 py-1.5 border transition cursor-pointer rounded-none ${
                        query.toLowerCase() === tag.toLowerCase() 
                          ? 'bg-neutral-950 text-white border-neutral-950' 
                          : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-900'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Results display */}
              <div className="space-y-4 pt-4 border-t border-neutral-200/50">
                {query.trim() === '' ? (
                  <div className="py-8 text-center space-y-2">
                    <Sparkles className="w-5 h-5 text-neutral-300 mx-auto" />
                    <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                      Enter keywords above to query
                    </p>
                    <p className="text-[11px] text-neutral-400 font-light max-w-xs mx-auto leading-relaxed">
                      Type name or category keywords to filter the singular atelier repository immediately.
                    </p>
                  </div>
                ) : (
                  <>
                    <h3 className="text-[9px] font-mono tracking-[0.2em] uppercase text-neutral-400 font-semibold justify-between flex">
                      <span>QUERIED CREATIONS</span>
                      <span className="text-neutral-600 font-bold">{results.length} FOUND</span>
                    </h3>

                    {results.length === 0 ? (
                      <div className="py-8 text-center space-y-1.5">
                        <p className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                          NO COUTURE ALLOCATIONS RETRIEVED
                        </p>
                        <p className="text-[11px] text-neutral-550 font-light max-w-xs mx-auto">
                          Double-check spelling or seek general terms like "silk" or "linen" or "men".
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {results.map((product) => (
                          <div 
                            key={product.id}
                            onClick={() => {
                              onSelectProduct(product);
                              onClose();
                            }}
                            className="flex gap-4 p-3 bg-white border border-neutral-100 rounded-none cursor-pointer hover:border-[#B58A3D] hover:shadow-xs transition duration-300 group"
                          >
                            <div className="w-14 h-18 bg-neutral-100 overflow-hidden rounded-none flex-shrink-0">
                              <img 
                                src={product.image} 
                                alt={product.name} 
                                className="w-full h-full object-cover group-hover:scale-102 transition duration-300" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                              <div>
                                <h4 className="text-[11px] font-sans font-bold uppercase tracking-wider text-neutral-800 line-clamp-1 group-hover:text-[#B58A3D] transition">
                                  {product.name}
                                </h4>
                                <span className="text-[10px] font-mono text-neutral-500 block">₹{new Intl.NumberFormat('en-IN').format(product.price)}</span>
                              </div>
                              <span className="text-[9px] font-sans font-semibold text-neutral-400 uppercase tracking-widest flex items-center gap-1 group-hover:text-black transition">
                                INSPECT DESIGN <ChevronRight className="w-2.5 h-2.5" />
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Footer with helpful tips */}
            <div className="p-5 border-t border-neutral-200 bg-white">
              <div className="flex gap-2 text-left">
                <Sliders className="w-4 h-4 text-[#B58A3D] mt-0.5 flex-shrink-0" />
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#B58A3D] block font-bold">Bespoke Fit matching</span>
                  <p className="text-[10px] font-sans text-neutral-500 font-light leading-relaxed">
                    Once a customized design is opened, click the <strong>AI Sizer</strong> to view specific model proportions.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
