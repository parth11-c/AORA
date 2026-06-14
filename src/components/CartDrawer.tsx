/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { Product } from '../data';

export interface CartItem {
  id: string; // Unique for each cart combination
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartDrawerProps) {
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  // Math
  const itemsSubtotal = cartItems.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);
  const discountAmount = promoApplied ? itemsSubtotal * 0.15 : 0; // 15% off discount code
  const shippingCost = itemsSubtotal > 200 || itemsSubtotal === 0 ? 0 : 15;
  const grandTotal = itemsSubtotal - discountAmount + shippingCost;

  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'BHENDE15') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Invalid promo code. Try BHENDE15');
      setPromoApplied(false);
    }
  };

  const handleCheckoutSubmit = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setCheckoutComplete(true);
      setTimeout(() => {
        onClearCart();
        setCheckoutComplete(false);
        onClose();
      }, 3500);
    }, 2000);
  };

  const freeShippingThreshold = 200;
  const progressRatio = Math.min((itemsSubtotal / freeShippingThreshold) * 100, 100);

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
            {/* Header - Identical to Contact Drawer */}
            <div className="px-6 py-5 border-b border-neutral-100/80 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2 text-left">
                <ShoppingBag className="w-4 h-4 text-neutral-800 stroke-[1.2]" />
                <h2 className="text-[14px] sm:text-[15px] font-sans font-normal tracking-wide text-neutral-900">
                  Shopping Bag ({cartItems.reduce((acc, curr) => acc + curr.quantity, 0)})
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:opacity-50 transition cursor-pointer"
                aria-label="Close Cart Drawer"
              >
                <X className="w-[18px] h-[18px] text-neutral-800 stroke-[1.2]" />
              </button>
            </div>

            {checkoutComplete ? (
              /* Success Screen */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-12 h-12 bg-[#B58A3D]/10 rounded-full flex items-center justify-center mb-5"
                >
                  <ShieldCheck className="w-5 h-5 text-[#B58A3D] stroke-[1.5]" />
                </motion.div>
                <h3 className="text-[13px] sm:text-[14px] font-sans font-bold uppercase tracking-[0.2em] mb-2 text-neutral-950">
                  Couture Secured
                </h3>
                <p className="text-[12.5px] font-sans text-neutral-500 max-w-xs leading-relaxed mb-6 font-light">
                  Your bespoke selection is reserved. Our atelier styling desk is preparing your custom electronic correspondence and digital invoice.
                </p>
                <div className="bg-[#FAF9F6] p-5 border border-neutral-105 w-full max-w-xs text-left space-y-1">
                  <div className="text-[10px] font-sans uppercase tracking-widest text-[#B58A3D] font-semibold">Estimated Handover</div>
                  <div className="text-[12px] font-sans text-neutral-800 flex items-center gap-2 font-light">
                    <Truck className="w-4 h-4 text-neutral-850 stroke-[1.2]" />
                    Complimentary Premium Shipping
                  </div>
                </div>
              </div>
            ) : (
              /* Cart Content */
              <>
                {/* Free Shipping Bar */}
                {cartItems.length > 0 && (
                  <div className="px-6 py-4.5 bg-white border-b border-neutral-100 text-[11px] font-sans uppercase tracking-[0.12em] text-left">
                    <div className="flex justify-between mb-2 text-neutral-600">
                      <span className="font-light">Shipping Benefit</span>
                      <span className="font-semibold text-neutral-950">
                        {itemsSubtotal >= freeShippingThreshold 
                          ? 'COMPLIMENTARY SHIPPING QUALIFIED' 
                          : `$${freeShippingThreshold - itemsSubtotal} TO COMPLIMENTARY COURIER`
                        }
                      </span>
                    </div>
                    <div className="w-full bg-neutral-50 h-[3px] overflow-hidden">
                      <div 
                        className="h-full bg-neutral-950 transition-all duration-500" 
                        style={{ width: `${progressRatio}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Items List */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-white">
                  {cartItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-16">
                      <ShoppingBag className="w-8 h-8 text-neutral-300 mb-4 stroke-[1]" />
                      <p className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-400 mb-1.5">
                        Your Bag is Empty
                      </p>
                      <p className="text-[12.5px] font-sans text-neutral-500 max-w-xs mb-6 font-light leading-relaxed">
                        Explore AORA's exquisite silk ensembles, signature gold vermeil, and modern couture selections.
                      </p>
                      <button 
                        onClick={onClose}
                        className="w-full py-3 bg-black hover:bg-neutral-900 text-white text-[11px] font-sans uppercase tracking-[0.18em] font-semibold transition cursor-pointer"
                      >
                        Start Browsing
                      </button>
                    </div>
                  ) : (
                    cartItems.map((item) => (
                      <div key={item.id} className="flex gap-4 p-3 bg-white border border-neutral-100/80 group">
                        {/* thumbnail */}
                        <div className="w-16 h-20 bg-neutral-50 overflow-hidden flex-shrink-0 border border-neutral-100/55">
                          <img 
                            src={item.product.image} 
                            alt={item.product.name} 
                            className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* info */}
                        <div className="flex-1 flex flex-col justify-between text-left">
                          <div>
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="text-[12px] font-sans font-medium tracking-wide text-neutral-950 uppercase line-clamp-1">
                                {item.product.name}
                              </h4>
                              <button 
                                onClick={() => onRemoveItem(item.id)}
                                className="text-neutral-400 hover:text-black transition p-0.5 cursor-pointer"
                                title="Remove item"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="text-[11px] font-sans text-neutral-450 flex gap-1.5 flex-wrap mt-0.5 font-light">
                              <span>SIZE: {item.selectedSize}</span>
                              <span className="text-neutral-200">|</span>
                              <span>COLOR: {item.selectedColor}</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-2">
                            {/* Quantity buttons */}
                            <div className="flex items-center border border-neutral-200 bg-white">
                              <button 
                                onClick={() => onUpdateQuantity(item.id, -1)}
                                className="p-1 px-2.5 hover:bg-neutral-50 transition-colors cursor-pointer"
                              >
                                <Minus className="w-[9px] h-[9px] text-neutral-500" />
                              </button>
                              <span className="px-2 text-[11.5px] font-sans text-neutral-900 font-medium">{item.quantity}</span>
                              <button 
                                onClick={() => onUpdateQuantity(item.id, 1)}
                                className="p-1 px-2.5 hover:bg-neutral-50 transition-colors cursor-pointer"
                              >
                                <Plus className="w-[9px] h-[9px] text-neutral-500" />
                              </button>
                            </div>
                            <span className="text-[12.5px] font-sans font-semibold text-neutral-900">
                              ${item.product.price * item.quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer calculations & checkout */}
                {cartItems.length > 0 && (
                  <div className="border-t border-neutral-100 bg-white p-6 space-y-5">
                    {/* Promo Input */}
                    <div className="flex text-xs border border-neutral-200 focus-within:border-neutral-900 transition-colors">
                      <input 
                        type="text" 
                        placeholder="Promo Code" 
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        disabled={promoApplied}
                        className="flex-1 bg-white px-3.5 py-2.5 text-[11px] font-sans tracking-wider focus:outline-none disabled:opacity-60 uppercase text-neutral-900 placeholder-neutral-400 font-light"
                      />
                      <button 
                        onClick={handleApplyPromo}
                        disabled={promoApplied || !promoCode}
                        className="px-6 bg-neutral-950 text-white hover:bg-black transition-colors tracking-widest text-[11px] font-sans uppercase font-semibold disabled:opacity-40 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>

                    {promoApplied && (
                      <p className="text-[11px] text-emerald-700 font-sans tracking-wide">
                        ✓ VIP 15% Atelier savings applied.
                      </p>
                    )}
                    {promoError && (
                      <p className="text-[11px] text-red-650 font-sans tracking-wide">
                        ✗ {promoError}
                      </p>
                    )}

                    {/* Breakdown */}
                    <div className="space-y-2 text-[12.5px] font-sans pt-2 border-t border-neutral-100 text-left text-neutral-600 font-light">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="text-neutral-900 font-normal">${itemsSubtotal.toFixed(2)}</span>
                      </div>
                      {promoApplied && (
                        <div className="flex justify-between text-emerald-700 font-normal">
                          <span>15% Atelier Savings</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Premium Delivery</span>
                        <span className="text-neutral-900 font-normal">{shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}</span>
                      </div>
                      <div className="flex justify-between text-neutral-950 text-[13px] font-bold pt-3 border-t border-neutral-100">
                        <span>Total (Est.)</span>
                        <span>${grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button 
                      onClick={handleCheckoutSubmit}
                      disabled={isCheckingOut}
                      className="w-full bg-black hover:bg-neutral-900 text-white py-3.5 px-4 font-sans text-[11px] sm:text-[12px] font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isCheckingOut ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          Preparing Invoice...
                        </>
                      ) : (
                        <>
                          PROCEED TO CHECKOUT <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                        </>
                      )}
                    </button>

                    <div className="text-center text-[10px] text-neutral-450 font-sans flex items-center justify-center gap-1.5 uppercase tracking-wider font-light">
                      <ShieldCheck className="w-4 h-4 text-neutral-450 stroke-[1.2]" /> Secure Sandbox Checkout Encryption
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
