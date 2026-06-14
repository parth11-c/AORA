/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, ChevronRight, Sliders, Sparkles, Check, Phone, Mail } from 'lucide-react';
import { Product, PRODUCTS } from '../data';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'shop' | 'about' | 'search';
  setActiveTab: (tab: 'shop' | 'about' | 'search') => void;
  onSelectCategoryAndPage: (cat: 'all' | 'men' | 'women' | 'kids' | 'featured' | 'new-arrival') => void;
  onSelectProduct: (product: Product) => void;
  onOpenStoreModal?: () => void;
  onOpenMeetModal?: () => void;
  onExecuteSearchKeywords?: (keyword: string) => void;
  user?: { name: string; email: string; } | null;
}

export function NavigationDrawer({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  onSelectCategoryAndPage,
  onSelectProduct,
  onOpenStoreModal,
  onOpenMeetModal,
  onExecuteSearchKeywords,
  user
}: NavigationDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus search input when search tab becomes active
  useEffect(() => {
    if (isOpen && activeTab === 'search') {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 150);
    }
  }, [isOpen, activeTab]);

  // Handle keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter products based on search query
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const normalized = searchQuery.toLowerCase();
    return PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(normalized) ||
      p.category.toLowerCase().includes(normalized) ||
      (p.description && p.description.toLowerCase().includes(normalized))
    );
  }, [searchQuery]);

  // Reset search query when drawer is closed or switched
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  const handleTrendingClick = (term: string) => {
    setSearchQuery(term);
    if (onExecuteSearchKeywords) {
      onExecuteSearchKeywords(term);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-50 pointer-events-auto"
          />

          {/* Left Side Drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="fixed left-0 top-0 bottom-0 w-full sm:max-w-md bg-white text-neutral-900 z-50 shadow-2xl flex flex-col pointer-events-auto border-r border-[#ecebeb]"
          >
            {/* 
              Drawer Header Spacer (leaves high-contrast clear space for static navbar links "Shop", "About Us", "Search" to render on top of the drawer).
              We also position the Close button on the right, aligned with the header structure.
            */}
            <div className="h-20 md:h-[84px] px-6 sm:px-8 flex items-center justify-end relative shrink-0">
              {/* Close Button on the right of the drawer panel */}
              <button
                id="drawer-close-btn"
                onClick={onClose}
                className="p-1 text-neutral-450 hover:text-neutral-950 transition cursor-pointer relative z-10"
                aria-label="Close menu"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Content Area */}
            <div id="drawer-content-scroll" className="flex-1 overflow-y-auto px-8 py-8 flex flex-col justify-between">
              <div>
                <AnimatePresence mode="wait">
                  {/* SHOP VIEW */}
                  {activeTab === 'shop' && (
                    <motion.div
                      key="shop-view"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col space-y-4 text-left"
                    >
                      <button
                        id="shop-item-t-bars"
                        onClick={() => {
                          onSelectCategoryAndPage('all');
                          setSearchQuery('T-Bar');
                          if (onExecuteSearchKeywords) onExecuteSearchKeywords('T-Bar');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        T-Bars
                      </button>

                      <button
                        id="shop-item-most-popular"
                        onClick={() => {
                          onSelectCategoryAndPage('featured');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        Most Popular
                      </button>

                      <button
                        id="shop-item-new-collection"
                        onClick={() => {
                          onSelectCategoryAndPage('new-arrival');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        New Collection
                      </button>

                      <button
                        id="shop-item-jewelry"
                        onClick={() => {
                          onSelectCategoryAndPage('all');
                          setSearchQuery('earrings');
                          if (onExecuteSearchKeywords) onExecuteSearchKeywords('earrings');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        Jewelry
                      </button>

                      <button
                        id="shop-item-high-jewelry"
                        onClick={() => {
                          onSelectCategoryAndPage('all');
                          setSearchQuery('Gold');
                          if (onExecuteSearchKeywords) onExecuteSearchKeywords('Gold');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        High Jewelry
                      </button>

                      <button
                        id="shop-item-favorites"
                        onClick={() => {
                          onSelectCategoryAndPage('featured');
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        Aora’s Favourites
                      </button>
                    </motion.div>
                  )}

                  {/* ABOUT US VIEW */}
                  {activeTab === 'about' && (
                    <motion.div
                      key="about-view"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col space-y-4 text-left"
                    >
                      <button
                        id="about-meet-aora"
                        onClick={() => {
                          if (onOpenMeetModal) onOpenMeetModal();
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        Meet Aora
                      </button>

                      <button
                        id="about-brand-story"
                        onClick={() => {
                          if (onOpenMeetModal) onOpenMeetModal();
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        About Us
                      </button>

                      <button
                        id="about-our-store"
                        onClick={() => {
                          if (onOpenStoreModal) onOpenStoreModal();
                          onClose();
                        }}
                        className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer py-0.5"
                      >
                        Our Store
                      </button>
                    </motion.div>
                  )}

                  {/* SEARCH VIEW */}
                  {activeTab === 'search' && (
                    <motion.div
                      key="search-view"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="flex flex-col text-left space-y-5"
                    >
                      {/* Search Bar Input */}
                      <div className="relative border-b border-neutral-100/80 focus-within:border-neutral-900 transition-colors py-2 flex items-center">
                        <Search className="w-3.5 h-3.5 text-neutral-400 mr-2.5" />
                        <input
                          id="drawer-search-input"
                          ref={searchInputRef}
                          type="text"
                          placeholder="TYPE YOUR SEARCH"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-transparent text-[11px] sm:text-[12px] text-neutral-900 focus:outline-none tracking-widest placeholder:text-neutral-300 font-sans uppercase font-light"
                        />
                        {searchQuery && (
                          <button
                            id="search-clear-btn"
                            onClick={() => setSearchQuery('')}
                            className="p-1 text-neutral-400 hover:text-black hover:bg-neutral-50 rounded text-[9px] font-sans tracking-widest uppercase transition-colors"
                          >
                            CLEAR
                          </button>
                        )}
                      </div>

                      {/* Display results or search links */}
                      {searchQuery.trim() === '' ? (
                        <div className="space-y-3.5">
                          <h3 className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-neutral-400 mb-1.5 pl-0.5">
                            Trending Now
                          </h3>
                          <div className="flex flex-col space-y-3.5">
                            <button
                              id="trending-canvas"
                              onClick={() => handleTrendingClick('Blouse')}
                              className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer"
                            >
                              Canvas
                            </button>
                            <button
                              id="trending-the-flick"
                              onClick={() => handleTrendingClick('Earrings')}
                              className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer"
                            >
                              The Flick
                            </button>
                            <button
                              id="trending-plumptious"
                              onClick={() => handleTrendingClick('Velvet')}
                              className="text-[12px] sm:text-[12.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#B58A3D] transition-colors duration-300 text-left cursor-pointer"
                            >
                              Plumptious
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3.5 pt-1 max-h-[60vh] overflow-y-auto">
                          <div className="flex justify-between items-center text-[10px] font-sans tracking-widest text-[#B58A3D] font-bold uppercase pl-0.5">
                            <span>COUTURE ARCHIVE MATCHES</span>
                            <span>{searchResults.length} FOUND</span>
                          </div>

                          {searchResults.length === 0 ? (
                            <div className="py-8 text-center text-neutral-400">
                              <Sparkles className="w-5 h-5 mx-auto mb-2 text-neutral-300" />
                              <p className="text-[10px] font-sans tracking-widest uppercase font-semibold">
                                No allocations found
                              </p>
                              <p className="text-[11.5px] font-light mt-1 max-w-[200px] mx-auto text-neutral-500">
                                Try searching for "Silk", "Blouse", "Gold", or "Trouser".
                              </p>
                            </div>
                          ) : (
                            <div id="search-cards-list" className="space-y-3">
                              {searchResults.map((product) => (
                                <div
                                  id={`search-item-${product.id}`}
                                  key={product.id}
                                  onClick={() => {
                                    onSelectProduct(product);
                                    onClose();
                                  }}
                                  className="flex gap-4 p-3 bg-white border border-neutral-100/80 hover:border-neutral-400/60 transition duration-300 cursor-pointer flex-shrink-0 group"
                                >
                                  <div className="w-14 h-18 bg-neutral-50 overflow-hidden border border-neutral-100/50 flex-shrink-0">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                                      referrerPolicy="no-referrer"
                                    />
                                  </div>
                                  <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                                    <div className="text-left space-y-0.5">
                                      <h4 className="text-[12px] font-sans font-medium tracking-wide text-neutral-950 uppercase truncate group-hover:text-[#B58A3D] transition-colors">{product.name}</h4>
                                      <span className="text-[11px] font-sans text-neutral-500 block font-light">${product.price}</span>
                                    </div>
                                    <span className="text-[10.5px] font-sans font-medium text-neutral-405 group-hover:text-neutral-800 uppercase tracking-wider flex items-center gap-1 mt-1 transition-colors">
                                      View Details <ChevronRight className="w-3 h-3 stroke-[1.5]" />
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Subtle Brand Footer Details inside Drawer */}
              <div id="drawer-brand-footnote" className="pt-6 border-t border-neutral-100 flex flex-col items-start space-y-1 mt-auto">
                <span className="font-display text-sm tracking-[0.25em] uppercase text-neutral-900 font-normal">
                  AORA
                </span>
                <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest">
                  Fine Couture Atelier • EST. 2026
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
