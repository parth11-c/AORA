/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Minus } from 'lucide-react';
import { Product } from '../data';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  
  // Sort states
  selectedSort: string;
  onSelectSort: (sort: string) => void;
  
  // Availability states
  selectedAvailability: string[];
  onUpdateAvailability: (availability: string[]) => void;
  
  // Category states
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  
  // Footer results & actions
  totalFilteredCount: number;
  onClearAll: () => void;
  onApply: () => void;
}

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured' },
  { key: 'relevant', label: 'Most relevant' },
  { key: 'bestselling', label: 'Best selling' },
  { key: 'title-ascending', label: 'Alphabetically, A-Z' },
  { key: 'title-descending', label: 'Alphabetically, Z-A' },
  { key: 'price-ascending', label: 'Price, low to high' },
  { key: 'price-descending', label: 'Price, high to low' },
  { key: 'date-ascending', label: 'Date, old to new' },
  { key: 'date-descending', label: 'Date, new to old' },
];

export function FilterDrawer({
  isOpen,
  onClose,
  selectedSort,
  onSelectSort,
  selectedAvailability,
  onUpdateAvailability,
  selectedCategory,
  onSelectCategory,
  totalFilteredCount,
  onClearAll,
  onApply
}: FilterDrawerProps) {
  // Accordion open/close states
  const [isSortOpen, setIsSortOpen] = useState(true);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

  // Custom Minimalist Checkbox
  const Checkbox = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      type="button"
      onClick={onChange}
      className="w-3.5 h-3.5 border border-neutral-300 hover:border-black flex items-center justify-center transition cursor-pointer shrink-0"
    >
      {checked && <div className="w-2 h-2 bg-neutral-600" />}
    </button>
  );

  const handleAvailabilityToggle = (value: string) => {
    if (selectedAvailability.includes(value)) {
      onUpdateAvailability(selectedAvailability.filter(item => item !== value));
    } else {
      onUpdateAvailability([...selectedAvailability, value]);
    }
  };

  const getSortLabel = () => {
    const option = SORT_OPTIONS.find(opt => opt.key === selectedSort);
    return option ? option.label : 'Featured';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-[90] pointer-events-auto"
          />

          {/* Right Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-white text-neutral-900 z-[95] shadow-2xl flex flex-col pointer-events-auto border-l border-neutral-100 font-sans"
          >
            {/* Header */}
            <div className="h-16 px-6 flex items-center justify-between border-b border-neutral-100 shrink-0 bg-white">
              <h2 className="text-[14px] sm:text-[15px] font-sans font-medium text-neutral-900 tracking-wide">
                Filter And Sort
              </h2>
              <button
                onClick={onClose}
                className="p-1 hover:opacity-50 transition cursor-pointer"
                aria-label="Close Filter Drawer"
              >
                <X className="w-[18px] h-[18px] text-neutral-800 stroke-[1.2]" />
              </button>
            </div>

            {/* Accordion Sections Container */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
              
              {/* 1. Sort Accordion */}
              <div className="border-b border-neutral-100 py-4">
                <button
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="w-full flex justify-between items-center text-left py-1 text-[13px] font-medium text-neutral-950 transition cursor-pointer focus:outline-none"
                >
                  <span>Sort By : {getSortLabel()}</span>
                  {isSortOpen ? (
                    <Minus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  )}
                </button>
                
                {isSortOpen && (
                  <div className="mt-4 pl-0.5 space-y-3.5">
                    {SORT_OPTIONS.map((option) => (
                      <div key={option.key} className="flex items-center gap-3">
                        <Checkbox 
                          checked={selectedSort === option.key}
                          onChange={() => onSelectSort(option.key)}
                        />
                        <span 
                          onClick={() => onSelectSort(option.key)}
                          className="text-[11px] sm:text-[12px] text-neutral-600 hover:text-black transition cursor-pointer select-none font-light"
                        >
                          {option.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Availability Accordion */}
              <div className="border-b border-neutral-100 py-4">
                <button
                  onClick={() => setIsAvailabilityOpen(!isAvailabilityOpen)}
                  className="w-full flex justify-between items-center text-left py-1 text-[13px] font-medium text-neutral-950 transition cursor-pointer focus:outline-none"
                >
                  <span>Availability</span>
                  {isAvailabilityOpen ? (
                    <Minus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  )}
                </button>
                
                {isAvailabilityOpen && (
                  <div className="mt-4 pl-0.5 space-y-3.5">
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        checked={selectedAvailability.includes('in-stock')}
                        onChange={() => handleAvailabilityToggle('in-stock')}
                      />
                      <span 
                        onClick={() => handleAvailabilityToggle('in-stock')}
                        className="text-[11px] sm:text-[12px] text-neutral-600 hover:text-black transition cursor-pointer select-none font-light"
                      >
                        In stock
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        checked={selectedAvailability.includes('out-of-stock')}
                        onChange={() => handleAvailabilityToggle('out-of-stock')}
                      />
                      <span 
                        onClick={() => handleAvailabilityToggle('out-of-stock')}
                        className="text-[11px] sm:text-[12px] text-neutral-600 hover:text-black transition cursor-pointer select-none font-light"
                      >
                        Out of stock
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Category Accordion */}
              <div className="border-b border-neutral-100 py-4">
                <button
                  onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                  className="w-full flex justify-between items-center text-left py-1 text-[13px] font-medium text-neutral-950 transition cursor-pointer focus:outline-none"
                >
                  <span>Category</span>
                  {isCategoryOpen ? (
                    <Minus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                  )}
                </button>
                
                {isCategoryOpen && (
                  <div className="mt-4 pl-0.5 space-y-3.5">
                    {[
                      { key: 'all', label: 'All Categories' },
                      { key: 'rings', label: 'Rings (T-Bars)' },
                      { key: 'earrings', label: 'Earrings' },
                      { key: 'ear-cuffs', label: 'Ear Cuffs' },
                      { key: 'featured', label: 'Featured Collection' },
                      { key: 'new-arrival', label: 'New Arrivals' },
                    ].map((cat) => (
                      <div key={cat.key} className="flex items-center gap-3">
                        <Checkbox 
                          checked={selectedCategory === cat.key}
                          onChange={() => onSelectCategory(cat.key)}
                        />
                        <span 
                          onClick={() => onSelectCategory(cat.key)}
                          className="text-[11px] sm:text-[12px] text-neutral-600 hover:text-black transition cursor-pointer select-none font-light"
                        >
                          {cat.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Footer Calculation & Action Buttons */}
            <div className="border-t border-neutral-100 bg-white p-6 space-y-3">
              <button 
                onClick={onClearAll}
                className="w-full py-3.5 border border-black hover:bg-neutral-50 text-black font-sans text-[11px] font-bold tracking-[0.2em] indent-[0.2em] uppercase transition cursor-pointer flex items-center justify-center text-center bg-white rounded-none"
              >
                CLEAR ALL
              </button>
              
              <button 
                onClick={onApply}
                className="w-full py-3.5 bg-black hover:bg-neutral-900 text-white font-sans text-[11px] font-bold tracking-[0.2em] indent-[0.2em] uppercase transition cursor-pointer flex items-center justify-center text-center rounded-none"
              >
                VIEW {totalFilteredCount} RESULTS
              </button>
            </div>

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
