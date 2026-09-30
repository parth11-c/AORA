/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  HelpCircle, 
  ChevronRight, 
  ChevronLeft, 
  Star, 
  ShieldCheck, 
  Truck, 
  CreditCard,
  Check,
  AlertCircle
} from 'lucide-react';
import { CartItem } from './CartDrawer';
import { Order, OrderStatus } from '../types/account';

// Format price in Indian Rupees
const formatINR = (price: number) => {
  return '₹' + new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(price);
};

interface CheckoutViewProps {
  cartItems: CartItem[];
  user?: { name: string; email: string; uid?: string } | null;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onGoBackHome: () => void;
  onPlaceOrder?: (order: Order) => void;
  onNavigateToAccountOrders?: () => void;
}

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", 
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", 
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

const TESTIMONIALS = [
  {
    name: "Stacey F.",
    date: "June 10, 2022",
    rating: 5,
    title: "Love it",
    comment: "I'm searching for a product that can help me for my hair loss problem. Guess what, this product really helps me to nourish my hair and strengthens my scalp. Makes my hair look so..."
  },
  {
    name: "Elena K.",
    date: "February 13, 2024",
    rating: 5,
    title: "absolutely love this serum!",
    comment: "I've been using it consistently for a week and my skin tone has definitely brightened. It's a perfect match for me, so it absorbs quickly and feels comfortable after application. I have sensitive..."
  },
  {
    name: "Claire M.",
    date: "September 23, 2025",
    rating: 5,
    title: "So easy and comfortable to use.",
    comment: "It got three shades in one, so blending a natural, soft look is super easy for me. The texture is creamy and feels really nice on my skin, not drying at all. I also like that it helps with my..."
  }
];

