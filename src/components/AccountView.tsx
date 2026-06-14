/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Mail, 
  Lock, 
  LogOut, 
  ShoppingBag, 
  Heart, 
  Check, 
  ChevronRight, 
  CreditCard, 
  MapPin, 
  Ruler, 
  Sliders, 
  Package, 
  Truck, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Smartphone,
  Edit2
} from 'lucide-react';
import { Product } from '../data';

interface UserProfile {
  name: string;
  email: string;
}

interface AccountViewProps {
  user: UserProfile | null;
  onLogin: (email: string, name?: string) => void;
  onLogout: () => void;
  onGoHome: () => void;
  wishlist: Product[];
  onOpenWishlist: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

type TabType = 'dashboard' | 'history' | 'addresses' | 'payment' | 'sizer' | 'settings';

export function AccountView({
  user,
  onLogin,
  onLogout,
  onGoHome,
  wishlist,
  onOpenWishlist,
  cartCount,
  onOpenCart
}: AccountViewProps) {
  const [currentForm, setCurrentForm] = useState<'login' | 'signup' | 'forgot'>('login');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Form input states
  const [email, setEmail] = useState('parthbhende11@gmail.com');
  const [password, setPassword] = useState('********');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [errors, setErrors] = useState<string | null>(null);
  
  // UI states
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Profile Edit fields
  const [profName, setProfName] = useState(user ? user.name : 'Parth');
  const [profEmail, setProfEmail] = useState(user ? user.email : 'parthbhende11@gmail.com');
  const [profPhone, setProfPhone] = useState('+91 98765 43210');
  const [isProfEditing, setIsProfEditing] = useState(false);

  // Address states
  const [addresses, setAddresses] = useState([
    {
      id: '1',
      label: 'Primary Residence (Mumbai)',
      recipient: 'Parth Bhende',
      street: 'Flat 402, Elite Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zip: '400050',
      country: 'India',
      isDefault: true
    },
    {
      id: '2',
      label: 'Design Studio (New York)',
      recipient: 'Parth Bhende c/o Atelier',
      street: 'Soho Loft Suites, 482 Broadway',
      city: 'New York',
      state: 'NY',
      zip: '10013',
      country: 'USA',
      isDefault: false
    }
  ]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: '',
    recipient: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India'
  });

  // Credit Cards state
  const [cards, setCards] = useState([
    {
      id: '1',
      brand: 'AMEX CENTURION',
      last4: '0007',
      expiry: '12/32',
      holder: 'PARTH BHENDE',
      color: 'bg-gradient-to-tr from-neutral-900 to-neutral-805 border border-neutral-700',
      isDefault: true
    },
    {
      id: '2',
      brand: 'VISA SIGNATURE',
      last4: '4111',
      expiry: '09/29',
      holder: 'PARTH BHENDE',
      color: 'bg-gradient-to-tr from-[#9B773C] to-[#C9A66B] border border-[#B58A3D]/40',
      isDefault: false
    }
  ]);
  const [showCardForm, setShowCardForm] = useState(false);
  const [newCard, setNewCard] = useState({
    brand: 'VISA',
    number: '',
    expiry: '',
    holder: ''
  });

  // Customized sizing states
  const [sizerProfile, setSizerProfile] = useState({
    chest: '38 inches (Medium)',
    waist: '32 inches',
    height: '180 cm',
    wrist: '17.5 cm (Standard Band)',
    ringSize: '9 US',
    preferredFit: 'Architectural / Structured'
  });
  const [isSizerSaving, setIsSizerSaving] = useState(false);

