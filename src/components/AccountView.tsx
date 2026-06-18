/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Heart, 
  Check, 
  ChevronRight, 
  Plus, 
  Trash2,
  Sliders,
  Mail,
  Lock,
  User
} from 'lucide-react';
import { Product, PRODUCTS } from '../data';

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
  onSelectProduct?: (product: Product) => void;
}

type TabType = 'dashboard' | 'history' | 'addresses' | 'contact';

export function AccountView({
  user,
  onLogin,
  onLogout,
  onGoHome,
  wishlist,
  onOpenWishlist,
  cartCount,
  onOpenCart,
  onSelectProduct
}: AccountViewProps) {
  const [currentForm, setCurrentForm] = useState<'login' | 'signup' | 'forgot'>('login');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Form input states (Defaulting to Gauri's credentials in mockup)
  const [email, setEmail] = useState('parthbhende07@gmail.com');
  const [password, setPassword] = useState('********');
  const [firstName, setFirstName] = useState('Gauri');
  const [lastName, setLastName] = useState('Bhende');
  const [errors, setErrors] = useState<string | null>(null);
  
  // UI states
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Address states
  const [addresses, setAddresses] = useState([
    {
      id: '1',
      label: 'Primary Residence',
      recipient: 'Gauri Bhende',
      street: 'Flat 402, Elite Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zip: '400050',
      country: 'India',
      isDefault: true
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

  // Default coordinates on auth state change
  useEffect(() => {
    if (user) {
      // Default to Gauri if user signs in with parthbhende07@gmail.com
      if (user.email === 'parthbhende07@gmail.com' && user.name !== 'Gauri') {
        onLogin('parthbhende07@gmail.com', 'Gauri');
      }
    }
  }, [user]);

  // INR Formatter
  const formatINR = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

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
      let computedName = email.split('@')[0];
      computedName = computedName.charAt(0).toUpperCase() + computedName.slice(1);
      
      // Override to match Gauri in mockups
      if (email.toLowerCase() === 'parthbhende07@gmail.com') {
        computedName = 'Gauri';
      }
      onLogin(email, computedName);
    }, 800);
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
      onLogin(email, firstName);
    }, 850);
  };

  // Handle Mock Forgot Password
  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrors('Email is required.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 700);
  };

  // Create mock order list with actual jewelry items
  const mockOrders = [
    {
      id: 'AT-8194',
      date: 'June 10, 2026',
      total: 246000,
      status: 'In Atelier Production',
      items: [
        { 
          name: 'CURVE HUGGIES 18K', 
          quantity: 2, 
          price: 123000,
          image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800'
        }
      ]
    },
    {
      id: 'AT-29381',
      date: 'April 14, 2026',
      total: 178000,
      status: 'Delivered',
      items: [
        { 
          name: 'BLUE ENAMEL PAVÉ EAR CUFF', 
          quantity: 1, 
          price: 178000,
          image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&q=80&w=800'
        }
      ]
    }
  ];

  // Address Actions
  const handleSetDefaultAddress = (id: string) => {
    setAddresses(addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
  };

  const handleDeleteAddress = (id: string) => {
    if (addresses.find(a => a.id === id)?.isDefault) {
      alert("Cannot delete default address. Please assign a new default address first.");
      return;
    }
    setAddresses(addresses.filter(a => a.id !== id));
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = (addresses.length + 1).toString();
    const addressObj = {
      id: newId,
      ...newAddr,
      isDefault: addresses.length === 0
    };
    setAddresses([...addresses, addressObj]);
    setNewAddr({ label: '', recipient: '', street: '', city: '', state: '', zip: '', country: 'India' });
    setShowAddressForm(false);
  };

  return (
    <div className="w-full min-h-[calc(100vh-84px)] bg-white animate-fade-in text-neutral-800">
      
      {!user ? (
        /* ==================== 1. UNAUTHENTICATED: MEMBERSHIP PORTRAIT & FORMS ==================== */
        <div className="flex w-full min-h-[calc(100vh-84px)] bg-[#FAF9F6]">
          {/* LEFT COLUMN: GORGEOUS HIGH-END COUTURE MODEL PORTRAIT */}
          <div className="hidden lg:block lg:w-1/2 relative bg-[#E1DDD5] overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=1200" 
                alt="Atelier Fashion Model" 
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
                  AORA FINE JEWELRY
                </h4>
                <p className="text-[11px] font-sans font-light text-neutral-300 tracking-wider">
                  Bespoke, timeless, and precious metalsmithing.
                </p>
              </div>
              <span className="text-[8px] font-mono text-neutral-350 tracking-[0.2em] uppercase font-semibold">PAGE REF / 047</span>
            </div>
          </div>

          {/* RIGHT COLUMN: REFINED ELEGANT ATELIER SIGNIN / SIGNUP FORMS */}
          <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 xl:p-24">
            <div className="w-full max-w-md space-y-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentForm}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8 text-left"
                >
                  {/* LOGIN STATE */}
                  {currentForm === 'login' && (
                    <form onSubmit={handleSignIn} className="space-y-8">
                      <div className="space-y-2 text-center lg:text-left">
                        <h2 className="font-display font-light text-3xl sm:text-4xl text-neutral-900 tracking-[0.25em] uppercase">
                          SIGN IN
                        </h2>
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light leading-relaxed">
                          Secure connection requested to access personalized sizing, purchase archives, and shipping maps.
                        </p>
                      </div>

                      {errors && (
                        <div className="text-[11px] font-mono text-red-650 bg-red-50 p-3 border border-red-200 text-center tracking-wide">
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
                            className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 underline uppercase transition cursor-pointer"
                          >
                            FORGOT PASSWORD?
                          </button>
                        </div>
                      </div>

                       <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] indent-[0.25em] flex items-center justify-center text-center uppercase hover:bg-neutral-850 transition-colors cursor-pointer disabled:opacity-50"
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
                          className="w-full py-3.5 bg-transparent border border-neutral-900 hover:bg-neutral-950 hover:text-white text-neutral-900 font-sans text-[11px] font-bold tracking-[0.2em] indent-[0.2em] flex items-center justify-center text-center uppercase transition duration-300 cursor-pointer"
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
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light leading-relaxed">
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
                            placeholder="e.g. Gauri"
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
                          placeholder="e.g. gauri@example.com"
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
                          I pledge to respect the luxury atelier charter, privacy rules, and terms of use of the AORA jewelry archive catalog.
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 mt-2 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] indent-[0.25em] flex items-center justify-center text-center uppercase hover:bg-neutral-850 transition-colors cursor-pointer disabled:opacity-50"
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
                          className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer"
                        >
                          ALREADY REGISTERED? LOG IN HERE.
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
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light leading-relaxed">
                          Provide your registered email. Our dispatch handlers will submit credentials modification instructions directly to your email coordinates.
                        </p>
                      </div>

                      {isSubmitted ? (
                        <div className="space-y-6 text-center py-6">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
                            <Check className="w-5 h-5 stroke-[2]" />
                          </div>
                          <div className="space-y-2 text-left">
                            <p className="text-xs font-bold text-neutral-900 uppercase tracking-[0.1em] text-center">PASSWORD RESET TRANSMITTED</p>
                            <p className="text-[11px] text-neutral-500 font-light leading-relaxed max-w-xs mx-auto text-center">
                              A secure entry coordinate change path has been registered and sent to **{email}**. Please search your inbox.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsSubmitted(false);
                              setCurrentForm('login');
                            }}
                            className="px-6 py-2.5 bg-neutral-950 text-white text-[9px] font-mono tracking-widest uppercase hover:bg-neutral-900 transition cursor-pointer"
                          >
                            RETURN TO SIGN IN
                          </button>
                        </div>
                      ) : (
                        <>
                          {errors && (
                            <div className="text-[11px] font-mono text-red-650 bg-red-50 p-3 border border-red-200 text-center tracking-wide">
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
                            className="w-full py-4 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] indent-[0.25em] flex items-center justify-center text-center uppercase hover:bg-neutral-850 transition-colors cursor-pointer disabled:opacity-50"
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
                              className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer"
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
        /* ==================== 2. AUTHENTICATED: MEMBERSHIP DASHBOARD (MOCKUP UI) ==================== */
        <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
            
            {/* Left Column: Sidebar Navigation */}
            <div className="lg:col-span-3 space-y-8 text-left">
              {/* User Identity Coordinates */}
              <div className="space-y-1 pb-6">
                <h3 className="font-sans font-normal text-2xl text-neutral-950 tracking-wide">
                  {user.name}
                </h3>
                <p className="text-[12px] font-sans text-neutral-450 font-light">
                  {user.email}
                </p>
              </div>

              {/* Sidebar Menu Items (Divided by lines as in mockup) */}
              <nav className="flex flex-col text-[13px] font-sans text-neutral-700 select-none">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full py-4 border-t border-neutral-200 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'font-bold text-neutral-950 border-b border-neutral-200'
                      : 'hover:text-neutral-950 border-b border-neutral-200/40'
                  }`}
                >
                  <span>Account Overview</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`w-full py-4 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'history'
                      ? 'font-bold text-neutral-950 border-b border-neutral-200'
                      : 'hover:text-neutral-950 border-b border-neutral-200/40'
                  }`}
                >
                  <span>Your Orders</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full py-4 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'addresses'
                      ? 'font-bold text-neutral-950 border-b border-neutral-200'
                      : 'hover:text-neutral-950 border-b border-neutral-200/40'
                  }`}
                >
                  <span>Address Book</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('contact')}
                  className={`w-full py-4 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'contact'
                      ? 'font-bold text-neutral-950 border-b border-neutral-200'
                      : 'hover:text-neutral-950 border-b border-neutral-200'
                  }`}
                >
                  <span>Contact Us</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>
              </nav>

              {/* Underlined Logout Trigger */}
              <div className="pt-4">
                <button
                  onClick={onLogout}
                  className="text-[12px] font-sans font-bold tracking-widest text-neutral-950 uppercase underline hover:opacity-75 transition cursor-pointer"
                >
                  SIGN OUT
                </button>
              </div>
            </div>

            {/* Right Column: Display Panel */}
            <div className="lg:col-span-9 text-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  {/* TAB 1: ACCOUNT OVERVIEW */}
                  {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          ACCOUNT OVERVIEW
                        </h2>
                        <div className="border-t border-neutral-200/80 w-full" />
                      </div>

                      <div className="space-y-2.5 text-left pt-2">
                        <h4 className="font-serif font-light text-[21px] text-neutral-900 tracking-wide">
                          Addresses
                        </h4>
                        <p className="text-[13px] font-sans text-neutral-500 font-light">
                          Manage your addresses and choose your default address.
                        </p>
                        <button
                          onClick={() => setActiveTab('addresses')}
                          className="text-[13px] font-sans font-medium text-neutral-900 underline block mt-4 hover:opacity-75 transition cursor-pointer"
                        >
                          View Address
                        </button>
                      </div>

                      <div className="border-b border-neutral-200/80 w-full pt-4" />
                    </div>
                  )}

                  {/* TAB 2: YOUR ORDERS */}
                  {activeTab === 'history' && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          YOUR ORDERS
                        </h2>
                        <div className="border-t border-neutral-200/80 w-full" />
                      </div>
                      <div className="space-y-6 pt-2">
                        {mockOrders.map((order) => (
                          <div key={order.id} className="border-b border-neutral-100 pb-6 space-y-3">
                            <div className="flex justify-between items-center text-[11px] font-mono text-neutral-450 uppercase tracking-widest">
                              <span>Order #{order.id}</span>
                              <span>{order.date}</span>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                              <div className="space-y-4 flex-1">
                                {order.items.map((item, idx) => (
                                  <div 
                                    key={idx} 
                                    className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition duration-200"
                                    onClick={() => {
                                      const prod = PRODUCTS.find(p => p.name.toUpperCase() === item.name.toUpperCase());
                                      if (prod && onSelectProduct) {
                                        onSelectProduct(prod);
                                      }
                                    }}
                                  >
                                    <div className="w-16 h-20 bg-neutral-50 border border-neutral-250 overflow-hidden flex-shrink-0">
                                      <img 
                                        src={item.image} 
                                        alt={item.name} 
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                    <div className="space-y-0.5 text-left">
                                      <div className="font-sans font-bold text-[13px] text-neutral-900 uppercase tracking-wide">
                                        {item.name} <span className="font-light text-neutral-500 text-xs">x {item.quantity}</span>
                                      </div>
                                      <div className="text-[11.5px] text-neutral-400 font-sans font-light">
                                        {formatINR(item.price)} each
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                <div className="text-[12px] font-sans text-neutral-550 font-light pt-1">
                                  Status: <span className="font-semibold text-neutral-800 uppercase tracking-wider">{order.status}</span>
                                </div>
                              </div>
                              
                              <div className="font-sans font-bold text-neutral-900 text-sm sm:self-end sm:pb-5">
                                {formatINR(order.total)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: ADDRESS BOOK */}
                  {activeTab === 'addresses' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          ADDRESS BOOK
                        </h2>
                        {!showAddressForm && (
                          <button
                            onClick={() => setShowAddressForm(true)}
                            className="text-[11px] font-sans font-bold text-neutral-950 uppercase underline tracking-wider hover:opacity-75 transition cursor-pointer"
                          >
                            + Add New Address
                          </button>
                        )}
                      </div>

                      {showAddressForm ? (
                        /* Address Form */
                        <form onSubmit={handleAddAddress} className="border border-neutral-200 p-6 space-y-4 max-w-xl bg-neutral-50/50">
                          <h4 className="text-[11px] font-sans font-bold tracking-widest uppercase text-neutral-900">
                            NEW SHIPPING ADDRESS
                          </h4>
                          
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">LABEL (E.G. HOME) *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.label}
                                  onChange={(e) => setNewAddr({...newAddr, label: e.target.value})}
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">RECIPIENT NAME *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.recipient}
                                  onChange={(e) => setNewAddr({...newAddr, recipient: e.target.value})}
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">STREET ADDRESS *</label>
                              <input 
                                type="text" 
                                required
                                value={newAddr.street}
                                onChange={(e) => setNewAddr({...newAddr, street: e.target.value})}
                                className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">CITY *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.city}
                                  onChange={(e) => setNewAddr({...newAddr, city: e.target.value})}
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">STATE *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.state}
                                  onChange={(e) => setNewAddr({...newAddr, state: e.target.value})}
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">ZIP CODE *</label>
                                <input 
                                  type="text" 
                                  required
                                  value={newAddr.zip}
                                  onChange={(e) => setNewAddr({...newAddr, zip: e.target.value})}
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-3 pt-3">
                            <button
                              type="button"
                              onClick={() => setShowAddressForm(false)}
                              className="px-5 py-2.5 border border-neutral-200 text-neutral-700 hover:border-black text-[10px] font-sans font-bold tracking-wider uppercase transition rounded-none cursor-pointer"
                            >
                              CANCEL
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2.5 bg-black hover:bg-neutral-900 text-white text-[10px] font-sans font-bold tracking-wider uppercase transition rounded-none cursor-pointer"
                            >
                              SAVE ADDRESS
                            </button>
                          </div>
                        </form>
                      ) : (
                        /* Address List */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          {addresses.map((a) => (
                            <div 
                              key={a.id} 
                              className={`p-6 rounded-none border text-left flex flex-col justify-between h-48 transition duration-300 relative ${
                                a.isDefault ? 'border-neutral-900 bg-white' : 'border-neutral-200 hover:border-neutral-450 bg-white'
                              }`}
                            >
                              <div>
                                <div className="flex justify-between items-start">
                                  <h4 className="text-[12px] font-sans font-bold uppercase tracking-wider text-neutral-905">
                                    {a.label}
                                  </h4>
                                  {a.isDefault && (
                                    <span className="text-[9px] font-sans font-bold text-neutral-950 uppercase tracking-wider underline">
                                      DEFAULT
                                    </span>
                                  )}
                                </div>

                                <div className="mt-4 space-y-0.5 font-sans text-xs text-neutral-500 leading-normal font-light">
                                  <p className="font-semibold text-neutral-800">{a.recipient}</p>
                                  <p>{a.street}</p>
                                  <p>{a.city}, {a.state} {a.zip}</p>
                                  <p className="uppercase tracking-widest text-[9px] text-neutral-450 font-bold mt-1">{a.country}</p>
                                </div>
                              </div>

                              <div className="border-t border-neutral-100 pt-3 flex justify-between items-center mt-4 text-[10px] font-sans font-bold tracking-wider">
                                {!a.isDefault ? (
                                  <button
                                    onClick={() => handleSetDefaultAddress(a.id)}
                                    className="uppercase hover:text-black text-neutral-450 cursor-pointer"
                                  >
                                    SET AS DEFAULT
                                  </button>
                                ) : (
                                  <span className="text-neutral-950 uppercase tracking-wider">
                                    DEFAULT ADDRESS
                                  </span>
                                )}
                                <button
                                  onClick={() => handleDeleteAddress(a.id)}
                                  className="text-red-500 hover:text-red-700 uppercase cursor-pointer"
                                >
                                  REMOVE
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: CONTACT US */}
                  {activeTab === 'contact' && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          CONTACT US
                        </h2>
                        <div className="border-t border-neutral-200/80 w-full" />
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <p className="text-[13px] font-sans text-neutral-500 font-light">
                          For any inquiries regarding your orders, catalog details, or custom design requests, please contact our concierge team.
                        </p>
                      </div>

                      <form onSubmit={(e) => { e.preventDefault(); alert("Message sent successfully!"); }} className="space-y-4 max-w-lg text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] font-sans font-bold text-neutral-450 uppercase tracking-widest block">SUBJECT</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="Order inquiry, design customization, etc."
                            className="w-full bg-white border border-neutral-200 py-3 px-4 text-xs font-sans rounded-none focus:outline-none focus:border-black placeholder-neutral-300"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-sans font-bold text-neutral-450 uppercase tracking-widest block">MESSAGE</label>
                          <textarea 
                            rows={5} 
                            required 
                            placeholder="Type your message here..."
                            className="w-full bg-white border border-neutral-200 py-3 px-4 text-xs font-sans rounded-none focus:outline-none focus:border-black placeholder-neutral-300 resize-none"
                          />
                        </div>
                        <button 
                          type="submit" 
                          className="bg-black hover:bg-neutral-900 text-white px-8 py-3.5 text-[11px] font-sans font-bold tracking-[0.2em] uppercase transition cursor-pointer"
                        >
                          SEND MESSAGE
                        </button>
                      </form>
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