export function CheckoutView({
  cartItems,
  user,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onGoBackHome,
  onPlaceOrder,
  onNavigateToAccountOrders
}: CheckoutViewProps) {
  // Timer State (10 minutes)
  const [timeLeft, setTimeLeft] = useState(600);
  const [createdOrderId, setCreatedOrderId] = useState<string>('');

  // Form State
  const [email, setEmail] = useState(user?.email || '');
  const [emailNews, setEmailNews] = useState(true);
  const [country, setCountry] = useState('India');
  const [firstName, setFirstName] = useState(user?.name ? user.name.split(' ')[0] : '');
  const [lastName, setLastName] = useState(user?.name && user.name.split(' ').length > 1 ? user.name.split(' ').slice(1).join(' ') : '');
  const [company, setCompany] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [pinCode, setPinCode] = useState('');
  const [phone, setPhone] = useState('');
  const [textNews, setTextNews] = useState(false);

  // Auto-fill logged in user details when available
  useEffect(() => {
    if (user) {
      if (user.email && !email) setEmail(user.email);
      if (user.name) {
        const parts = user.name.split(' ');
        if (!firstName) setFirstName(parts[0] || '');
        if (!lastName && parts.length > 1) setLastName(parts.slice(1).join(' '));
      }
    }
  }, [user]);

  
  // Payment States
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'shoppay'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [useShippingAsBilling, setUseShippingAsBilling] = useState(true);

  // Promo code states
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  // Form Validation / Submit states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderComplete, setIsOrderComplete] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  // Carousel State
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  // Testimonials rotation effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIndex(prev => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')} : ${secs.toString().padStart(2, '0')}`;
  };

  // Math Calculations
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  const discountAmount = subtotal * (discountPercent / 100);
  
  // Check if basic address is complete to calculate shipping
  const isAddressFilled = !!(address.trim() && city.trim() && pinCode.trim() && firstName.trim() && lastName.trim());
  const shippingCost = isAddressFilled ? 0 : null; // null represents "Enter shipping address" message
  const total = subtotal - discountAmount + (shippingCost || 0);

  // Handle Promo Code
  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'BHENDE15') {
      setAppliedPromo('BHENDE15');
      setDiscountPercent(15);
      setPromoError('');
    } else if (code === 'DODO15' || code === 'AORA15') {
      setAppliedPromo(code);
      setDiscountPercent(15);
      setPromoError('');
    } else {
      setPromoError('Enter a valid discount code (Try BHENDE15)');
      setAppliedPromo(null);
      setDiscountPercent(0);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountPercent(0);
    setPromoInput('');
  };

  // Field validations
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!firstName.trim()) errors.firstName = 'First name is required';
    if (!lastName.trim()) errors.lastName = 'Last name is required';
    if (!address.trim()) errors.address = 'Address is required';
    if (!city.trim()) errors.city = 'City is required';
    if (!pinCode.trim()) errors.pinCode = 'PIN code is required';
    if (!phone.trim()) errors.phone = 'Phone number is required';

    if (paymentMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length < 16) {
        errors.cardNumber = 'Enter a valid 16-digit card number';
      }
      if (!cardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        errors.cardExpiry = 'Enter expiry date (MM/YY)';
      }
      if (!cardCvv.trim() || cardCvv.length < 3) {
        errors.cardCvv = 'Enter a valid CVV';
      }
      if (!cardName.trim()) {
        errors.cardName = 'Name on card is required';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to the first error
      const firstError = Object.keys(formErrors)[0];
      const element = document.getElementById(firstError);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);
    const newOrderId = `AT-${Math.floor(10000 + Math.random() * 90000)}`;
    setCreatedOrderId(newOrderId);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsOrderComplete(true);

      const newOrderObj: Order & { userEmail?: string } = {
        id: newOrderId,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        userEmail: user?.email || email,
        status: 'In Atelier Production',
        trackingNumber: `AORA-EXPRESS-${newOrderId.replace('AT-', '')}`,
        carrier: 'AORA Concierge Direct Express',
        estimatedDelivery: '3 - 5 Business Days',
        items: cartItems.map(ci => ({
          id: ci.product.id,
          name: ci.product.name,
          quantity: ci.quantity,
          price: ci.product.price,
          image: ci.product.image,
          selectedSize: ci.selectedSize,
          selectedColor: ci.selectedColor,
          productId: ci.product.id
        })),
        subtotal: subtotal,
        discount: discountAmount,
        shippingFee: shippingCost || 0,
        total: total,
        shippingAddress: {
          id: `addr-${Date.now()}`,
          label: 'Primary Residence',
          recipient: `${firstName} ${lastName}`,
          street: address + (apartment ? `, ${apartment}` : ''),
          city: city,
          state: state,
          zip: pinCode,
          country: country,
          phone: phone,
          isDefault: true
        },
        paymentMethod: paymentMethod === 'card' ? `Credit Card ending in ${cardNumber.slice(-4) || '4242'}` : 'Shop Pay',
        trackingHistory: [
          {
            status: 'In Atelier Production',
            location: 'AORA Atelier Vault, Milan',
            timestamp: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' • Just now',
            description: 'Order placed & entered bespoke tailoring queue.',
            completed: true,
            current: true
          },
          {
            status: 'Quality Inspection',
            location: 'Quality Assurance Lab',
            timestamp: 'Scheduled Next',
            description: 'Pending garment finishing & seam strain test.',
            completed: false
          },
          {
            status: 'Dispatched',
            location: 'Logistics Hub',
            timestamp: 'Pending',
            description: 'Pending priority flight clearance.',
            completed: false
          },
          {
            status: 'Out for Delivery',
            location: 'Destination Delivery Hub',
            timestamp: 'Pending',
            description: 'Pending doorstep dispatch.',
            completed: false
          },
          {
            status: 'Delivered',
            location: `${city}, ${state}`,
            timestamp: 'Pending',
            description: 'Final delivery completion.',
            completed: false
          }
        ]
      };

      if (onPlaceOrder) {
        onPlaceOrder(newOrderObj);
      }
      onClearCart();
    }, 2500);
  };

  if (isOrderComplete) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center py-20 px-6 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white border border-neutral-100 shadow-xl p-8 sm:p-12 text-center"
        >
          <div className="w-16 h-16 bg-neutral-900 text-white rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-8 h-8 stroke-[2.5]" />
          </div>
          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold block mb-2">
            Secure Checkout
          </span>
          <h2 className="text-[20px] font-sans font-bold uppercase tracking-[0.15em] text-neutral-950 mb-3">
            ORDER COMPLETED
          </h2>
          <p className="text-[13px] text-neutral-500 font-light leading-relaxed mb-6">
            Thank you for your purchase! Your payment has been processed successfully. An order confirmation invoice has been sent to <strong className="text-neutral-900 font-normal">{email}</strong>.
          </p>
          <div className="bg-neutral-50 p-4 border border-neutral-100 text-left space-y-2.5 mb-8">
            <div className="flex justify-between text-[11px] font-mono uppercase tracking-wider text-neutral-400">
              <span>Order Reference</span>
              <span className="text-neutral-900 font-bold font-mono">#{createdOrderId || 'AT-98241'}</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono uppercase tracking-wider text-neutral-400">
              <span>Estimated Delivery</span>
              <span className="text-neutral-900 font-medium">3 - 5 Business Days</span>
            </div>
          </div>
          <div className="space-y-3">
            {onNavigateToAccountOrders && (
              <button 
                onClick={onNavigateToAccountOrders}
                className="w-full py-3.5 bg-neutral-950 hover:bg-neutral-900 text-white text-[11px] font-sans font-bold uppercase tracking-[0.2em] transition duration-300 cursor-pointer"
              >
                Track Live Order in Account
              </button>
            )}
            <button 
              onClick={onGoBackHome}
              className="w-full py-3 bg-transparent border border-neutral-300 hover:border-black text-neutral-900 text-[11px] font-sans font-bold uppercase tracking-[0.2em] transition duration-300 cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white font-sans text-neutral-900">
      
      {/* LEFT COLUMN: Scrolls */}
      <div className="w-full lg:w-[58%] lg:overflow-y-auto px-6 py-8 sm:px-12 lg:px-20 xl:px-24 flex flex-col justify-between bg-white">
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-neutral-100 select-none">
            <div className="flex items-center gap-3">
              <button 
                onClick={onGoBackHome}
                className="text-[26px] font-display font-bold tracking-[0.1em] text-neutral-950 hover:opacity-80 transition cursor-pointer"
              >
                AOROS.
              </button>
              <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 border border-amber-200/50 rounded-sm">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-[10px] font-sans font-bold text-amber-800 tracking-wide mt-0.5">+200K Customers</span>
              </div>
            </div>
            <div className="text-[9px] font-sans uppercase tracking-[0.15em] text-neutral-400 mt-2.5 sm:mt-0 font-medium">
              30-Day Guarantee &bull; Secure Checkout &bull; Tracked Shipping
            </div>
          </div>

          {/* Countdown Reservation Box */}
          <div className="mt-6 bg-neutral-50 border border-neutral-100 p-4 flex items-center justify-between">
            <div className="space-y-0.5 text-left">
              <h4 className="text-[12.5px] font-sans font-bold text-neutral-900">Your order is reserved for</h4>
              <p className="text-[11px] text-neutral-400 font-light">Complete your purchase before the timer runs out</p>
            </div>
            <div className="flex items-center gap-3 bg-white px-5 py-2.5 border border-neutral-200/80 rounded-none shadow-sm min-w-[100px] justify-center">
              <span className="font-mono text-[14px] font-bold tracking-widest text-neutral-800 animate-pulse">{formatTimer(timeLeft)}</span>
            </div>
          </div>

          <form onSubmit={handlePayNow} className="mt-8 space-y-8 text-left">
            {/* Express Checkout */}
            <div>
              <span className="text-[10.5px] font-mono tracking-[0.2em] text-neutral-400 uppercase font-medium block text-center mb-3">
                Express checkout
              </span>
              <div className="grid grid-cols-2 gap-3">
                {/* Shop Pay Button */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('shoppay')}
                  className="bg-[#5a31f4] hover:bg-[#4b27d4] text-white py-3.5 px-4 flex items-center justify-center gap-1.5 transition cursor-pointer select-none rounded-[4px]"
                >
                  <span className="text-[12.5px] italic font-light tracking-tight">shop</span>
                  <span className="text-[12.5px] font-bold tracking-tight bg-white text-[#5a31f4] px-1 py-0.25 rounded-[3px]">pay</span>
                </button>
                {/* Google Pay Button */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className="bg-black hover:bg-neutral-900 text-white py-3.5 px-4 flex items-center justify-center gap-2 transition cursor-pointer select-none rounded-[4px]"
                >
                  <svg className="h-[18px] w-auto" viewBox="0 0 61 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.747 12.015c0-1.077-.384-2.11-1.078-2.883-.695-.773-1.637-1.196-2.617-1.196s-1.922.423-2.617 1.196C.741 9.905.357 10.938.357 12.015s.384 2.11 1.078 2.883c.695.773 1.637 1.196 2.617 1.196s1.922-.423 2.617-1.196c.694-.773 1.078-1.806 1.078-2.883m1.442 0c0 1.488-.507 2.91-1.42 3.996C6.85 17.098 5.518 17.674 4.052 17.674s-2.798-.576-3.717-1.663C-.586 14.925-1.092 13.503-1.092 12.015c0-1.487.506-2.91 1.427-3.996.919-1.087 2.251-1.663 3.717-1.663s2.798.576 3.717 1.663c.913 1.086 1.42 2.509 1.42 3.996" fill="#FFF"/>
                    <path d="M12.443 14.28h3.337v1.89h-3.337v1.312h3.945v1.89h-5.387v-9.61h5.31v1.89h-3.868v1.312zM21.283 9.762l-2.457 7.009h-.077l-2.5-7.009h-1.558l3.376 9.176h-1.48l-1.078-2.946-2.81-7.23H21.283z" fill="#FFF"/>
                    <path d="M30.73 12.015c0 1.346-.942 2.39-2.316 2.39h-2.146v-4.78h2.146c1.374 0 2.316 1.044 2.316 2.39m1.48 0c0-2.22-1.603-3.87-3.796-3.87h-3.626v9.61h1.48v-2.87h2.146c2.193 0 3.796-1.65 3.796-3.87" fill="#FFF"/>
                    <path d="M37.893 12.72c-.886.082-1.785.454-1.785 1.464 0 .804.704 1.155 1.418 1.155.803 0 1.558-.516 1.83-1.28.056-.144.093-.298.093-.453v-.886H37.893zm.056-1.392h3.518v3.082c0 2.052-1.558 3.124-3.536 3.124-1.848 0-3.357-1.124-3.695-2.732h1.464c.263.856 1.127 1.392 2.231 1.392 1.258 0 2.056-.701 2.056-2.113v-.392c-.45.742-1.37 1.186-2.348 1.186-1.922 0-3.528-1.526-3.528-3.794s1.606-3.794 3.528-3.794c.977 0 1.898.443 2.348 1.186v-.939h1.43v5.278h-1.48v-1.186h-.018z" fill="#FFF"/>
                    <path d="M49.654 9.762l-3.376 9.176h-1.48l1.277-3.33-.263-.733-3.155-5.113h1.597l1.922 3.866.038.077.038-.077 1.902-3.866h1.5z" fill="#FFF"/>
                  </svg>
                </button>
              </div>
              <div className="relative flex items-center justify-center my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-100"></div>
                </div>
                <span className="relative px-4 bg-white text-[11px] font-mono uppercase tracking-[0.25em] text-neutral-300">
                  OR
                </span>
              </div>
            </div>

            {/* Contact Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-sans font-bold uppercase tracking-wider text-neutral-900">
                  Contact
                </h3>
                <button type="button" className="text-[11.5px] text-[#B58A3D] hover:underline transition">
                  Sign in
                </button>
              </div>
              
              <div className="space-y-1">
                <div className="relative">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }));
                    }}
                    placeholder="Email"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.email ? 'border-red-500 focus:border-red-500' : 'border-neutral-250/70 focus:border-neutral-900'
                    } focus:outline-none text-[13px] transition-[border-color] duration-200 pr-10`}
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-300">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                </div>
                {formErrors.email && (
                  <p className="text-[11px] text-red-500 flex items-center gap-1 mt-1 font-sans">
                    <AlertCircle className="w-3 h-3" /> {formErrors.email}
                  </p>
                )}
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={emailNews}
                  onChange={(e) => setEmailNews(e.target.checked)}
                  className="w-[15px] h-[15px] accent-neutral-900 border-neutral-300 rounded-sm"
                />
                <span className="text-[12px] text-neutral-600 font-light">Email me with news and offers</span>
              </label>
            </div>

            {/* Delivery Section */}
            <div className="space-y-4 pt-2">
              <h3 className="text-[15px] font-sans font-bold uppercase tracking-wider text-neutral-900">
                Delivery
              </h3>

              {/* Country Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">Country/Region</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px]"
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Singapore">Singapore</option>
                </select>
              </div>

              {/* First Name / Last Name Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <input
                    id="firstName"
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (formErrors.firstName) setFormErrors(prev => ({ ...prev, firstName: '' }));
                    }}
                    placeholder="First name"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.firstName ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  {formErrors.firstName && (
                    <p className="text-[11px] text-red-500 font-sans">{formErrors.firstName}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <input
                    id="lastName"
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (formErrors.lastName) setFormErrors(prev => ({ ...prev, lastName: '' }));
                    }}
                    placeholder="Last name"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.lastName ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  {formErrors.lastName && (
                    <p className="text-[11px] text-red-500 font-sans">{formErrors.lastName}</p>
                  )}
                </div>
              </div>

              {/* Company */}
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company (optional)"
                className="w-full px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px]"
              />

              {/* Address */}
              <div className="space-y-1">
                <div className="relative">
                  <input
                    id="address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (formErrors.address) setFormErrors(prev => ({ ...prev, address: '' }));
                    }}
                    placeholder="Address"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.address ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                {formErrors.address && (
                  <p className="text-[11px] text-red-500 font-sans">{formErrors.address}</p>
                )}
              </div>

              {/* Apartment / Suite */}
              <input
                type="text"
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                placeholder="Apartment, suite, etc. (optional)"
                className="w-full px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px]"
              />

              {/* City / State / PIN Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <input
                    id="city"
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (formErrors.city) setFormErrors(prev => ({ ...prev, city: '' }));
                    }}
                    placeholder="City"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.city ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  {formErrors.city && (
                    <p className="text-[11px] text-red-500 font-sans">{formErrors.city}</p>
                  )}
                </div>

                <div className="space-y-1">
                  {country === 'India' ? (
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px] h-[46px]"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="State / Province"
                      className="w-full px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px]"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <input
                    id="pinCode"
                    type="text"
                    value={pinCode}
                    onChange={(e) => {
                      setPinCode(e.target.value);
                      if (formErrors.pinCode) setFormErrors(prev => ({ ...prev, pinCode: '' }));
                    }}
                    placeholder="PIN code"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.pinCode ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  {formErrors.pinCode && (
                    <p className="text-[11px] text-red-500 font-sans">{formErrors.pinCode}</p>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <div className="relative">
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (formErrors.phone) setFormErrors(prev => ({ ...prev, phone: '' }));
                    }}
                    placeholder="Phone"
                    className={`w-full px-4 py-3 bg-white border ${
                      formErrors.phone ? 'border-red-500' : 'border-neutral-250/70'
                    } focus:border-neutral-900 focus:outline-none text-[13px] transition`}
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-300">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                </div>
                {formErrors.phone && (
                  <p className="text-[11px] text-red-500 font-sans">{formErrors.phone}</p>
                )}
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={textNews}
                  onChange={(e) => setTextNews(e.target.checked)}
                  className="w-[15px] h-[15px] accent-neutral-900 border-neutral-300 rounded-sm"
                />
                <span className="text-[12px] text-neutral-600 font-light">Text me with news and offers</span>
              </label>
            </div>

            {/* Shipping Method Section */}
            <div className="space-y-4 pt-2">
              <h3 className="text-[15px] font-sans font-bold uppercase tracking-wider text-neutral-900">
                Shipping method
              </h3>
              
              <div className="bg-neutral-50/50 p-4 border border-neutral-150 flex items-center justify-between">
                <span className="text-[12.5px] text-neutral-700 font-normal leading-relaxed">
                  {country === 'India' 
                    ? "Express Courier (Duties included, no extra fees)" 
                    : "International Air (Duties may apply at destination)"
                  }
                </span>
                <span className="text-[12.5px] font-sans font-bold text-neutral-900">
                  {isAddressFilled ? "Free" : "Calculated next"}
                </span>
              </div>
            </div>

            {/* Payment Section */}
            <div className="space-y-4 pt-2">
              <div>
                <h3 className="text-[15px] font-sans font-bold uppercase tracking-wider text-neutral-900">
                  Payment
                </h3>
                <p className="text-[11px] text-neutral-400 font-light">All transactions are secure and encrypted.</p>
              </div>

              <div className="border border-neutral-200 overflow-hidden bg-white">
                {/* Credit Card Row */}
                <div 
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 border-b border-neutral-200 cursor-pointer transition-colors ${
                    paymentMethod === 'card' ? 'bg-[#F9F7FF]/50' : 'hover:bg-neutral-50/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="w-[16px] h-[16px] accent-[#5a31f4]"
                      />
                      <span className="text-[13px] font-bold text-neutral-900">Credit card</span>
                    </label>
                    
                    <div className="flex items-center gap-1.5 opacity-90">
                      <span className="text-[9px] font-bold bg-blue-600 text-white px-1 py-0.5 rounded-[2px] leading-none uppercase font-mono">Visa</span>
                      <span className="text-[9px] font-bold bg-amber-600 text-white px-1 py-0.5 rounded-[2px] leading-none uppercase font-mono">MC</span>
                      <span className="text-[9px] font-bold bg-cyan-700 text-white px-1 py-0.5 rounded-[2px] leading-none uppercase font-mono">Amex</span>
                      <span className="text-[10px] text-neutral-400 font-mono">+5</span>
                    </div>
                  </div>

                  {/* Expanded Card Fields */}
                  {paymentMethod === 'card' && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="mt-4 pt-4 border-t border-neutral-100 space-y-3.5 overflow-hidden text-left"
                    >
                      {/* Card Number */}
                      <div className="space-y-1">
                        <div className="relative">
                          <input
                            id="cardNumber"
                            type="text"
                            value={cardNumber}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                              setCardNumber(v.substring(0, 19));
                              if (formErrors.cardNumber) setFormErrors(prev => ({ ...prev, cardNumber: '' }));
                            }}
                            placeholder="Card number"
                            className={`w-full px-4 py-3 bg-white border ${
                              formErrors.cardNumber ? 'border-red-500' : 'border-neutral-250/70'
                            } focus:border-[#5a31f4] focus:outline-none text-[13px] transition`}
                          />
                          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-350">
                            <Lock className="w-4 h-4" />
                          </div>
                        </div>
                        {formErrors.cardNumber && (
                          <p className="text-[11px] text-red-500 font-sans">{formErrors.cardNumber}</p>
                        )}
                      </div>

                      {/* Expiry / Security Code Row */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <input
                            id="cardExpiry"
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => {
                              let v = e.target.value.replace(/\s?/g, '');
                              if (v.length === 2 && !v.includes('/')) {
                                v = v + '/';
                              }
                              setCardExpiry(v.substring(0, 5));
                              if (formErrors.cardExpiry) setFormErrors(prev => ({ ...prev, cardExpiry: '' }));
                            }}
                            placeholder="Expiration date (MM / YY)"
                            className={`w-full px-4 py-3 bg-white border ${
                              formErrors.cardExpiry ? 'border-red-500' : 'border-neutral-250/70'
                            } focus:border-[#5a31f4] focus:outline-none text-[13px] transition`}
                          />
                          {formErrors.cardExpiry && (
                            <p className="text-[11px] text-red-500 font-sans">{formErrors.cardExpiry}</p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="relative">
                            <input
                              id="cardCvv"
                              type="password"
                              value={cardCvv}
                              onChange={(e) => {
                                setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4));
                                if (formErrors.cardCvv) setFormErrors(prev => ({ ...prev, cardCvv: '' }));
                              }}
                              placeholder="Security code"
                              className={`w-full px-4 py-3 bg-white border ${
                                formErrors.cardCvv ? 'border-red-500' : 'border-neutral-250/70'
                              } focus:border-[#5a31f4] focus:outline-none text-[13px] transition`}
                          />
                            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-350">
                              <HelpCircle className="w-4 h-4" />
                            </div>
                          </div>
                          {formErrors.cardCvv && (
                            <p className="text-[11px] text-red-500 font-sans">{formErrors.cardCvv}</p>
                          )}
                        </div>
                      </div>

                      {/* Name on Card */}
                      <div className="space-y-1">
                        <input
                          id="cardName"
                          type="text"
                          value={cardName}
                          onChange={(e) => {
                            setCardName(e.target.value);
                            if (formErrors.cardName) setFormErrors(prev => ({ ...prev, cardName: '' }));
                          }}
                          placeholder="Name on card"
                          className={`w-full px-4 py-3 bg-white border ${
                            formErrors.cardName ? 'border-red-500' : 'border-neutral-250/70'
                          } focus:border-[#5a31f4] focus:outline-none text-[13px] transition`}
                        />
                        {formErrors.cardName && (
                          <p className="text-[11px] text-red-500 font-sans">{formErrors.cardName}</p>
                        )}
                      </div>

                      <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
                        <input
                          type="checkbox"
                          checked={useShippingAsBilling}
                          onChange={(e) => setUseShippingAsBilling(e.target.checked)}
                          className="w-[15px] h-[15px] accent-neutral-900 border-neutral-300 rounded-sm"
                        />
                        <span className="text-[12px] text-neutral-600 font-light">Use shipping address as billing address</span>
                      </label>
                    </motion.div>
                  )}
                </div>

                {/* Shop Pay Row */}
                <div 
                  onClick={() => setPaymentMethod('shoppay')}
                  className={`p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'shoppay' ? 'bg-[#F9F7FF]/50' : 'hover:bg-neutral-50/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'shoppay'}
                        onChange={() => setPaymentMethod('shoppay')}
                        className="w-[16px] h-[16px] accent-[#5a31f4]"
                      />
                      <span className="text-[13px] font-bold text-neutral-900">
                        Shop Pay <span className="text-neutral-450 font-normal">&bull; Pay in full or in installments</span>
                      </span>
                    </label>
                    
                    <span className="text-[12.5px] italic font-light tracking-tight text-[#5a31f4] font-bold">shop pay</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pay Now Button */}
            <div className="space-y-4 pt-2">
              <p className="text-[11px] text-neutral-400 font-light leading-relaxed">
                By paying, you agree to create a Shop account subject to Shop's <a href="#" className="underline text-neutral-600 hover:text-neutral-950">Terms</a> and <a href="#" className="underline text-neutral-600 hover:text-neutral-950">Privacy Policy</a>.
              </p>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-black hover:bg-neutral-900 text-white py-4 px-6 font-sans text-[12px] font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-2.5 transition duration-300 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    PROCESSING PAYMENT...
                  </>
                ) : (
                  "Pay now"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-16 pt-8 border-t border-neutral-100 flex flex-wrap gap-x-6 gap-y-2.5 text-[11px] font-sans text-neutral-400 font-medium tracking-wide">
          <a href="#" className="hover:text-neutral-900 underline underline-offset-4 transition">Refund policy</a>
          <a href="#" className="hover:text-neutral-900 underline underline-offset-4 transition">Shipping policy</a>
          <a href="#" className="hover:text-neutral-900 underline underline-offset-4 transition">Privacy policy</a>
          <a href="#" className="hover:text-neutral-900 underline underline-offset-4 transition">Terms of service</a>
          <a href="#" className="hover:text-neutral-900 underline underline-offset-4 transition">Contact</a>
        </div>
      </div>

      {/* RIGHT COLUMN: Fixed / Sticky */}
      <div className="w-full lg:w-[42%] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-neutral-50/70 border-t lg:border-t-0 lg:border-l border-neutral-200/70 px-6 py-8 sm:px-12 lg:px-16 flex flex-col justify-between">
        
        {/* Upper Segment: Items list, calculations, values */}
        <div className="space-y-8">
          {/* Cart Items List */}
          <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-1.5 justify-between">
                <div className="flex items-center gap-4">
                  {/* Thumbnail with Badge */}
                  <div className="relative w-16 h-20 bg-white border border-neutral-200 overflow-visible flex-shrink-0">
                    <img 
                      src={item.product.image} 
                      alt={item.product.name} 
                      className="w-full h-full object-cover" 
                    />
                    <span className="absolute -top-2 -right-2 bg-neutral-900 text-white text-[9.5px] w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono shadow-sm">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="text-left space-y-1">
                    <h4 className="text-[12px] font-sans font-bold tracking-wider text-neutral-900 uppercase">
                      {item.product.name}
                    </h4>
                    <p className="text-[10.5px] text-neutral-450 uppercase font-light">
                      {item.selectedSize} / {item.selectedColor}
                    </p>
                  </div>
                </div>
                
                <span className="text-[12.5px] font-sans font-bold text-neutral-950">
                  {formatINR(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Code Input */}
          <div className="pt-2 border-t border-neutral-200/60">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value);
                  if (promoError) setPromoError('');
                }}
                disabled={appliedPromo !== null}
                placeholder="Discount code or gift card"
                className="flex-1 px-4 py-3 bg-white border border-neutral-250/70 focus:border-neutral-900 focus:outline-none text-[13px] h-[46px]"
              />
              {appliedPromo ? (
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="px-5 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-[11px] font-sans font-bold uppercase tracking-wider transition h-[46px] cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-5 bg-neutral-900 hover:bg-black text-white text-[11px] font-sans font-bold uppercase tracking-wider transition h-[46px] cursor-pointer"
                >
                  Apply
                </button>
              )}
            </div>
            
            {appliedPromo && (
              <p className="text-[11px] text-green-600 font-sans mt-1.5 flex items-center gap-1">
                ✓ Promo code <strong className="font-bold">{appliedPromo}</strong> applied successfully (15% Off).
              </p>
            )}
            {promoError && (
              <p className="text-[11px] text-red-500 font-sans mt-1.5">{promoError}</p>
            )}
          </div>

          {/* Calculations Breakdown */}
          <div className="space-y-3 pt-6 border-t border-neutral-200/60 text-left">
            <div className="flex justify-between text-[13px] text-neutral-600 font-light">
              <span>Subtotal</span>
              <span className="text-neutral-950 font-normal">{formatINR(subtotal)}</span>
            </div>
            
            {discountAmount > 0 && (
              <div className="flex justify-between text-[13px] text-green-600 font-light">
                <span>Discount (15%)</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-[13px] text-neutral-600 font-light items-center">
              <span className="flex items-center gap-1.5">
                Shipping 
                <HelpCircle className="w-3.5 h-3.5 text-neutral-450 stroke-[1.5]" />
              </span>
              <span className={shippingCost === null ? "text-[11.5px] text-neutral-400 font-light italic" : "text-neutral-950 font-normal"}>
                {shippingCost === null ? "Enter shipping address" : "Free"}
              </span>
            </div>

            <div className="flex justify-between items-baseline pt-4 border-t border-neutral-200/60 font-sans text-neutral-900">
              <span className="text-[15px] font-bold uppercase">Total</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[10px] font-mono tracking-wider text-neutral-400">INR</span>
                <span className="text-[20px] font-sans font-bold tracking-tight">
                  {formatINR(total)}
                </span>
              </div>
            </div>
          </div>

          {/* Value propositions */}
          <div className="space-y-3 pt-2 text-left">
            {/* Value Card 1 */}
            <div className="flex gap-4 p-4 bg-white border border-neutral-100/90 shadow-sm rounded-none">
              <div className="w-10 h-10 bg-neutral-50 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5 text-neutral-700 stroke-[1.5]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[11px] sm:text-[11.5px] font-sans font-bold uppercase tracking-wider text-neutral-950">
                  Fast & Secure Shipping
                </h4>
                <p className="text-[11px] text-neutral-400 leading-normal font-light">
                  All products are shipped directly from Korea with package insurance and delivered to your doorstep.
                </p>
              </div>
            </div>

            {/* Value Card 2 */}
            <div className="flex gap-4 p-4 bg-white border border-neutral-100/90 shadow-sm rounded-none">
              <div className="w-10 h-10 bg-neutral-50 rounded-full flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5 text-neutral-700 stroke-[1.5]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[11px] sm:text-[11.5px] font-sans font-bold uppercase tracking-wider text-neutral-950">
                  Trusted by +200K K-Beauty Lovers
                </h4>
                <p className="text-[11px] text-neutral-400 leading-normal font-light">
                  Join a global community enjoying authentic skincare direct from Korea.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Segment: Testimonial review carousel */}
        <div className="mt-12 pt-8 border-t border-neutral-200/60 text-left">
          <div className="bg-white border border-neutral-100/90 p-6 shadow-sm relative min-h-[170px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIndex}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-3 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-sans text-neutral-450 mb-1">
                    <span className="font-bold text-neutral-900">{TESTIMONIALS[testimonialIndex].name}</span>
                    <span>{TESTIMONIALS[testimonialIndex].date}</span>
                  </div>

                  <div className="flex gap-0.5 mb-2.5">
                    {Array.from({ length: TESTIMONIALS[testimonialIndex].rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <h5 className="text-[12.5px] font-sans font-bold uppercase tracking-wide text-neutral-900 mb-1.5">
                    {TESTIMONIALS[testimonialIndex].title}
                  </h5>

                  <p className="text-[11.5px] text-neutral-500 leading-relaxed font-light font-sans italic">
                    "{TESTIMONIALS[testimonialIndex].comment}"
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Testimonials controls */}
            <div className="flex items-center justify-end gap-1.5 mt-4 pt-4 border-t border-neutral-50/50">
              <button 
                type="button"
                onClick={() => setTestimonialIndex(prev => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                className="p-1 hover:bg-neutral-50 rounded-full transition cursor-pointer"
                aria-label="Previous Review"
              >
                <ChevronLeft className="w-4 h-4 text-neutral-500" />
              </button>
              <div className="flex gap-1.5 px-1.5 select-none">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTestimonialIndex(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                      i === testimonialIndex ? 'bg-neutral-800 w-3' : 'bg-neutral-200 hover:bg-neutral-300'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
              <button 
                type="button"
                onClick={() => setTestimonialIndex(prev => (prev + 1) % TESTIMONIALS.length)}
                className="p-1 hover:bg-neutral-50 rounded-full transition cursor-pointer"
                aria-label="Next Review"
              >
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
