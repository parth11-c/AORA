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
  User,
  Truck,
  PackageCheck,
  Search,
  ExternalLink,
  MapPin,
  Clock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Ruler,
  CreditCard,
  Bell,
  Sparkles,
  RefreshCw,
  X,
  PhoneCall,
  ChevronDown
} from 'lucide-react';
import { Product, PRODUCTS } from '../data';
import { 
  signInUser, 
  signUpUser, 
  signInWithGoogle, 
  logoutUser,
  subscribeUserProfile,
  saveUserProfileToFirestore
} from '../services/firebaseService';

import { 
  Order, 
  OrderStatus, 
  OrderTrackingStep, 
  ShippingAddress, 
  PaymentMethod, 
  SizingProfile, 
  INITIAL_ORDERS 
} from '../types/account';

interface UserProfile {
  name: string;
  email: string;
  uid?: string;
}

export interface AccountViewProps {
  user: UserProfile | null;
  onLogin: (email: string, name?: string, uid?: string) => void;
  onLogout: () => void;
  onGoHome: () => void;
  wishlist: Product[];
  onOpenWishlist: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onSelectProduct?: (product: Product) => void;
  orders?: Order[];
  onUpdateOrderStatus?: (orderId: string, newStatus: OrderStatus) => void;
  onAddToCart?: (product: Product, size?: string, color?: string, quantity?: number) => void;
  onAdminLogin?: () => void;
}

type TabType = 'dashboard' | 'history' | 'addresses' | 'payment' | 'settings' | 'contact';
type OrderFilterType = 'all' | 'out_for_delivery' | 'active' | 'delivered' | 'cancelled';

