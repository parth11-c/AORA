/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronRight } from 'lucide-react';

interface ContactDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user?: { name: string; email: string; } | null;
}

export function ContactDrawer({ isOpen, onClose, user }: ContactDrawerProps) {
  const [showForm, setShowForm] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [inquiryType, setInquiryType] = useState('Bespoke Styling');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  // Pre-fill user data if available
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        email: user.email
      }));
    }
  }, [user]);

  // Reset state when drawer is closed
  useEffect(() => {
    if (!isOpen) {
      setFormSubmitted(false);
      setShowForm(false);
      if (!user) {
        setFormData({ name: '', email: '', message: '' });
      }
    }
  }, [isOpen, user]);

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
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
            className="fixed inset-0 bg-black z-[80] pointer-events-auto"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-white text-neutral-950 z-[80] shadow-2xl flex flex-col pointer-events-auto border-l border-neutral-100"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-neutral-100/80 flex items-center justify-between bg-white">
              <h2 className="text-[14px] sm:text-[15px] font-sans font-normal tracking-wide text-neutral-900">
                Contact Us
              </h2>
              <button
                onClick={onClose}
                className="p-1 hover:opacity-50 transition cursor-pointer"
                aria-label="Close Contact Drawer"
              >
                <X className="w-[18px] h-[18px] text-neutral-800 stroke-[1.2]" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
              
              {/* Main Intro Text */}
              <p className="text-[13px] sm:text-[14px] text-[#222222] font-light leading-[1.6] tracking-wide text-left">
                Our team of experts is available to answer all your questions from assistance with your orders to style advice and gift ideas.
              </p>

              {/* Inquiry Section */}
              <div className="space-y-4 pt-1">
                <span className="text-[13px] sm:text-[14px] font-sans text-neutral-900 block font-normal tracking-wide text-left">
                  Make An Inquiry
                </span>

                {formSubmitted ? (
                  /* Success State feedback */
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 border border-emerald-100 bg-emerald-50/50 rounded-none text-left space-y-2 mt-2"
                  >
                    <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs uppercase tracking-wider">
                      <Check className="w-4 h-4" />
                      <span>Message Dispatched</span>
                    </div>
                    <p className="text-[12px] text-neutral-600 leading-relaxed font-light">
                      Thank you for your message. Our design and style concierge will review your inquiry and connect with you shortly.
                    </p>
                    <button
                      onClick={() => {
                        setFormSubmitted(false);
                        setFormData({ name: '', email: '', message: '' });
                      }}
                      className="text-[11px] font-medium text-neutral-900 hover:underline block pt-2 cursor-pointer"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : !showForm ? (
                  /* Main Button - Toggles the Form Inline */
                  <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="w-full border border-black hover:bg-neutral-950 hover:text-white transition-colors duration-300 text-[#111111] py-3 sm:py-3.5 text-[11px] sm:text-[12px] font-sans font-bold uppercase tracking-[0.18em] cursor-pointer text-center block bg-transparent"
                  >
                    SEND US A MESSAGE
                  </button>
                ) : (
                  /* Expanded Elegant Minimalist Form */
                  <motion.form 
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleSubmitInquiry} 
                    className="space-y-4 border border-neutral-100 p-5 bg-neutral-50/40 rounded-none text-left"
                  >
                    {/* Inquiry Type Dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans uppercase tracking-widest text-neutral-500 block">
                        Category *
                      </label>
                      <select
                        value={inquiryType}
                        onChange={(e) => setInquiryType(e.target.value)}
                        className="w-full bg-white border border-neutral-200 rounded-none px-2.5 py-2 text-xs text-neutral-900 focus:outline-none tracking-wide font-sans focus:border-black transition-colors"
                      >
                        <option value="Bespoke Styling">Bespoke Fitting & Styling</option>
                        <option value="Material & Fabrics">Material & Fabrics Inquiry</option>
                        <option value="Special Commission">Special Couture commission</option>
                        <option value="Atelier Orders">Atelier App & Orders</option>
                      </select>
                    </div>

                    {/* Name Input */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans uppercase tracking-widest text-neutral-500 block">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-white border border-neutral-200 rounded-none px-2.5 py-2 text-xs text-neutral-900 focus:outline-none tracking-wide font-sans focus:border-black transition-colors"
                      />
                    </div>

                    {/* Email Input */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans uppercase tracking-widest text-neutral-500 block">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="Enter email address"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full bg-white border border-neutral-200 rounded-none px-2.5 py-2 text-xs text-neutral-900 focus:outline-none tracking-wide font-sans focus:border-black transition-colors"
                      />
                    </div>

                    {/* Inquiry Text Area */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-sans uppercase tracking-widest text-neutral-500 block">
                        Your Message *
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Please detail your style advice, sizing, or product inquiry..."
                        value={formData.message}
                        onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                        className="w-full bg-white border border-neutral-200 rounded-none px-2.5 py-2 text-xs text-neutral-900 focus:outline-none tracking-wide font-sans focus:border-black transition-colors resize-none mb-1"
                      />
                    </div>

                    {/* Submit Button & Cancel Row */}
                    <div className="flex gap-4 items-center pt-1.5">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 bg-black hover:bg-neutral-900 text-white text-[11px] font-sans uppercase tracking-widest transition cursor-pointer font-bold text-center"
                      >
                        SUBMIT INQUIRY
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="px-3 py-2.5 border border-neutral-200 hover:border-neutral-400 text-neutral-500 text-[11px] font-sans uppercase tracking-widest transition cursor-pointer text-center"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.form>
                )}
              </div>

              {/* Call Us Row Framed by top and bottom border segments */}
              <div className="border-t border-neutral-200 pt-6 pb-6 border-b border-neutral-200 mt-8">
                <a 
                  href="tel:+918976966012"
                  className="flex items-center justify-between hover:opacity-85 transition-opacity duration-200 group text-left"
                >
                  <div className="space-y-1">
                    <span className="text-[13px] sm:text-[14px] font-sans text-neutral-950 block font-normal tracking-wide">
                      Call Us: +91 89769 66012, +91 89769 66013
                    </span>
                    <span className="text-[11.5px] sm:text-[12.5px] font-sans text-neutral-400 block font-light">
                      Monday to Saturday 11 am to 7 pm
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-950 transition-colors duration-200 stroke-[1.5]" />
                </a>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
