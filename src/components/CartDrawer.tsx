/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { Product } from '../data';

const formatINR = (price: number) => {
  return '₹ ' + new Intl.NumberFormat('en-IN').format(price);
};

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
            {/* Header - Matches Mockup */}
            <div className="px-6 py-6 border-b border-neutral-100 flex items-center justify-between bg-white select-none">
              <h2 className="text-[14px] sm:text-[15px] font-sans font-bold uppercase tracking-[0.15em] text-neutral-900">
                My Bag ({cartItems.reduce((acc, curr) => acc + curr.quantity, 0)})
              </h2>
              <button
                onClick={onClose}
                className="p-1 hover:opacity-50 transition cursor-pointer"
                aria-label="Close Cart Drawer"
              >
                <X className="w-[18px] h-[18px] text-neutral-800 stroke-[1.5]" />
              </button>
            </div>

            {checkoutComplete ? (
              /* Success Screen */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mb-5"
                >
                  <ShieldCheck className="w-5 h-5 text-neutral-800 stroke-[1.5]" />
                </motion.div>
                <h3 className="text-[13px] sm:text-[14px] font-sans font-bold uppercase tracking-[0.2em] mb-2 text-neutral-950">
                  ORDER COMPLETED
                </h3>
                <p className="text-[12.5px] font-sans text-neutral-500 max-w-xs leading-relaxed mb-6 font-light">
                  Thank you for shopping at AORA. Your order details and billing invoice have been processed.
                </p>
              </div>
            ) : (
              /* Cart Content */
              <>
                {/* Items List */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-white">
                  {cartItems.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-16">
                      <ShoppingBag className="w-8 h-8 text-neutral-300 mb-4 stroke-[1]" />
                      <p className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-400 mb-1.5">
                        Your Bag is Empty
                      </p>
                      <button 
                        onClick={onClose}
                        className="w-full py-3.5 bg-black hover:bg-neutral-900 text-white text-[11px] font-sans uppercase tracking-[0.18em] font-bold transition cursor-pointer mt-4"
                      >
                        Start Browsing
                      </button>
                    </div>
                  ) : (
                    cartItems.map((item) => (
                      <div key={item.id} className="flex gap-5 p-0 bg-white border-0 group">
                        {/* thumbnail */}
                        <div className="w-[84px] h-[105px] bg-neutral-50 overflow-hidden flex-shrink-0 border border-neutral-100">
                          <img 
                            src={item.product.image} 
                            alt={item.product.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* info block matching mockup Image 3 */}
                        <div className="flex-1 flex flex-col justify-between text-left py-0.5">
                          <div className="space-y-3">
                            <h4 className="text-[12px] sm:text-[13px] font-sans font-bold tracking-wider text-neutral-900 uppercase">
                              {item.product.name}
                            </h4>

                            {/* Quantity buttons & Remove row */}
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-4 text-[12px] md:text-[13px] font-sans text-neutral-800">
                                <button 
                                  onClick={() => onUpdateQuantity(item.id, -1)}
                                  className="p-1 hover:opacity-60 transition cursor-pointer font-bold select-none"
                                >
                                  —
                                </button>
                                <span className="font-mono font-medium text-neutral-950 w-3 text-center">{item.quantity}</span>
                                <button 
                                  onClick={() => onUpdateQuantity(item.id, 1)}
                                  className="p-1 hover:opacity-60 transition cursor-pointer font-bold select-none"
                                >
                                  +
                                </button>
                              </div>
                              
                              <button 
                                onClick={() => onRemoveItem(item.id)}
                                className="text-[11px] font-sans text-neutral-450 hover:text-black transition cursor-pointer underline underline-offset-4"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <div className="pt-2">
                            <span className="text-[12px] sm:text-[13px] font-sans font-bold text-neutral-900">
                              {formatINR(item.product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer calculations & checkout */}
                {cartItems.length > 0 && (
                  <div className="border-t border-neutral-100 bg-white p-6 space-y-4">
                    {/* Breakdown */}
                    <div className="flex justify-between items-center text-[12px] sm:text-[13px] font-sans font-bold uppercase tracking-widest text-neutral-900 py-2">
                      <span>TOTAL</span>
                      <span>{formatINR(itemsSubtotal)}</span>
                    </div>

                    {/* Submit Button */}
                    <button 
                      onClick={handleCheckoutSubmit}
                      disabled={isCheckingOut}
                      className="w-full bg-black hover:bg-neutral-900 text-white py-4 px-4 font-sans text-[11px] sm:text-[12px] font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isCheckingOut ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          PROCESSING...
                        </>
                      ) : (
                        "PROCEED TO CHECKOUT"
                      )}
                    </button>

                    <div className="text-center text-[9px] sm:text-[10px] text-neutral-400 font-sans tracking-wide pt-1 leading-normal">
                      Shipping, taxes, and discount codes are calculated at checkout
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