export function AccountView({
  user,
  onLogin,
  onLogout,
  onGoHome,
  wishlist,
  onOpenWishlist,
  cartCount,
  onOpenCart,
  onSelectProduct,
  orders: propOrders,
  onUpdateOrderStatus,
  onAddToCart,
  onAdminLogin
}: AccountViewProps) {
  const [currentForm, setCurrentForm] = useState<'login' | 'signup' | 'forgot' | 'admin'>('login');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Local managed orders synced with real Firestore orders
  const [localOrders, setLocalOrders] = useState<Order[]>(propOrders || []);

  // Sync with prop orders when updated
  useEffect(() => {
    if (propOrders) {
      setLocalOrders(propOrders);
    } else {
      setLocalOrders([]);
    }
  }, [propOrders]);
  
  // Form input states (Clean for user input)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // Admin form input states
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');

  const [errors, setErrors] = useState<string | null>(null);
  
  // UI states
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Order history filters & modals
  const [orderFilter, setOrderFilter] = useState<OrderFilterType>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  // User Isolated Profile State (Clean defaults, no hardcoded mock profiles)
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Primary Residence',
    recipient: user?.name || '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
    phone: ''
  });

  // Payment Methods state
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);

  // Sizing Profile state
  const [sizingProfile, setSizingProfile] = useState<SizingProfile>({
    heightCm: 175,
    weightKg: 65,
    preferredFit: 'Tailored',
    chestInches: 38,
    waistInches: 30,
    hipsInches: 38,
    shoulderInches: 17,
    favoriteFabric: 'Fine Egyptian Cotton & Mulberry Silk'
  });
  const [isSavedSizingToast, setIsSavedSizingToast] = useState(false);

  // Profile / Security state
  const [profilePhone, setProfilePhone] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSms, setNotifSms] = useState(true);

  // Sync and isolate user profile data per authenticated UID/email
  useEffect(() => {
    if (!user) {
      setAddresses([]);
      setPaymentMethods([]);
      setProfilePhone('');
      return;
    }

    const userKey = user.uid || user.email;
    const localKey = `aora_user_profile_${userKey}`;
    const savedLocal = localStorage.getItem(localKey);
    
    if (savedLocal) {
      try {
        const parsed = JSON.parse(savedLocal);
        if (parsed.addresses) setAddresses(parsed.addresses);
        if (parsed.paymentMethods) setPaymentMethods(parsed.paymentMethods);
        if (parsed.sizingProfile) setSizingProfile(parsed.sizingProfile);
        if (parsed.profilePhone) setProfilePhone(parsed.profilePhone);
      } catch (e) {
        console.error("Error parsing local user profile:", e);
      }
    }

    // Immediately register/sync user profile document in Cloud Firestore "users" collection
    if (user.uid) {
      saveUserProfileToFirestore(user.uid, {
        name: user.name,
        email: user.email,
        addresses,
        paymentMethods,
        sizingProfile,
        profilePhone
      }).catch(console.error);

      const unsub = subscribeUserProfile(user.uid, (remoteProfile) => {
        if (remoteProfile) {
          if (remoteProfile.addresses) setAddresses(remoteProfile.addresses);
          if (remoteProfile.paymentMethods) setPaymentMethods(remoteProfile.paymentMethods);
          if (remoteProfile.sizingProfile) setSizingProfile(remoteProfile.sizingProfile);
          if (remoteProfile.phone) setProfilePhone(remoteProfile.phone);
        }
      });
      return () => unsub();
    }
  }, [user?.uid, user?.email]);

  // Save changes to user profile whenever state updates for logged in user
  const persistUserProfile = (
    updatedAddresses: ShippingAddress[],
    updatedPayments: PaymentMethod[],
    updatedSizing: SizingProfile,
    updatedPhone: string
  ) => {
    if (!user) return;
    const userKey = user.uid || user.email;
    const localKey = `aora_user_profile_${userKey}`;
    const profilePayload = {
      name: user.name,
      email: user.email,
      addresses: updatedAddresses,
      paymentMethods: updatedPayments,
      sizingProfile: updatedSizing,
      profilePhone: updatedPhone
    };
    localStorage.setItem(localKey, JSON.stringify(profilePayload));
    if (user.uid) {
      saveUserProfileToFirestore(user.uid, profilePayload).catch(console.error);
    }
  };



  // Handle Sign Out safely across Firebase Auth and local app state
  const handlePerformLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Firebase SignOut error:", err);
    }
    onLogout();
  };

  // INR Formatter
  const formatINR = (value: number) => {
    return '₹' + new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(value);
  };

  // Handle Firebase Sign In
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrors('Email address and password are required.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    try {
      const fbUser = await signInUser(email, password);
      let computedName = fbUser.displayName || email.split('@')[0];
      computedName = computedName.charAt(0).toUpperCase() + computedName.slice(1);
      onLogin(fbUser.email || email, computedName, fbUser.uid);
    } catch (err: any) {
      console.error("Firebase Auth Error:", err);
      let msg = "Invalid email or password. Please try again.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        msg = "No account found with this email or invalid password.";
      } else if (err.code === 'auth/wrong-password') {
        msg = "Incorrect password. Please try again.";
      } else if (err.code === 'auth/too-many-requests') {
        msg = "Too many failed attempts. Please reset password or try later.";
      }
      setErrors(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Firebase Sign Up
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !email || !password) {
      setErrors('First name, email, and password are mandatory.');
      return;
    }
    if (password.length < 6) {
      setErrors('Password must be at least 6 characters long.');
      return;
    }
    setErrors(null);
    setIsLoading(true);

    try {
      const fbUser = await signUpUser(email, password, `${firstName} ${lastName}`.trim());
      onLogin(fbUser.email || email, firstName, fbUser.uid);
    } catch (err: any) {
      console.error("Firebase SignUp Error:", err);
      let msg = "Failed to create account.";
      if (err.code === 'auth/email-already-in-use') {
        msg = "An account with this email already exists. Please sign in.";
      } else if (err.code === 'auth/weak-password') {
        msg = "Password should be at least 6 characters.";
      }
      setErrors(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Firebase Google Sign In
  const handleGoogleSignIn = async () => {
    setErrors(null);
    setIsLoading(true);
    try {
      const fbUser = await signInWithGoogle();
      const name = fbUser.displayName || fbUser.email?.split('@')[0] || 'Member';
      onLogin(fbUser.email || '', name, fbUser.uid);
    } catch (err: any) {
      console.error("Google Auth Error details:", err);
      if (err.code === 'auth/popup-closed-by-user') {
        setErrors("Google Sign-In popup was closed before completing.");
      } else if (err.code === 'auth/unauthorized-domain') {
        setErrors("This domain is not listed in Firebase Console -> Authentication -> Settings -> Authorized domains.");
      } else if (err.code === 'auth/operation-not-allowed') {
        setErrors("Google provider is disabled in Firebase Console -> Authentication -> Sign-in method.");
      } else {
        setErrors(`Google Sign-In failed: ${err.message || err.code || 'Unknown error'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };


  // Handle Forgot Password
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


  // Address Actions
  const handleSetDefaultAddress = (id: string) => {
    const updated = addresses.map(a => ({
      ...a,
      isDefault: a.id === id
    }));
    setAddresses(updated);
    persistUserProfile(updated, paymentMethods, sizingProfile, profilePhone);
  };

  const handleDeleteAddress = (id: string) => {
    if (addresses.find(a => a.id === id)?.isDefault) {
      alert("Cannot delete default address. Please assign a new default address first.");
      return;
    }
    const updated = addresses.filter(a => a.id !== id);
    setAddresses(updated);
    persistUserProfile(updated, paymentMethods, sizingProfile, profilePhone);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = Date.now().toString();
    const addressObj: ShippingAddress = {
      id: newId,
      label: newAddr.label || 'Primary Residence',
      recipient: newAddr.recipient || user?.name || '',
      street: newAddr.street,
      city: newAddr.city,
      state: newAddr.state,
      zip: newAddr.zip,
      country: newAddr.country || 'India',
      phone: newAddr.phone || '',
      isDefault: addresses.length === 0
    };
    const updated = [...addresses, addressObj];
    setAddresses(updated);
    persistUserProfile(updated, paymentMethods, sizingProfile, profilePhone);
    setNewAddr({ label: 'Primary Residence', recipient: user?.name || '', street: '', city: '', state: '', zip: '', country: 'India', phone: '' });
    setShowAddressForm(false);
  };


  // Status simulation handler
  const handleSimulateStatusChange = (orderId: string, targetStatus: OrderStatus) => {
    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(orderId, targetStatus);
    } else {
      setLocalOrders(prev => prev.map(ord => {
        if (ord.id !== orderId) return ord;
        
        let newHistory = [...ord.trackingHistory];
        const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' • Just now';
        
        // Update history steps
        newHistory = newHistory.map(step => {
          if (step.status === targetStatus) {
            return { ...step, completed: true, current: true, timestamp: nowStr };
          }
          if (targetStatus === 'Delivered') {
            return { ...step, completed: true, current: step.status === 'Delivered' };
          }
          if (targetStatus === 'Out for Delivery') {
            if (step.status === 'Delivered') return { ...step, completed: false, current: false };
            return { ...step, completed: true, current: step.status === 'Out for Delivery', timestamp: step.completed ? step.timestamp : nowStr };
          }
          return step;
        });

        return {
          ...ord,
          status: targetStatus,
          trackingHistory: newHistory
        };
      }));
    }
  };

  // Filtered Orders calculation
  const activeOrdersList = localOrders.filter(o => o.status !== 'Cancelled' && o.status !== 'Returned');
  const outForDeliveryOrders = localOrders.filter(o => o.status === 'Out for Delivery');
  const activeInProductionOrders = localOrders.filter(o => o.status === 'In Atelier Production' || o.status === 'Quality Inspection' || o.status === 'Dispatched');
  const deliveredOrders = localOrders.filter(o => o.status === 'Delivered');

  const filteredOrders = localOrders.filter(o => {
    // Category Filter
    if (orderFilter === 'out_for_delivery' && o.status !== 'Out for Delivery') return false;
    if (orderFilter === 'active' && (o.status === 'Delivered' || o.status === 'Cancelled')) return false;
    if (orderFilter === 'delivered' && o.status !== 'Delivered') return false;
    if (orderFilter === 'cancelled' && o.status !== 'Cancelled') return false;

    // Search Query
    if (orderSearchQuery.trim()) {
      const q = orderSearchQuery.toLowerCase();
      const matchId = o.id.toLowerCase().includes(q);
      const matchItem = o.items.some(it => it.name.toLowerCase().includes(q));
      if (!matchId && !matchItem) return false;
    }

    return true;
  });

  // Re-order handler
  const handleBuyAgain = (order: Order) => {
    if (!onAddToCart) return;
    order.items.forEach(item => {
      const matchProd = PRODUCTS.find(p => p.name.toUpperCase() === item.name.toUpperCase()) || PRODUCTS[0];
      onAddToCart(matchProd, item.selectedSize || 'M', item.selectedColor || matchProd.colors?.[0], item.quantity);
    });
    onOpenCart();
  };

  // Helper status badge renderer
  const renderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Out for Delivery':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-950 text-white text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <Truck className="w-3.5 h-3.5 text-white" />
            Out for Delivery
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />
            Delivered
          </span>
        );
      case 'In Atelier Production':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-800 text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            In Atelier Production
          </span>
        );
      case 'Quality Inspection':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/10 border border-purple-500/30 text-purple-800 text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
            Quality Inspection
          </span>
        );
      case 'Dispatched':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-800 text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            <Truck className="w-3.5 h-3.5 text-indigo-600" />
            Dispatched
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 text-neutral-700 text-[11px] font-sans font-bold uppercase tracking-wider rounded-none">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-84px)] bg-white animate-fade-in text-neutral-800">
      
      {!user ? (
        /* ==================== 1. UNAUTHENTICATED: MEMBERSHIP PORTRAIT & FORMS ==================== */
        <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 pt-12 sm:pt-16 md:pt-20 pb-16">
          <div className="flex w-full min-h-[680px] bg-[#FAF9F6] border border-neutral-200 shadow-sm items-stretch overflow-hidden">
            {/* LEFT COLUMN: GORGEOUS HIGH-END COUTURE MODEL PORTRAIT */}
            <div className="hidden lg:block lg:w-1/2 relative bg-neutral-950 overflow-hidden min-h-[680px]">
              <div className="absolute inset-0 overflow-hidden">
                <img 
                  src={`${import.meta.env.BASE_URL}men_thrift_fullbleed_signin.png`} 
                  alt="Men Thrift Clothing Editorial Portrait" 
                  className="w-full h-full object-cover object-center scale-110 brightness-[0.95] contrast-[1.02] saturate-[1.02]"
                />
                <div className="absolute inset-0 bg-neutral-950/10 mix-blend-multiply" />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/70 via-transparent to-black/30" />
              </div>

            <div className="absolute bottom-12 left-12 right-12 z-10 flex justify-between items-end text-white select-none">
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 font-bold block">EDITORIAL INSPIRATION</span>
                <h4 className="font-display font-light text-2xl tracking-[0.1em] uppercase leading-none">
                  VINTAGE THRIFT MENSWEAR
                </h4>
                <p className="text-[11px] font-sans font-light text-neutral-300 tracking-wider">
                  Curated high-end vintage outerwear and streetwear.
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
                          Secure connection requested to access personalized sizing, purchase archives, and live order dispatch maps.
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

                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={isLoading}
                        className="w-full py-3.5 bg-white border border-neutral-300 text-neutral-800 font-sans text-[10px] font-semibold tracking-[0.15em] flex items-center justify-center gap-3 text-center uppercase hover:bg-neutral-50 transition-colors cursor-pointer disabled:opacity-50 mt-3"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                        </svg>
                        CONTINUE WITH GOOGLE
                      </button>


                      <div className="border-t border-neutral-200 mt-8 pt-8 space-y-4">
                        <div className="space-y-1 text-center font-sans">
                          <p className="text-[11px] font-mono tracking-wider text-neutral-500">Don't have an account?</p>
                          <p className="text-xs text-neutral-500 font-light leading-relaxed">
                            Unlock interactive fitting advisors, check live courier deliveries, and manage atelier specifications.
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

                        <div className="pt-2 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setErrors(null);
                              setCurrentForm('admin');
                            }}
                            className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />
                            Log in as Atelier Admin
                          </button>
                        </div>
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
                          I pledge to respect the luxury atelier charter, privacy rules, and terms of use of the AOROS clothing archive catalog.
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 mt-2 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] indent-[0.25em] flex items-center justify-center text-center uppercase hover:bg-neutral-850 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isLoading ? 'CREATING SPECIFICATION...' : 'CREATE ACCOUNT'}
                      </button>

                      <div className="text-center pt-4 space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            setErrors(null);
                            setCurrentForm('login');
                          }}
                          className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer block w-full"
                        >
                          ALREADY REGISTERED? LOG IN HERE.
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => {
                            setErrors(null);
                            setCurrentForm('admin');
                          }}
                          className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer inline-flex items-center gap-1.5 pt-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-neutral-700" />
                          Log in as Atelier Admin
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

                  {/* ADMIN LOGIN STATE */}
                  {currentForm === 'admin' && (
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        setErrors(null);
                        if (
                          (adminEmailInput.trim().toLowerCase() === 'admin@aora.com' || adminEmailInput.trim().toLowerCase() === 'parthbhende11@gmail.com') &&
                          adminPasswordInput === 'pass'
                        ) {
                          if (onAdminLogin) onAdminLogin();
                        } else {
                          setErrors('Invalid Admin Email or Security Key.');
                        }
                      }} 
                      className="space-y-6"
                    >
                      <div className="space-y-2 text-center lg:text-left">
                        <span className="text-[10px] font-mono tracking-[0.3em] uppercase bg-neutral-950 text-white px-2.5 py-0.5 font-bold inline-block">
                          ADMIN PORTAL ACCESS
                        </span>
                        <h2 className="font-display font-light text-3xl sm:text-4xl text-neutral-950 tracking-[0.2em] uppercase pt-1">
                          ATELIER ADMIN LOGIN
                        </h2>
                        <p className="text-[11px] font-sans tracking-wide text-neutral-500 font-light leading-relaxed">
                          Access order dispatches, client directory, inventory pricing, and atelier sales analytics.
                        </p>
                      </div>

                      {errors && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-mono">
                          {errors}
                        </div>
                      )}

                      <div className="space-y-1 font-sans">
                        <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                          ADMIN EMAIL ID *
                        </label>
                        <input
                          type="email"
                          required
                          value={adminEmailInput}
                          onChange={(e) => setAdminEmailInput(e.target.value)}
                          placeholder="admin@aora.com"
                          className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-wide font-mono"
                        />
                      </div>

                      <div className="space-y-1 font-sans">
                        <label className="text-[9px] font-mono tracking-[0.15em] text-neutral-400 block font-semibold uppercase">
                          ADMIN SECURITY KEY *
                        </label>
                        <input
                          type="password"
                          required
                          value={adminPasswordInput}
                          onChange={(e) => setAdminPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-transparent border-b border-neutral-300 focus:border-neutral-900 py-2 text-xs text-neutral-900 focus:outline-none transition-colors tracking-widest"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-neutral-950 text-white font-sans text-[11px] font-bold tracking-[0.25em] indent-[0.25em] flex items-center justify-center text-center uppercase hover:bg-neutral-850 transition-colors cursor-pointer"
                      >
                        SIGN IN TO ADMIN PORTAL
                      </button>

                      <div className="pt-2 border-t border-neutral-200 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setErrors(null);
                            setCurrentForm('login');
                          }}
                          className="text-[10px] font-mono tracking-widest text-neutral-500 hover:text-neutral-900 uppercase underline transition cursor-pointer block w-full text-center"
                        >
                          BACK TO CLIENT SIGN IN
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    ) : (
        /* ==================== 2. AUTHENTICATED: MEMBERSHIP DASHBOARD ==================== */
        <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 pt-16 sm:pt-20 pb-16">
          


          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left Column: Sidebar Navigation */}
            <div className="lg:col-span-3 space-y-6 text-left sticky top-24">
              
              <div className="p-5 bg-[#FAF9F6] border border-neutral-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-neutral-950 text-white flex items-center justify-center font-bold text-sm font-mono flex-shrink-0 uppercase">
                      {user.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-sans font-bold text-sm text-neutral-950 leading-tight truncate">
                        {user.name}
                      </h3>
                      <p className="text-[11px] font-sans text-neutral-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handlePerformLogout}
                    className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-500 hover:text-neutral-950 underline transition cursor-pointer flex-shrink-0"
                  >
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Sidebar Menu Navigation */}
              <nav className="flex flex-col text-[13px] font-sans text-neutral-700 select-none border border-neutral-200 divide-y divide-neutral-100 bg-white">
                
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Sliders className="w-4 h-4 text-neutral-400" />
                    Account Overview
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'history'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Truck className="w-4 h-4 text-neutral-400" />
                    Your Orders & Tracking
                  </span>
                  <div className="flex items-center gap-2">
                    {outForDeliveryOrders.length > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    )}
                    <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded">
                      {localOrders.length}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'addresses'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-neutral-400" />
                    Address Book ({addresses.length})
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('payment')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'payment'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4 text-neutral-400" />
                    Payment & Billing
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'settings'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4 text-neutral-400" />
                    Security & Preferences
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                <button
                  onClick={() => setActiveTab('contact')}
                  className={`w-full px-5 py-3.5 text-left transition flex justify-between items-center cursor-pointer ${
                    activeTab === 'contact'
                      ? 'font-bold text-neutral-950 bg-neutral-50 border-l-4 border-l-neutral-950'
                      : 'hover:bg-neutral-50/60 text-neutral-600'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-neutral-400" />
                    Atelier Concierge Contact
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                </button>
              </nav>



            </div>

            {/* Right Column: Main Display Content */}
            <div className="lg:col-span-9 text-left">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  
                  {/* TAB 1: ACCOUNT OVERVIEW */}
                  {activeTab === 'dashboard' && (
                    <div className="space-y-8">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          ACCOUNT OVERVIEW
                        </h2>
                        <div className="flex items-center gap-3 text-xs font-sans">
                          <button 
                            onClick={() => setActiveTab('history')} 
                            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Track Orders ({localOrders.length})
                          </button>
                          <button 
                            onClick={handlePerformLogout}
                            className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>



                      {/* RECENT ORDERS SNAPSHOT */}
                      <div className="space-y-4 pt-2">
                        <div className="flex justify-between items-center">
                          <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-neutral-950">
                            Recent Purchases & Dispatches
                          </h3>
                          <button
                            onClick={() => setActiveTab('history')}
                            className="text-[11px] font-sans font-semibold text-neutral-900 underline hover:opacity-75"
                          >
                            View All ({localOrders.length})
                          </button>
                        </div>

                        <div className="space-y-4">
                          {localOrders.slice(0, 2).map((order) => (
                            <div key={order.id} className="border border-neutral-200 p-5 space-y-4 hover:border-neutral-400 transition bg-white">
                              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-neutral-100 pb-3">
                                <div className="flex items-center gap-3">
                                  <span className="font-mono text-xs font-bold text-neutral-900 uppercase">Order #{order.id}</span>
                                  <span className="text-xs text-neutral-400 font-light">• {order.date}</span>
                                </div>
                                <div>{renderStatusBadge(order.status)}</div>
                              </div>

                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center gap-4 flex-1">
                                  <div className="w-14 h-18 bg-neutral-50 border border-neutral-200 overflow-hidden flex-shrink-0">
                                    <img 
                                      src={order.items[0]?.image} 
                                      alt={order.items[0]?.name}
                                      className="w-full h-full object-cover" 
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <p className="font-sans font-bold text-xs text-neutral-900 uppercase">
                                      {order.items[0]?.name}
                                    </p>
                                    <p className="text-[11px] text-neutral-500 font-light">
                                      {order.items.length > 1 ? `+ ${order.items.length - 1} additional item(s)` : `Qty: ${order.items[0]?.quantity}`}
                                    </p>
                                    <p className="text-xs font-mono font-bold text-neutral-950 pt-0.5">
                                      {formatINR(order.total)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-center">
                                  <button
                                    onClick={() => setSelectedTrackingOrder(order)}
                                    className="px-3 py-2 bg-neutral-950 text-white text-[10px] font-sans font-bold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer"
                                  >
                                    Track Live Status
                                  </button>
                                  <button
                                    onClick={() => setSelectedInvoiceOrder(order)}
                                    className="px-3 py-2 border border-neutral-300 text-neutral-700 text-[10px] font-sans font-bold uppercase tracking-wider hover:border-black transition cursor-pointer"
                                  >
                                    Invoice
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  )}

                  {/* TAB 2: YOUR ORDERS & LIVE TRACKING */}
                  {activeTab === 'history' && (
                    <div className="space-y-6">
                      
                      <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-4">
                          <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                            YOUR ORDERS & TRACKING ({filteredOrders.length})
                          </h2>
                          
                          <div className="flex items-center gap-3 flex-wrap">
                            <div className="relative max-w-xs w-full">
                              <input
                                type="text"
                                value={orderSearchQuery}
                                onChange={(e) => setOrderSearchQuery(e.target.value)}
                                placeholder="Search order # or garment name..."
                                className="w-full bg-neutral-50 border border-neutral-200 py-2 pl-8 pr-3 text-xs font-sans focus:outline-none focus:border-black"
                              />
                              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            </div>
                            <button 
                              onClick={handlePerformLogout}
                              className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                            >
                              Sign Out
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* STATUS FILTER PILLS */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-[11px] font-sans">
                        <button
                          onClick={() => setOrderFilter('all')}
                          className={`px-4 py-2 uppercase font-bold tracking-wider rounded-none transition cursor-pointer whitespace-nowrap ${
                            orderFilter === 'all'
                              ? 'bg-neutral-950 text-white'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          All Orders ({localOrders.length})
                        </button>
                        
                        <button
                          onClick={() => setOrderFilter('out_for_delivery')}
                          className={`px-4 py-2 uppercase font-bold tracking-wider rounded-none transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                            orderFilter === 'out_for_delivery'
                              ? 'bg-neutral-950 text-white'
                              : 'bg-neutral-100 text-neutral-800 border border-neutral-300 hover:bg-neutral-200'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          Out For Delivery ({outForDeliveryOrders.length})
                        </button>

                        <button
                          onClick={() => setOrderFilter('active')}
                          className={`px-4 py-2 uppercase font-bold tracking-wider rounded-none transition cursor-pointer whitespace-nowrap ${
                            orderFilter === 'active'
                              ? 'bg-neutral-950 text-white'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          In Production / Transit ({activeInProductionOrders.length})
                        </button>

                        <button
                          onClick={() => setOrderFilter('delivered')}
                          className={`px-4 py-2 uppercase font-bold tracking-wider rounded-none transition cursor-pointer whitespace-nowrap ${
                            orderFilter === 'delivered'
                              ? 'bg-neutral-950 text-white'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                          }`}
                        >
                          Delivered Archive ({deliveredOrders.length})
                        </button>
                      </div>

                      {/* ORDERS LIST */}
                      <div className="space-y-6 pt-2">
                        {filteredOrders.length === 0 ? (
                          <div className="text-center py-16 border border-dashed border-neutral-300 space-y-3">
                            <Truck className="w-8 h-8 text-neutral-300 mx-auto" />
                            <p className="text-sm font-sans font-bold uppercase tracking-wider text-neutral-600">No orders match this filter</p>
                            <button
                              onClick={() => { setOrderFilter('all'); setOrderSearchQuery(''); }}
                              className="text-xs text-neutral-900 underline font-semibold"
                            >
                              Reset filters
                            </button>
                          </div>
                        ) : (
                          filteredOrders.map((order) => (
                            <div 
                              key={order.id} 
                              className={`border transition duration-300 p-6 space-y-5 bg-white ${
                                order.status === 'Out for Delivery' 
                                  ? 'border-neutral-950 shadow-md ring-1 ring-neutral-950/20' 
                                  : 'border-neutral-200 hover:border-neutral-400'
                              }`}
                            >
                              {/* Order Card Header */}
                              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-neutral-100 pb-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-3">
                                    <span className="font-mono text-sm font-bold text-neutral-950 uppercase tracking-wide">
                                      ORDER #{order.id}
                                    </span>
                                    <span className="text-xs font-mono text-neutral-400">
                                      {order.date}
                                    </span>
                                  </div>
                                  <p className="text-[11.5px] font-sans text-neutral-500 font-light">
                                    Tracking ID: <span className="font-mono font-semibold text-neutral-800">{order.trackingNumber}</span> • Carrier: {order.carrier}
                                  </p>
                                </div>

                                <div className="flex items-center gap-3">
                                  {renderStatusBadge(order.status)}
                                </div>
                              </div>

                              {/* Items list in Order */}
                              <div className="space-y-4">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                    <div 
                                      className="flex items-center gap-4 flex-1 cursor-pointer hover:opacity-80 transition"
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
                                      <div className="space-y-1">
                                        <h4 className="font-sans font-bold text-xs sm:text-sm text-neutral-900 uppercase tracking-wide">
                                          {item.name}
                                        </h4>
                                        <div className="flex items-center gap-3 text-[11px] text-neutral-500 font-sans font-light">
                                          <span>Qty: {item.quantity}</span>
                                          {item.selectedSize && <span>Size: <strong>{item.selectedSize}</strong></span>}
                                          {item.selectedColor && <span>Color: <strong>{item.selectedColor}</strong></span>}
                                        </div>
                                        <p className="text-xs font-mono font-bold text-neutral-900">
                                          {formatINR(item.price)} each
                                        </p>
                                      </div>
                                    </div>

                                    <div className="text-right sm:self-center font-mono font-bold text-sm text-neutral-950">
                                      {formatINR(item.price * item.quantity)}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Out for Delivery courier alert box inside card */}
                              {order.status === 'Out for Delivery' && (
                                <div className="bg-neutral-950 text-white border border-neutral-800 p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                                  <div className="space-y-0.5 text-white">
                                    <p className="font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                                      <Truck className="w-3.5 h-3.5 text-white" />
                                      White-Glove Doorstep Delivery Active
                                    </p>
                                    <p className="text-[11px] font-light text-neutral-300">
                                      Courier Agent: <strong className="text-white">{order.courierAgent?.name || 'AORA Agent'}</strong> ({order.courierAgent?.phone || '+91 98201 44123'})
                                    </p>
                                  </div>
                                  <span className="text-[10px] font-mono font-bold uppercase bg-white text-neutral-950 px-2.5 py-1">
                                    Arriving: {order.estimatedDelivery}
                                  </span>
                                </div>
                              )}

                              {/* Card Footer Actions */}
                              <div className="border-t border-neutral-100 pt-4 flex flex-wrap justify-between items-center gap-3 text-xs font-sans">
                                <div className="text-neutral-500 font-light">
                                  Order Total: <strong className="text-neutral-950 font-bold font-mono text-sm pl-1">{formatINR(order.total)}</strong>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                  <button
                                    onClick={() => setSelectedTrackingOrder(order)}
                                    className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold text-[10px] tracking-widest uppercase transition cursor-pointer flex items-center gap-1.5"
                                  >
                                    <Truck className="w-3.5 h-3.5" />
                                    Track Live Package
                                  </button>

                                  <button
                                    onClick={() => setSelectedInvoiceOrder(order)}
                                    className="px-3.5 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-bold text-[10px] tracking-widest uppercase transition cursor-pointer flex items-center gap-1.5"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-neutral-500" />
                                    Invoice
                                  </button>

                                  <button
                                    onClick={() => handleBuyAgain(order)}
                                    className="px-3.5 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-bold text-[10px] tracking-widest uppercase transition cursor-pointer flex items-center gap-1.5"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
                                    Buy Again
                                  </button>
                                </div>
                              </div>

                            </div>
                          ))
                        )}
                      </div>

                    </div>
                  )}



                  {/* TAB 4: ADDRESS BOOK */}
                  {activeTab === 'addresses' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          ADDRESS BOOK
                        </h2>
                        <div className="flex items-center gap-3 text-xs font-sans flex-wrap">
                          {!showAddressForm && (
                            <button
                              onClick={() => setShowAddressForm(true)}
                              className="text-[11px] font-sans font-bold text-neutral-950 uppercase underline tracking-wider hover:opacity-75 transition cursor-pointer flex items-center gap-1 mr-2"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add New Address
                            </button>
                          )}
                          <button 
                            onClick={() => setActiveTab('history')} 
                            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Track Orders ({localOrders.length})
                          </button>
                          <button 
                            onClick={handlePerformLogout}
                            className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Sign Out
                          </button>
                        </div>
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
                                  placeholder="Primary Residence"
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
                                  placeholder="Gauri Bhende"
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
                                placeholder="Flat 402, Elite Heights, Bandra West"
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
                                  placeholder="Mumbai"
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
                                  placeholder="Maharashtra"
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
                                  placeholder="400050"
                                  className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-sans font-bold text-neutral-400 uppercase tracking-wider block">CONTACT PHONE</label>
                              <input 
                                type="text" 
                                value={newAddr.phone}
                                onChange={(e) => setNewAddr({...newAddr, phone: e.target.value})}
                                placeholder="+91 98200 12345"
                                className="w-full bg-white border border-neutral-200 py-2.5 px-3 text-xs font-sans rounded-none focus:outline-none focus:border-black" 
                              />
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
                              className={`p-6 rounded-none border text-left flex flex-col justify-between h-52 transition duration-300 relative ${
                                a.isDefault ? 'border-neutral-900 bg-white shadow-sm' : 'border-neutral-200 hover:border-neutral-450 bg-white'
                              }`}
                            >
                              <div>
                                <div className="flex justify-between items-start">
                                  <h4 className="text-[12px] font-sans font-bold uppercase tracking-wider text-neutral-905 flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-neutral-600" />
                                    {a.label}
                                  </h4>
                                  {a.isDefault && (
                                    <span className="text-[9px] font-sans font-bold bg-neutral-950 text-white px-2 py-0.5 uppercase tracking-wider">
                                      DEFAULT
                                    </span>
                                  )}
                                </div>

                                <div className="mt-4 space-y-0.5 font-sans text-xs text-neutral-500 leading-normal font-light">
                                  <p className="font-semibold text-neutral-800">{a.recipient}</p>
                                  <p>{a.street}</p>
                                  <p>{a.city}, {a.state} {a.zip}</p>
                                  <p className="uppercase tracking-widest text-[9px] text-neutral-450 font-bold mt-1">{a.country} • {a.phone || ''}</p>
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
                                  <span className="text-neutral-950 uppercase tracking-wider font-bold">
                                    PRIMARY DISPATCH ADDR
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

                  {/* TAB 5: PAYMENT & BILLING */}
                  {activeTab === 'payment' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          SAVED PAYMENT METHODS & BILLING
                        </h2>
                        <div className="flex items-center gap-3 text-xs font-sans flex-wrap">
                          <button
                            onClick={() => setShowAddPaymentModal(true)}
                            className="text-[11px] font-sans font-bold text-neutral-950 uppercase underline tracking-wider hover:opacity-75 mr-2"
                          >
                            + Add Payment Card
                          </button>
                          <button 
                            onClick={() => setActiveTab('history')} 
                            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Track Orders ({localOrders.length})
                          </button>
                          <button 
                            onClick={handlePerformLogout}
                            className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {paymentMethods.map(pm => (
                          <div key={pm.id} className="border border-neutral-200 p-5 space-y-4 bg-white">
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-neutral-700" />
                                <span className="font-sans font-bold text-xs text-neutral-900 uppercase">
                                  {pm.type === 'card' ? `${pm.cardBrand} Ending in ${pm.last4}` : 'Shop Pay Instant Checkout'}
                                </span>
                              </div>
                              {pm.isDefault && (
                                <span className="text-[9px] font-mono font-bold bg-neutral-100 text-neutral-700 px-2 py-0.5 uppercase">
                                  Default
                                </span>
                              )}
                            </div>

                            {pm.type === 'card' && (
                              <div className="text-xs text-neutral-500 font-light space-y-0.5">
                                <p>Holder: {pm.holderName}</p>
                                <p>Expires: {pm.expiry}</p>
                              </div>
                            )}

                            <div className="border-t border-neutral-100 pt-3 flex justify-between text-[10px] font-mono font-bold uppercase text-neutral-450">
                              <span>Encrypted Payment Vault</span>
                              <button 
                                onClick={() => setPaymentMethods(paymentMethods.filter(p => p.id !== pm.id))}
                                className="text-red-500 hover:text-red-700"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {showAddPaymentModal && (
                        <div className="border border-neutral-300 p-5 bg-neutral-50 space-y-4 max-w-md">
                          <h4 className="font-sans font-bold text-xs uppercase tracking-wider">Add New Card</h4>
                          <input type="text" placeholder="Cardholder Name" className="w-full p-2 text-xs border border-neutral-300 bg-white" />
                          <input type="text" placeholder="Card Number (16 Digits)" className="w-full p-2 text-xs border border-neutral-300 bg-white" />
                          <div className="grid grid-cols-2 gap-2">
                            <input type="text" placeholder="MM / YY" className="w-full p-2 text-xs border border-neutral-300 bg-white" />
                            <input type="password" placeholder="CVV" className="w-full p-2 text-xs border border-neutral-300 bg-white" />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button onClick={() => setShowAddPaymentModal(false)} className="px-4 py-2 border text-xs font-bold uppercase">Cancel</button>
                            <button 
                              onClick={() => {
                                setPaymentMethods([...paymentMethods, {
                                  id: `pm-${Date.now()}`,
                                  type: 'card',
                                  cardBrand: 'Mastercard',
                                  last4: '9921',
                                  expiry: '09/29',
                                  holderName: 'Gauri Bhende',
                                  isDefault: false
                                }]);
                                setShowAddPaymentModal(false);
                              }}
                              className="px-4 py-2 bg-black text-white text-xs font-bold uppercase"
                            >
                              Save Card
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 6: SECURITY & PREFERENCES */}
                  {activeTab === 'settings' && (
                    <div className="space-y-6 max-w-2xl">
                      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          PROFILE & SECURITY SETTINGS
                        </h2>
                        <div className="flex items-center gap-3 text-xs font-sans">
                          <button 
                            onClick={() => setActiveTab('history')} 
                            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Track Orders ({localOrders.length})
                          </button>
                          <button 
                            onClick={handlePerformLogout}
                            className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>

                      {profileSavedMsg && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                          ✓ Profile security credentials saved!
                        </div>
                      )}

                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          setProfileSavedMsg(true);
                          setTimeout(() => setProfileSavedMsg(false), 3000);
                        }}
                        className="space-y-6 border border-neutral-200 p-6 bg-white"
                      >
                        <div className="space-y-4">
                          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-900">Personal Details</h4>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-neutral-400 font-bold uppercase">Full Name</label>
                              <input 
                                type="text" 
                                value={user.name} 
                                readOnly
                                className="w-full bg-neutral-100 py-2 px-3 text-xs text-neutral-600 font-mono"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono text-neutral-400 font-bold uppercase">Registered Email</label>
                              <input 
                                type="email" 
                                value={user.email} 
                                readOnly
                                className="w-full bg-neutral-100 py-2 px-3 text-xs text-neutral-600 font-mono"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-neutral-400 font-bold uppercase">Phone Number for Order Alerts</label>
                            <input 
                              type="tel" 
                              value={profilePhone} 
                              onChange={(e) => setProfilePhone(e.target.value)}
                              className="w-full border border-neutral-300 py-2 px-3 text-xs focus:outline-none focus:border-black"
                            />
                          </div>
                        </div>

                        <div className="border-t border-neutral-100 pt-4 space-y-4">
                          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                            <Bell className="w-4 h-4 text-neutral-500" />
                            Dispatch & Delivery Notification Alerts
                          </h4>

                          <label className="flex items-center gap-3 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={notifSms} 
                              onChange={(e) => setNotifSms(e.target.checked)}
                              className="w-4 h-4 accent-neutral-950" 
                            />
                            <span className="text-xs text-neutral-700 font-light">SMS live delivery tracking alerts for Out for Delivery packages</span>
                          </label>

                          <label className="flex items-center gap-3 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={notifEmail} 
                              onChange={(e) => setNotifEmail(e.target.checked)}
                              className="w-4 h-4 accent-neutral-950" 
                            />
                            <span className="text-xs text-neutral-700 font-light">Digital order invoice receipts & private atelier invitations</span>
                          </label>
                        </div>

                        <button 
                          type="submit" 
                          className="px-6 py-3 bg-black text-white text-xs font-bold tracking-widest uppercase hover:bg-neutral-900 transition cursor-pointer"
                        >
                          Save Changes
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 7: CONTACT CONCIERGE */}
                  {activeTab === 'contact' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-200/80 pb-4">
                        <h2 className="text-[16px] sm:text-[17px] font-sans font-bold tracking-[0.2em] text-neutral-950 uppercase">
                          ATELIER CONCIERGE SUPPORT
                        </h2>
                        <div className="flex items-center gap-3 text-xs font-sans">
                          <button 
                            onClick={() => setActiveTab('history')} 
                            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-bold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Track Orders ({localOrders.length})
                          </button>
                          <button 
                            onClick={handlePerformLogout}
                            className="px-4 py-2 border border-neutral-300 hover:border-black text-neutral-800 font-semibold tracking-wider uppercase transition cursor-pointer text-[11px]"
                          >
                            Sign Out
                          </button>
                        </div>
                      </div>

                      <p className="text-[13px] font-sans text-neutral-500 font-light">
                        For any inquiries regarding active orders, garment fit adjustments, or dispatch schedules, connect directly with an AORA concierge handler.
                      </p>

                      <form onSubmit={(e) => { e.preventDefault(); alert("Concierge message submitted! Your dedicated agent will reply shortly."); }} className="space-y-4 max-w-lg text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] font-sans font-bold text-neutral-450 uppercase tracking-widest block">SELECT RELEVANT ORDER</label>
                          <select className="w-full bg-white border border-neutral-200 py-2.5 px-4 text-xs font-sans rounded-none focus:outline-none focus:border-black">
                            <option value="">General Inquiry / Custom Fitting</option>
                            {localOrders.map(o => (
                              <option key={o.id} value={o.id}>Order #{o.id} ({o.status})</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-sans font-bold text-neutral-450 uppercase tracking-widest block">SUBJECT</label>
                          <input 
                            type="text" 
                            required 
                            placeholder="Delivery status inquiry, custom alteration, etc."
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
                          TRANSMIT TO CONCIERGE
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

      {/* ==================== TRACKING TIMELINE MODAL ==================== */}
      <AnimatePresence>
        {selectedTrackingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white max-w-2xl w-full border border-neutral-200 shadow-2xl overflow-hidden text-left flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 bg-neutral-950 text-white flex justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 font-bold uppercase block">
                    LIVE ATELIER DISPATCH TRACKER
                  </span>
                  <h3 className="font-display font-light text-xl tracking-wider uppercase">
                    ORDER #{selectedTrackingOrder.id}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedTrackingOrder(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition cursor-pointer"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Modal Body Scrollable */}
              <div className="p-6 space-y-6 overflow-y-auto flex-1">
                
                {/* Active status banner */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 p-4 bg-neutral-50 border border-neutral-200">
                  <div>
                    <p className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">Current Status</p>
                    <div className="pt-1">{renderStatusBadge(selectedTrackingOrder.status)}</div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">Est. Delivery Window</p>
                    <p className="text-xs font-sans font-bold text-neutral-950">{selectedTrackingOrder.estimatedDelivery}</p>
                  </div>
                </div>

                {/* Courier info box if out for delivery */}
                {selectedTrackingOrder.courierAgent && (
                  <div className="p-4 bg-neutral-900 text-white border border-neutral-800 space-y-1">
                    <p className="text-[10px] font-mono font-bold text-neutral-300 uppercase">White-Glove Courier Partner Assigned</p>
                    <p className="text-xs font-bold text-white">Agent: {selectedTrackingOrder.courierAgent.name}</p>
                    <p className="text-xs text-neutral-300">Contact: {selectedTrackingOrder.courierAgent.phone}</p>
                  </div>
                )}

                {/* VISUAL TIMELINE PROGRESS */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-neutral-900">
                    Garment Lifecycle Checkpoints
                  </h4>

                  <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-200">
                    {selectedTrackingOrder.trackingHistory.map((step, idx) => (
                      <div key={idx} className="relative text-left">
                        {/* Step Bullet Icon */}
                        <div 
                          className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            step.completed 
                              ? step.current 
                                ? 'bg-neutral-950 text-white ring-4 ring-neutral-200' 
                                : 'bg-neutral-950 text-white' 
                              : 'bg-neutral-200 text-neutral-400'
                          }`}
                        >
                          {step.completed ? (step.current ? '●' : '✓') : idx + 1}
                        </div>

                        <div className="space-y-0.5">
                          <div className="flex justify-between items-center">
                            <h5 className={`text-xs font-sans font-bold uppercase tracking-wide ${
                              step.current ? 'text-neutral-950 font-extrabold' : step.completed ? 'text-neutral-900' : 'text-neutral-400'
                            }`}>
                              {step.status}
                            </h5>
                            <span className="text-[10px] font-mono text-neutral-450">{step.timestamp}</span>
                          </div>
                          <p className="text-[11px] font-mono font-semibold text-neutral-500">{step.location}</p>
                          <p className="text-xs font-sans font-light text-neutral-600 leading-relaxed pt-0.5">{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping destination summary */}
                <div className="border-t border-neutral-200 pt-4 text-xs font-sans space-y-1">
                  <p className="text-[10px] font-mono font-bold text-neutral-400 uppercase">Doorstep Destination Address</p>
                  <p className="font-bold text-neutral-900">{selectedTrackingOrder.shippingAddress.recipient}</p>
                  <p className="text-neutral-600 font-light">{selectedTrackingOrder.shippingAddress.street}, {selectedTrackingOrder.shippingAddress.city}, {selectedTrackingOrder.shippingAddress.state} {selectedTrackingOrder.shippingAddress.zip}</p>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-between items-center text-xs font-sans">
                <span className="text-neutral-500 font-mono text-[11px]">Carrier: {selectedTrackingOrder.carrier}</span>
                <button
                  onClick={() => setSelectedTrackingOrder(null)}
                  className="px-5 py-2 bg-neutral-950 text-white text-[10px] font-bold uppercase tracking-wider hover:bg-neutral-800 transition"
                >
                  Close Tracker
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== DIGITAL INVOICE RECEIPT MODAL ==================== */}
      <AnimatePresence>
        {selectedInvoiceOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white max-w-xl w-full border border-neutral-300 shadow-2xl p-8 text-left space-y-6 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex justify-between items-start border-b border-neutral-200 pb-6">
                <div>
                  <h2 className="font-display font-light text-2xl tracking-[0.15em] text-neutral-950 uppercase">AORA ATELIER</h2>
                  <p className="text-[10px] font-mono text-neutral-450 uppercase tracking-widest">OFFICIAL PURCHASE RECEIPT & INVOICE</p>
                </div>
                <button onClick={() => setSelectedInvoiceOrder(null)} className="p-1 text-neutral-400 hover:text-black">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                <div>
                  <p className="text-[10px] font-mono text-neutral-400 uppercase font-bold">Invoice Details</p>
                  <p className="font-bold text-neutral-900">Order ID: #{selectedInvoiceOrder.id}</p>
                  <p className="text-neutral-500">Date: {selectedInvoiceOrder.date}</p>
                  <p className="text-neutral-500">Payment: {selectedInvoiceOrder.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-[10px] font-mono text-neutral-400 uppercase font-bold">Billed To</p>
                  <p className="font-bold text-neutral-900">{selectedInvoiceOrder.shippingAddress.recipient}</p>
                  <p className="text-neutral-500">{selectedInvoiceOrder.shippingAddress.street}</p>
                  <p className="text-neutral-500">{selectedInvoiceOrder.shippingAddress.city}, {selectedInvoiceOrder.shippingAddress.state} {selectedInvoiceOrder.shippingAddress.zip}</p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-200 text-[10px] font-mono font-bold text-neutral-400 uppercase">
                      <th className="py-2">Item Description</th>
                      <th className="py-2 text-center">Qty</th>
                      <th className="py-2 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {selectedInvoiceOrder.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="py-3 font-semibold uppercase text-neutral-900">{it.name} <span className="font-normal text-neutral-400">({it.selectedSize || 'M'})</span></td>
                        <td className="py-3 text-center">{it.quantity}</td>
                        <td className="py-3 text-right font-mono font-bold">{formatINR(it.price * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-neutral-200 pt-4 space-y-1.5 text-xs text-right font-mono">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Subtotal:</span>
                  <span>{formatINR(selectedInvoiceOrder.subtotal)}</span>
                </div>
                {selectedInvoiceOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Atelier Privilege Discount:</span>
                    <span>- {formatINR(selectedInvoiceOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-neutral-500">Express Courier Shipping:</span>
                  <span>FREE</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-neutral-950 border-t border-neutral-200 pt-2">
                  <span>Grand Total Paid:</span>
                  <span>{formatINR(selectedInvoiceOrder.total)}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center text-xs border-t border-neutral-100">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-neutral-950 text-white font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Official Invoice
                </button>
                <button onClick={() => setSelectedInvoiceOrder(null)} className="text-neutral-500 hover:text-black uppercase text-[10px] font-bold">
                  Close Receipt
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