  // Handle Mock Login
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrors('Email address is required.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const computedName = email.split('@')[0];
      const capitalized = computedName.charAt(0).toUpperCase() + computedName.slice(1);
      setProfName(capitalized);
      setProfEmail(email);
      onLogin(email, capitalized);
    }, 1000);
  };

  // Handle Mock Signup
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !email) {
      setErrors('First name and email are mandatory.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setProfName(firstName);
      setProfEmail(email);
      onLogin(email, firstName);
    }, 1100);
  };

  // Handle Mock Forgot Password
  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrors('Please enter your registered email address.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 850);
  };

  // Create mock order list
  const mockOrders = [
    {
      id: 'AT-8194',
      date: 'June 10, 2026',
      total: 5120.00,
      status: 'In Atelier Production',
      statusColor: 'bg-amber-100/85 text-amber-900 border-amber-300',
      tracking: 'TAM-CENT-94019-IN',
      shipmentMethod: 'White-Glove Courier Delivery',
      items: [
        { name: 'Architectural Pleated Coat', qnty: 1, price: 3400.00, size: 'M', material: 'Raw Cashmere Blend' },
        { name: 'Geometric Solid Gold T-Bar Chain', qnty: 1, price: 1720.00, size: '7.5"', material: '18k Recycled Solid Gold' }
      ]
    },
    {
      id: 'AT-29381',
      date: 'April 14, 2026',
      total: 1250.00,
      status: 'Dispatched & Hand-delivered',
      statusColor: 'bg-emerald-100/85 text-emerald-900 border-emerald-300',
      tracking: 'DHL-EXPRESS-48194',
      shipmentMethod: 'Express Carbon-Neutral Air Freight',
      items: [
        { name: 'Aria Silk Blouse', qnty: 2, price: 450.00, size: 'S', material: 'Italian-Washed Silk' },
        { name: 'Couture Suede Belt Accent', qnty: 1, price: 350.00, size: '85cm', material: 'Calf Suede Gold Buckle' }
      ]
    },
    {
      id: 'AT-10294',
      date: 'February 12, 2026',
      total: 295.00,
      status: 'Delivered',
      statusColor: 'bg-neutral-100 text-neutral-800 border-neutral-300',
      tracking: 'MOCK-FEDEX-2918',
      shipmentMethod: 'Standard Ground Shipping',
      items: [
        { name: 'T-Bar Signature Minimal Ring', qnty: 1, price: 295.00, size: '9 US', material: 'Vermeil Accent' }
      ]
    }
  ];

  // Address logic
  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.recipient || !newAddr.street || !newAddr.city || !newAddr.zip) return;
    const addObj = {
      id: Date.now().toString(),
      ...newAddr,
      isDefault: addresses.length === 0
    };
    setAddresses([...addresses, addObj]);
    setNewAddr({ label: '', recipient: '', street: '', city: '', state: '', zip: '', country: 'India' });
    setShowAddressForm(false);
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
  };

  const handleDeleteAddress = (id: string) => {
    setAddresses(addresses.filter(a => a.id !== id));
  };

  // Payment Logic
  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCard.number || !newCard.expiry || !newCard.holder) return;
    const last4 = newCard.number.slice(-4) || '1111';
    const cardObj = {
      id: Date.now().toString(),
      brand: `${newCard.brand.toUpperCase()} ACCENT`,
      last4,
      expiry: newCard.expiry,
      holder: newCard.holder.toUpperCase(),
      color: 'bg-gradient-to-tr from-neutral-900 via-[#1C1A17] to-neutral-805 border border-neutral-700',
      isDefault: cards.length === 0
    };
    setCards([...cards, cardObj]);
    setNewCard({ brand: 'VISA', number: '', expiry: '', holder: '' });
    setShowCardForm(false);
  };

  const handleDeleteCard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  return (
    <div className="w-full min-h-[calc(100vh-80px)] mt-16 bg-[#FAF9F6] animate-fade-in text-neutral-800">
      
      {!user ? (
        /* ==================== 1. UNAUTHENTICATED: SPLIT SCREEN PORTRAIT & FORMS ==================== */
        <div className="flex w-full min-h-[calc(100vh-80px)]">
          {/* LEFT COLUMN: GORGEOUS HIGH-END COUTURE MODEL PORTRAIT */}
          <div className="hidden lg:block lg:w-1/2 relative bg-[#E1DDD5] overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=1200" 
                alt="Atelier Jewelry Model" 
                className="w-full h-full object-cover brightness-[0.93] contrast-[1.02] saturate-[0.98]"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-neutral-900/5 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/45 via-transparent to-black/20" />
            </div>

            {/* Dynamic decorative branding credentials in margin */}
            <div className="absolute bottom-12 left-12 right-12 z-10 flex justify-between items-end text-white select-none">
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-[0.35em] text-[#B58A3D] font-bold block">EDITORIAL INSPIRATION</span>
                <h4 className="font-display font-light text-2xl tracking-[0.1em] uppercase leading-none">
                  THE BRIGHT ATELIER
                </h4>
                <p className="text-[11px] font-sans font-light text-neutral-350 tracking-wider">
                  Featuring 18-karat recycled solid gold vermeil accents.
                </p>
              </div>
              <span className="text-[8px] font-mono text-neutral-300 tracking-[0.2em] uppercase">PAGE REF / 047</span>
            </div>
          </div>

          {/* RIGHT COLUMN: REFINED ELEGANT ATELIER SIGNIN / SIGNUP FORMS */}
          <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 xl:p-24 bg-[#FAF9F6]">
            <div className="w-full max-w-md space-y-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentForm}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-8"
                >
                  {/* LOGIN STATE */}
                  {currentForm === 'login' && (
                    <form onSubmit={handleSignIn} className="space-y-8">
                      <div className="space-y-2 text-center lg:text-left">
                        <h2 className="font-display font-light text-3xl sm:text-4xl text-neutral-900 tracking-[0.25em] uppercase">
                          SIGN IN
                        </h2>
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light">
                          Secure connection requested to access personalized sizing, purchase archives, and shipping maps.
                        </p>
                      </div>

                      {errors && (
                        <div className="text-[11px] font-mono text-red-650 bg-red-550/10 p-3 border border-red-200 text-center tracking-wide">
                          {errors}
                        </div>
                      )}

                      <div className="space-y-6">
                        <div className="space-y-1 font-sans text-neutral-700">
                          <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                            ENTER EMAIL ID *
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2.5 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide"
                          />
                        </div>

                        <div className="space-y-1 font-sans text-neutral-700">
                          <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                            ENTER PASSWORD *
                          </label>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2.5 text-xs text-neutral-900 focus:outline-none transition-colors tracking-widest"
                          />
                        </div>

                        <div className="text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setErrors(null);
                              setCurrentForm('forgot');
                            }}
                            className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 underline uppercase transition"
                          >
                            FORGOT PASSWORD?
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] uppercase hover:bg-neutral-850 active:bg-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isLoading ? 'SIGNING IN...' : 'LOG IN'}
                      </button>

                      <div className="border-t border-neutral-200 mt-8 pt-8 space-y-4">
                        <div className="space-y-1 text-center font-sans">
                          <p className="text-[11px] font-mono tracking-wider text-neutral-500">Don't have an account?</p>
                          <p className="text-xs text-neutral-500 font-light leading-relaxed">
                            Unlock interactive fitting advisors, check orders live, and streamline checkouts.
                          </p>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setErrors(null);
                            setCurrentForm('signup');
                          }}
                          className="w-full py-3.5 bg-transparent border border-neutral-900 hover:bg-neutral-950 hover:text-white text-neutral-900 font-sans text-[11px] font-bold tracking-[0.2em] uppercase transition duration-300 cursor-pointer"
                        >
                          CREATE AN ACCOUNT
                        </button>
                      </div>
                    </form>
                  )}

                  {/* SIGN UP STATE */}
                  {currentForm === 'signup' && (
                    <form onSubmit={handleSignUp} className="space-y-6">
                      <div className="space-y-2 text-center lg:text-left">
                        <h2 className="font-display font-light text-3xl sm:text-4xl text-neutral-900 tracking-[0.25em] uppercase">
                          CREATE AN ACCOUNT
                        </h2>
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light">
                          Register with our private atelier network to unlock bespoke fitting profiles and track orders instantly.
                        </p>
                      </div>

                      {errors && (
                        <div className="text-[11px] font-mono text-red-650 bg-red-50 p-3 border border-red-200 text-center tracking-wide">
                          {errors}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1 font-sans">
                          <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                            FIRST NAME *
                          </label>
                          <input
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="e.g. Parth"
                            className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide placeholder:text-neutral-300"
                          />
                        </div>
                        <div className="space-y-1 font-sans">
                          <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                            LAST NAME
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="e.g. Bhende"
                            className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide placeholder:text-neutral-300"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 font-sans">
                        <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                          ENTER EMAIL ID *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. user@example.com"
                          className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide placeholder:text-neutral-300"
                        />
                      </div>

                      <div className="space-y-1 font-sans">
                        <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                          CHOOSE SECURE PASSWORD *
                        </label>
                        <input
                          type="password"
                          required
                          className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-widest"
                        />
                      </div>

                      <div className="flex items-start gap-2.5 pt-1 text-left font-sans text-neutral-500">
                        <input 
                          type="checkbox" 
                          required 
                          id="terms-check" 
                          className="mt-0.5 border-neutral-300 text-neutral-950 focus:ring-transparent h-3.5 w-3.5 cursor-pointer accent-neutral-850"
                        />
                        <label htmlFor="terms-check" className="text-[10.5px] leading-relaxed cursor-pointer font-light">
                          I pledge to respect the luxury atelier charter, privacy rules, and terms of use of the AORA couture archive catalog.
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 mt-2 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] uppercase hover:bg-neutral-850 active:bg-neutral-900 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isLoading ? 'CREATING SPECIFICATION...' : 'CREATE ACCOUNT'}
                      </button>

                      <div className="text-center pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setErrors(null);
                            setCurrentForm('login');
                          }}
                          className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition"
                        >
                          ALREADY REGISTERED? LOG IN here.
                        </button>
                      </div>
                    </form>
                  )}

                  {/* FORGOT PASSWORD STATE */}
                  {currentForm === 'forgot' && (
                    <form onSubmit={handleForgot} className="space-y-6">
                      <div className="space-y-2 text-center lg:text-left">
                        <h2 className="font-display font-light text-3xl sm:text-4xl text-neutral-900 tracking-[0.25em] uppercase">
                          FORGOT PASSWORD?
                        </h2>
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light">
                          Provide your registered email. Our dispatch handlers will submit credentials modification instructions instructions directly to your email coordinates.
                        </p>
                      </div>

                      {isSubmitted ? (
                        <div className="space-y-6 text-center py-6">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-250/50 flex items-center justify-center mx-auto text-emerald-600">
                            <Check className="w-5 h-5 stroke-[2]" />
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-neutral-900 uppercase tracking-[0.1em]">PASSWORD RESET TRANSMITTED</p>
                            <p className="text-[11px] text-neutral-500 font-light leading-relaxed max-w-xs mx-auto">
                              A secure entry coordinate change path has been registered and sent to **{email}**. Please search your inbox.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsSubmitted(false);
                              setCurrentForm('login');
                            }}
                            className="px-6 py-2 bg-neutral-950 text-white text-[9px] font-mono tracking-widest uppercase hover:bg-neutral-905 transition"
                          >
                            RETURN TO SIGN IN
                          </button>
                        </div>
                      ) : (
                        <>
                          {errors && (
                            <div className="text-[11px] font-mono text-red-650 bg-red-50 p-3 border border-red-250/20 text-center tracking-wide">
                              {errors}
                            </div>
                          )}

                          <div className="space-y-1 font-sans text-neutral-700">
                            <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                              ENTER REGISTERED EMAIL ID *
                            </label>
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="user@example.com"
                              className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2.5 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide placeholder:text-neutral-300"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] uppercase hover:bg-neutral-850 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isLoading ? 'TRANSMITTING COORD...' : 'RESET PASSWORD'}
                          </button>

                          <div className="text-center pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setErrors(null);
                                setCurrentForm('login');
                              }}
                              className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition"
                            >
                              BACK TO SIGN IN
                            </button>
                          </div>
                        </>
                      )}
                    </form>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== 2. REGISTERED HIGH-END MEMBERSHIP IMMERSIVE PROFILE (FULL WIDTH) ==================== */
        <div className="max-w-[1450px] mx-auto px-4 md:px-10 py-12">
          
          {/* TOP PROFILE STATUS BAR */}
          <div className="border-b border-neutral-200 pb-8 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2 text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#B58A3D]/10 rounded-full border border-[#B58A3D]/20 text-[8.5px] font-mono tracking-widest text-[#B58A3D] uppercase font-bold">
                <ShieldCheck className="w-3" /> PRIVATE ATELIER MEMBER • NO. AT-11009
              </div>
              <h2 className="font-display font-light text-3xl md:text-4xl text-neutral-900 tracking-[0.2em] uppercase leading-tight pt-1">
                WELCOME, {user.name}
              </h2>
              <p className="text-[11px] font-sans text-neutral-500 font-light ml-0.5">
                Logged in securely as <span className="font-mono text-neutral-800 font-bold">{user.email}</span>
              </p>
            </div>

            {/* QUICK BRAND METRIC */}
            <div className="flex gap-4 self-stretch md:self-auto justify-stretch">
              <button
                onClick={onGoHome}
                className="flex-1 md:flex-none px-6 py-3 bg-[#FAF9F6] border border-neutral-900 hover:bg-neutral-950 hover:text-white text-neutral-900 font-sans text-[10px] font-bold tracking-[0.15em] uppercase transition duration-300 rounded"
              >
                Atelier Home
              </button>
              <button
                onClick={onLogout}
                className="flex-1 md:flex-none px-6 py-3 bg-red-50 hover:bg-red-100 hover:text-red-900 text-red-650 font-sans text-[10px] font-semibold tracking-[0.15em] uppercase transition duration-300 flex items-center justify-center gap-1.5 rounded"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {/* MAIN COLUMN WRAPPER: SIDEBAR + CONTENT AREA */}
          <div className="flex flex-col lg:flex-row gap-10">
            
            {/* COLUMN 1: ELEGANT ATELIER MENU BANNER */}
            <div className="w-full lg:w-[280px] space-y-6 flex-shrink-0 text-left">
              <div className="bg-white border border-neutral-200/60 shadow-xs rounded p-5 space-y-4">
                <span className="text-[9px] font-mono tracking-[0.2em] text-[#B58A3D] uppercase font-bold block border-b border-neutral-100 pb-2">
                  DASHBOARD SECTOR
                </span>

                <nav className="flex flex-col gap-1 text-xs">
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'dashboard' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    Atelier Overview
                  </button>

                  <button
                    onClick={() => setActiveTab('history')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'history' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Commission History
                  </button>

                  <button
                    onClick={() => setActiveTab('addresses')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'addresses' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                    Delivery Addresses
                  </button>

                  <button
                    onClick={() => setActiveTab('payment')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'payment' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Payment Logistics
                  </button>

                  <button
                    onClick={() => setActiveTab('sizer')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'sizer' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Ruler className="w-4 h-4" />
                    Couture Sizing Card
                  </button>

                  <button
                    onClick={() => setActiveTab('settings')}
                    className={`nav-tab w-full py-3 px-3 text-left transition flex items-center gap-2.5 font-medium rounded ${
                      activeTab === 'settings' 
                        ? 'bg-neutral-950 text-white font-bold' 
                        : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    <Sliders className="w-4 h-4" />
                    Account Settings
                  </button>
                </nav>
              </div>

              {/* SAVED STATS SUMMARY BANNER */}
              <div className="bg-gradient-to-tr from-neutral-900 via-neutral-901 to-neutral-805 text-white p-5 rounded shadow-sm flex flex-col justify-between h-44 border border-neutral-800">
                <div className="space-y-1">
                  <span className="text-[8px] font-mono tracking-[0.25em] text-[#B58A3D] font-bold block">MEMBERSHIP PRIVILEGE</span>
                  <h4 className="font-display font-light text-base tracking-[0.1em] uppercase">CENTURION ALLIANCE</h4>
                  <p className="text-[10px] font-sans text-neutral-400 font-light leading-relaxed">
                    Complimentary fitting consultations, seasonal pre-access, and zero shipping constraints worldwide.
                  </p>
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono text-[#B58A3D] font-semibold border-t border-white/10 pt-2.5">
                  <span>MEMBER REGISTERED</span>
                  <span>EST. 2026</span>
                </div>
              </div>
            </div>

            {/* COLUMN 2: PRIMARY ACTIVE CONTENT AREA */}
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white border border-neutral-200/60 rounded shadow-xs p-6 md:p-8 text-left space-y-8"
                >
                  
                  {/* TAB 1: OVERVIEW INDEX */}
                  {activeTab === 'dashboard' && (
                    <div className="space-y-8">
                      <div>
                        <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                          ATELIER PATRON SPECIFIED
                        </h3>
                        <p className="text-xs text-neutral-500 font-light mt-1">
                          Review account alerts, active commission pipelines, and recent specifications immediately.
                        </p>
                      </div>

                      {/* QUICK METRICS GRID */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div 
                          onClick={onOpenCart}
                          className="bg-[#FAF9F6] border border-neutral-200/70 p-5 rounded cursor-pointer hover:border-[#B58A3D] hover:shadow-xs transition duration-300"
                        >
                          <span className="w-8 h-8 rounded bg-amber-50 border border-amber-150 flex items-center justify-center text-amber-850 mb-3"><ShoppingBag className="w-4.5 h-4.5" /></span>
                          <span className="text-[9px] font-mono uppercase tracking-widest text-[#B58A3D] block font-bold">Shopping Bag Queue</span>
                          <h4 className="text-xl font-display font-light text-neutral-800 mt-1">{cartCount} Couture Items</h4>
                          <span className="text-[10px] text-neutral-400 mt-2 block hover:translate-x-1 transition flex items-center gap-1">Modify Cart Queue <ChevronRight className="w-3" /></span>
                        </div>

                        <div 
                          onClick={onOpenWishlist}
                          className="bg-[#FAF9F6] border border-neutral-200/70 p-5 rounded cursor-pointer hover:border-red-300 hover:shadow-xs transition duration-300"
                        >
                          <span className="w-8 h-8 rounded bg-red-50 border border-red-150 flex items-center justify-center text-red-500 mb-3"><Heart className="w-4.5 h-4.5" /></span>
                          <span className="text-[9px] font-mono uppercase tracking-widest text-[#B58A3D] block font-bold">Wishlist Favorites</span>
                          <h4 className="text-xl font-display font-light text-neutral-800 mt-1">{wishlist.length} Designs</h4>
                          <span className="text-[10px] text-neutral-400 mt-2 block hover:translate-x-1 transition flex items-center gap-1">Open Wishlist <ChevronRight className="w-3" /></span>
                        </div>

                        <div 
                          onClick={() => setActiveTab('history')}
                          className="bg-[#FAF9F6] border border-neutral-200/70 p-5 rounded cursor-pointer hover:border-neutral-900 hover:shadow-xs transition duration-300"
                        >
                          <span className="w-8 h-8 rounded bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800 mb-3"><Package className="w-4.5 h-4.5" /></span>
                          <span className="text-[9px] font-mono uppercase tracking-widest text-[#B58A3D] block font-bold">Active Commissions</span>
                          <h4 className="text-xl font-display font-light text-neutral-800 mt-1">1 In Production</h4>
                          <span className="text-[10px] text-neutral-400 mt-2 block hover:translate-x-1 transition flex items-center gap-1">Track Commissions <ChevronRight className="w-3" /></span>
                        </div>
                      </div>

                      {/* PROFILE HIGHLIGHT VIEW */}
                      <div className="border border-neutral-200 p-5 rounded bg-[#FAF9F6] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-[#B58A3D] font-bold uppercase tracking-wider">Atelier Coordinates</span>
                          {isProfEditing ? (
                            <div className="space-y-2 pt-2">
                              <input 
                                type="text"
                                value={profName}
                                onChange={(e) => setProfName(e.target.value)}
                                className="bg-white border border-neutral-300 py-1 px-2.5 text-xs rounded"
                              />
                              <input 
                                type="email"
                                value={profEmail}
                                onChange={(e) => setProfEmail(e.target.value)}
                                className="bg-white border border-neutral-300 py-1 px-2.5 text-xs rounded block"
                              />
                              <input 
                                type="text"
                                value={profPhone}
                                onChange={(e) => setProfPhone(e.target.value)}
                                className="bg-white border border-neutral-300 py-1 px-2.5 text-xs rounded block"
                              />
                            </div>
                          ) : (
                            <>
                              <h4 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">{profName}</h4>
                              <p className="text-xs text-neutral-500 font-mono italic">{profEmail}</p>
                              <p className="text-xs text-neutral-500 font-mono italic">{profPhone}</p>
                            </>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            if (isProfEditing) {
                              setIsProfEditing(false);
                            } else {
                              setIsProfEditing(true);
                            }
                          }}
                          className="px-4 py-2 text-[10px] font-bold border border-neutral-300 hover:border-neutral-900 rounded font-sans transition flex items-center gap-1.5 uppercase tracking-wider"
                        >
                          <Edit2 className="w-3" /> {isProfEditing ? 'Save Coordinates' : 'Edit coordinates'}
                        </button>
                      </div>

                      {/* SYSTEM STATUS BRIEF */}
                      <div className="border-t border-neutral-100 pt-6 flex flex-col sm:flex-row justify-between gap-4 text-xs text-neutral-400">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                          <span className="font-mono text-[10px] uppercase font-semibold">Security Level: Verified client session</span>
                        </div>
                        <span className="font-mono text-[10px] uppercase">Last active: today at {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: PURCHASE & COMMISSION HISTORY */}
                  {activeTab === 'history' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                          COMMISSION & ORDER RECORD ARCHIVE
                        </h3>
                        <p className="text-xs text-neutral-500 font-light mt-1">
                          Browse your total luxury acquisitions, processing stages, tracking references, and invoice logs.
                        </p>
                      </div>

                      <div className="space-y-6">
                        {mockOrders.map((order) => (
                          <div key={order.id} className="border border-neutral-200/80 rounded overflow-hidden">
                            
                            {/* Order Banner Details */}
                            <div className="bg-neutral-50 px-5 py-4 border-b border-neutral-200 flex flex-wrap justify-between items-center gap-4 text-xs font-mono text-neutral-600">
                              <div className="flex gap-4 flex-wrap">
                                <div>
                                  <span className="text-[10px] text-neutral-400 block uppercase">COMMISSION ID</span>
                                  <span className="font-bold text-neutral-900">#{order.id}</span>
                                </div>
                                <div className="border-r border-neutral-200 h-8 self-center hidden sm:block"></div>
                                <div>
                                  <span className="text-[10px] text-neutral-400 block uppercase">DATE INITIATED</span>
                                  <span>{order.date}</span>
                                </div>
                                <div className="border-r border-neutral-200 h-8 self-center hidden sm:block"></div>
                                <div>
                                  <span className="text-[10px] text-neutral-400 block uppercase">TOTAL AMOUNT</span>
                                  <span className="font-semibold text-[#B58A3D]">${order.total.toFixed(2)}</span>
                                </div>
                              </div>

                              <span className={`px-2.5 py-1 text-[8.5px] font-bold border rounded uppercase tracking-wider ${order.statusColor}`}>
                                {order.status}
                              </span>
                            </div>

                            {/* Order Products */}
                            <div className="p-5 space-y-4">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-start gap-4 text-left border-b border-neutral-100 last:border-0 pb-3 last:pb-0">
                                  <div className="space-y-0.5 min-w-0">
                                    <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wide truncate">{item.name}</h4>
                                    <p className="text-[11px] text-neutral-500 font-light">Material: <span className="font-semibold text-neutral-700">{item.material}</span>  •  Size: <span className="font-semibold text-neutral-700">{item.size}</span></p>
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <span className="text-xs text-neutral-400 block">QTY {item.qnty}</span>
                                    <span className="text-xs font-mono text-neutral-850">${item.price.toFixed(2)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Logistics Tracking info */}
                            <div className="bg-neutral-50 px-5 py-3 border-t border-neutral-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                              <span className="flex items-center gap-1.5 text-neutral-500">
                                <Truck className="w-3.5 h-3.5 text-[#B58A3D]" /> Courier Protocol: <strong className="text-neutral-700">{order.shipmentMethod}</strong>
                              </span>
                              <span className="font-mono text-[10px] text-neutral-400 uppercase">
                                Tracking No: <strong className="text-neutral-700 font-bold tracking-widest">{order.tracking}</strong>
                              </span>
                            </div>

                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: DELIVERY ADDRESSES */}
                  {activeTab === 'addresses' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div>
                          <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                            DELIVERY ADDRESS COORDINATES
                          </h3>
                          <p className="text-xs text-neutral-500 font-light mt-1">
                            Maintain your physical shipments destinations for fast, high-security white-glove courier routing.
                          </p>
                        </div>
                        {!showAddressForm && (
                          <button
                            onClick={() => setShowAddressForm(true)}
                            className="px-3.5 py-2 bg-neutral-950 text-white rounded text-[10px] font-bold tracking-wider uppercase transition hover:bg-neutral-850 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> ADD NEW ADDRESS
                          </button>
                        )}
                      </div>

                      {/* Alternate Edit Form inside View */}
                      {showAddressForm && (
                        <form onSubmit={handleAddAddress} className="border border-neutral-350 p-5 rounded bg-neutral-50 space-y-4 animate-fade-in text-xs max-w-xl">
                          <h4 className="text-[10px] font-mono tracking-widest uppercase text-[#B58A3D] font-bold">ADD REGISTERED SHIPPING PLACE</h4>
                          
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">LABEL (E.G. SUMMER RESIDENCE) *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.label}
                                  onChange={(e) => setNewAddr({...newAddr, label: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">RECIPIENT FULL NAME *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.recipient}
                                  onChange={(e) => setNewAddr({...newAddr, recipient: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900" 
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">STREET ADDRESS COORD *</label>
                              <input 
                                type="text" 
                                required
                                value={newAddr.street}
                                onChange={(e) => setNewAddr({...newAddr, street: e.target.value})}
                                className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900" 
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">CITY *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.city}
                                  onChange={(e) => setNewAddr({...newAddr, city: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-905" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">STATE / REGION</label>
                                <input 
                                  type="text" 
                                  value={newAddr.state}
                                  onChange={(e) => setNewAddr({...newAddr, state: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-905" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">PIN / ZIP CODE *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.zip}
                                  onChange={(e) => setNewAddr({...newAddr, zip: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-905" 
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-3.5 pt-3">
                            <button
                              type="button"
                              onClick={() => setShowAddressForm(false)}
                              className="px-4 py-2 border border-neutral-300 rounded font-bold text-[9px] tracking-wider uppercase hover:bg-neutral-100 transition"
                            >
                              CANCEL
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-[#B58A3D] hover:bg-[#9B773C] text-white rounded font-bold text-[9px] tracking-wider uppercase transition"
                            >
                              SAVE NEW ADDRESS
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Display Addresses Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {addresses.map((a) => (
                          <div 
                            key={a.id} 
                            className={`p-5 rounded border text-left flex flex-col justify-between h-48 transition duration-300 relative ${
                              a.isDefault ? 'border-[#B58A3D] bg-[#FAF9F6] shadow-2xs' : 'border-neutral-200 hover:border-neutral-400 bg-white'
                            }`}
                          >
                            <div>
                              <div className="flex justify-between items-start">
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-905 font-mono">
                                  {a.label}
                                </h4>
                                {a.isDefault && (
                                  <span className="text-[8px] font-bold font-mono text-[#B58A3D] border border-[#B58A3D]/40 px-2 py-0.5 bg-[#B58A3D]/5 rounded">
                                    ★ DEFAULT INVOICE PLACE
                                  </span>
                                )}
                              </div>

                              <div className="mt-3.5 space-y-0.5 font-sans text-xs text-neutral-600 leading-normal font-light">
                                <p className="font-semibold text-neutral-800">{a.recipient}</p>
                                <p>{a.street}</p>
                                <p>{a.city}, {a.state} {a.zip}</p>
                                <p className="uppercase tracking-wider font-semibold text-[10px] text-neutral-400">{a.country}</p>
                              </div>
                            </div>

                            <div className="border-t border-neutral-100 pt-3 flex justify-between items-center mt-4">
                              {!a.isDefault ? (
                                <button
                                  onClick={() => handleSetDefaultAddress(a.id)}
                                  className="text-[10px] font-mono uppercase font-bold tracking-wider hover:text-black text-neutral-400"
                                >
                                  SET AS DEFAULT
                                </button>
                              ) : (
                                <span className="text-[10px] font-mono text-[#B58A3D] font-bold uppercase tracking-wider">
                                  ACTIVE SHIPPING TARGET
                                </span>
                              )}

                              <button
                                onClick={() => handleDeleteAddress(a.id)}
                                className="text-neutral-400 hover:text-red-600 transition p-1.5 hover:bg-red-50 rounded"
                                title="Remove Address Coordinates"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: PAYMENT LOGISTICS */}
                  {activeTab === 'payment' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div>
                          <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                            SAVED SECURE CREDIT CARDS
                          </h3>
                          <p className="text-xs text-neutral-500 font-light mt-1">
                            Configure luxury secure billing tokens encrypted locally to process subsequent transactions seamlessly.
                          </p>
                        </div>
                        {!showCardForm && (
                          <button
                            onClick={() => setShowCardForm(true)}
                            className="px-3.5 py-2 bg-neutral-950 text-white rounded text-[10px] font-bold tracking-wider uppercase transition hover:bg-neutral-850 flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> NEW PAYMENT CARD
                          </button>
                        )}
                      </div>

                      {/* Add Card Form Overlay */}
                      {showCardForm && (
                        <form onSubmit={handleAddCard} className="border border-neutral-350 p-5 rounded bg-neutral-50 space-y-4 animate-fade-in text-xs max-w-xl">
                          <h4 className="text-[10px] font-mono tracking-widest uppercase text-[#B58A3D] font-bold">ADD REGISTERED SECURE CARD</h4>
                          
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">CARD BRAND *</label>
                                <select 
                                  value={newCard.brand}
                                  onChange={(e) => setNewCard({...newCard, brand: e.target.value})}
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900"
                                >
                                  <option value="VISA">VISA PLATINUM</option>
                                  <option value="MASTERCARD">MASTERCARD BLACK</option>
                                  <option value="AMEX">AMERICAN EXPRESS CENTURION</option>
                                  <option value="DISCOVER">DISCOVER MATCH</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">CARDHOLDER NAME *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newCard.holder}
                                  onChange={(e) => setNewCard({...newCard, holder: e.target.value})}
                                  placeholder="PARTH BHENDE"
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900 uppercase" 
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div className="col-span-2 space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">CARD NUMBER *</label>
                                <input 
                                  type="text" 
                                  required
                                  maxLength={19}
                                  value={newCard.number}
                                  onChange={(e) => setNewCard({...newCard, number: e.target.value})}
                                  placeholder="4111 2222 3333 4444"
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">EXPIRATION DATE *</label>
                                <input 
                                  type="text" 
                                  required
                                  maxLength={5}
                                  value={newCard.expiry}
                                  onChange={(e) => setNewCard({...newCard, expiry: e.target.value})}
                                  placeholder="MM/YY"
                                  className="w-full bg-white border border-neutral-300 py-1.5 px-3 rounded focus:outline-none focus:border-neutral-900" 
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-3.5 pt-3">
                            <button
                              type="button"
                              onClick={() => setShowCardForm(false)}
                              className="px-4 py-2 border border-neutral-300 rounded font-bold text-[9px] tracking-wider uppercase hover:bg-neutral-105 transition"
                            >
                              CANCEL
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-[#B58A3D] hover:bg-[#9B773C] text-white rounded font-bold text-[9px] tracking-wider uppercase transition"
                            >
                              REGISTER SECURE TOKEN
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Display Saved Wallet Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {cards.map((c) => (
                          <div 
                            key={c.id} 
                            className={`p-6 rounded-lg text-white select-none relative shadow-md flex flex-col justify-between h-44 ${c.color}`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-mono tracking-[0.2em] uppercase text-[#B58A3D] font-bold block">
                                  AORA COUTURE SECURE PASS
                                </span>
                                <h4 className="text-xs font-bold tracking-widest mt-1 uppercase font-mono">
                                  {c.brand}
                                </h4>
                              </div>
                              <span className="text-[10px] font-mono font-bold bg-white/10 px-2 py-0.5 rounded border border-white/20">
                                CHIP LOG
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              <p className="font-mono text-base tracking-[0.2em] font-semibold">
                                •••• •••• •••• {c.last4}
                              </p>
                              <div className="flex justify-between items-center text-[10px] font-mono text-neutral-300 uppercase">
                                <div>
                                  <span className="text-[7.5px] block text-neutral-400">CARDPATRON</span>
                                  <span>{c.holder}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[7.5px] block text-neutral-400">VALID THRU</span>
                                  <span>{c.expiry}</span>
                                </div>
                              </div>
                            </div>

                            {/* Floating trash button for design cards */}
                            <button
                              onClick={() => handleDeleteCard(c.id)}
                              className="absolute top-4 right-4 text-white/40 hover:text-red-400 transition p-1 hover:bg-white/5 rounded"
                              title="Delete Secure Token"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: COUTURE SIZING CARD */}
                  {activeTab === 'sizer' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                          AI STUDY & COUTURE MEASUREMENTS PROFILE
                        </h3>
                        <p className="text-xs text-neutral-500 font-light mt-1">
                          Our customized system correlates these sizing vectors automatically to suggest and tailormake accurate fitment allocations immediately.
                        </p>
                      </div>

                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          setIsSizerSaving(true);
                          setTimeout(() => {
                            setIsSizerSaving(false);
                            alert('Couture sizing card modified dynamically!');
                          }, 1000);
                        }}
                        className="space-y-6 p-5 border border-neutral-100 bg-neutral-50 rounded text-xs"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Registered Chest / Vest Size</label>
                            <select 
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900"
                              value={sizerProfile.chest}
                              onChange={(e) => setSizerProfile({...sizerProfile, chest: e.target.value})}
                            >
                              <option value="36 inches (Small)">36 inches (Small)</option>
                              <option value="38 inches (Medium)">38 inches (Medium)</option>
                              <option value="40 inches (Large)">40 inches (Large)</option>
                              <option value="42 inches (XL)">42 inches (XL)</option>
                              <option value="44 inches (XXL)">44 inches (XXL)</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Waist Coordinates</label>
                            <input 
                              type="text" 
                              value={sizerProfile.waist}
                              onChange={(e) => setSizerProfile({...sizerProfile, waist: e.target.value})}
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900" 
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Client Height (Centimeters)</label>
                            <input 
                              type="text" 
                              value={sizerProfile.height}
                              onChange={(e) => setSizerProfile({...sizerProfile, height: e.target.value})}
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900" 
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Ring size parameters (US Standard)</label>
                            <select 
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900"
                              value={sizerProfile.ringSize}
                              onChange={(e) => setSizerProfile({...sizerProfile, ringSize: e.target.value})}
                            >
                              <option value="6 US">6 US (Custom fitting)</option>
                              <option value="7 US">7 US</option>
                              <option value="8 US">8 US</option>
                              <option value="9 US">9 US (Standard Ring)</option>
                              <option value="10 US">10 US</option>
                              <option value="11 US">11 US</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Wrist Perimeter Length</label>
                            <input 
                              type="text" 
                              value={sizerProfile.wrist}
                              onChange={(e) => setSizerProfile({...sizerProfile, wrist: e.target.value})}
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900" 
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono tracking-wider uppercase text-neutral-400 block font-semibold">Preferred Drapery Style</label>
                            <select 
                              className="w-full bg-white border border-neutral-300 rounded py-2 px-3 focus:outline-none focus:border-neutral-900"
                              value={sizerProfile.preferredFit}
                              onChange={(e) => setSizerProfile({...sizerProfile, preferredFit: e.target.value})}
                            >
                              <option value="Architectural / Structured">Architectural & Highly Structured</option>
                              <option value="Flowing / Oversized Drape">Flowing & Oversized Drape</option>
                              <option value="Skin-Tight / Tailored Grip">Skin-Tight & Tailored Grip</option>
                              <option value="Classic Casual Alignment">Classic Casual Alignment</option>
                            </select>
                          </div>
                        </div>

                        <div className="border-t border-neutral-200 pt-4 flex justify-between items-center text-xs flex-wrap gap-4">
                          <span className="text-neutral-500 font-sans tracking-wide">💡 Pro tip: Our atelier AI uses these coordinates to configure precise sizer projections on catalog screens.</span>
                          <button
                            type="submit"
                            disabled={isSizerSaving}
                            className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-850 text-white font-bold rounded text-[10px] uppercase font-mono tracking-widest disabled:opacity-50 select-none cursor-pointer"
                          >
                            {isSizerSaving ? 'MODIFYING VALUES...' : 'SAVE TO SIZER RECORD'}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* TAB 6: ACCOUNT SECURITY SETTINGS */}
                  {activeTab === 'settings' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs font-mono font-bold tracking-[0.25em] text-[#B58A3D] uppercase">
                          VIP ACCOUNT PRIVACY & COORDINATES SETTINGS
                        </h3>
                        <p className="text-xs text-neutral-500 font-light mt-1">
                          Configure your account entry coordinates, passwords, and configure direct lines.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <div className="bg-neutral-50 border border-neutral-100 p-5 rounded space-y-4">
                          <h4 className="text-[10px] font-mono tracking-wider text-neutral-800 uppercase font-semibold">SECURITY CHANNELS</h4>
                          
                          <div className="space-y-3 text-xs text-neutral-600 font-light leading-relaxed">
                            <div className="flex justify-between items-center py-2 border-b border-neutral-200">
                              <div>
                                <p className="font-bold text-neutral-800 uppercase tracking-wide text-[10px]">Two-Factor Authorization Code</p>
                                <p>Prompt secure code coordinates on unfamiliar client logins.</p>
                              </div>
                              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-250 font-bold font-mono text-[9px] rounded uppercase">
                                STATUS: SECURED
                              </span>
                            </div>

                            <div className="flex justify-between items-center py-2 border-b border-neutral-200">
                              <div>
                                <p className="font-bold text-neutral-800 uppercase tracking-wide text-[10px]">SMS Order Notifications</p>
                                <p>Transmit structural status reports directly to registered device coordinates.</p>
                              </div>
                              <button className="px-2.5 py-1 border border-neutral-300 hover:border-black text-neutral-500 hover:text-black font-bold font-mono text-[9px] rounded uppercase transition">
                                ACTIVATE
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="bg-amber-500/5 border border-[#B58A3D]/25 p-5 rounded space-y-3">
                          <h4 className="text-[10px] font-mono tracking-wider text-[#B58A3D] uppercase font-bold">CLIENT ASSISTANT DIRECT LINE CODES</h4>
                          <p className="text-xs text-[#b0873c] leading-relaxed font-light">
                            As a registered premium patron, you reside within our immediate callback circle. Report custom commission instructions, ring size specifications, and atelier complaints dynamically to our senior styling handlers.
                          </p>
                          <div className="pt-2 flex flex-wrap gap-4 text-[10px] font-mono hover:text-black text-neutral-650 tracking-wider">
                            <span>MUMBAI: <strong className="text-neutral-900 font-bold">+91 22 4194 0021</strong></span>
                            <span>MILAN: <strong className="text-neutral-900 font-bold">+39 02 1293 8412</strong></span>
                            <span>NEW YORK: <strong className="text-neutral-900 font-bold">+1 (212) 480-1029</strong></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
