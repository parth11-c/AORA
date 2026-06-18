/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Heart, 
  ShoppingBag, 
  Check, 
  X, 
  Sparkles, 
  Star, 
  ChevronRight, 
  Eye, 
  Sliders,
  Ruler,
  TrendingUp,
  Info,
  ChevronLeft
} from 'lucide-react';
import { PRODUCTS, MODEL_FITS, Product, ModelFit } from './data';
import { Navigation } from './components/Navigation';
import { CartDrawer, CartItem } from './components/CartDrawer';

import { GetTheFitAssistant } from './components/GetTheFitAssistant';
import { AccountView } from './components/AccountView';
import { NavigationDrawer } from './components/NavigationDrawer';
import { ContactDrawer } from './components/ContactDrawer';
import { FilterDrawer } from './components/FilterDrawer';

const formatINR = (price: number) => {
  return '₹ ' + new Intl.NumberFormat('en-IN').format(price);
};

function ProductAccordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-neutral-100 py-3 text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left text-[12px] font-sans font-semibold tracking-wider text-neutral-800 uppercase cursor-pointer focus:outline-none"
      >
        <span>{title}</span>
        <span className="text-[14px] font-light transition-transform duration-300 transform">
          {isOpen ? '—' : '>'}
        </span>
      </button>
      {isOpen && (
        <div className="pt-3 pb-1">
          {children}
        </div>
      )}
    </div>
  );
}

export default function App() {
  // Navigation & Filter states
  const [activeCategory, setActiveCategory] = useState<'all' | 'rings' | 'earrings' | 'ear-cuffs' | 'featured' | 'new-arrival'>('all');
  const [activeSort, setActiveSort] = useState<string>('featured');
  const [activeAvailability, setActiveAvailability] = useState<string[]>([]);

  // Staging states for FilterDrawer
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [stagedSort, setStagedSort] = useState<string>('featured');
  const [stagedAvailability, setStagedAvailability] = useState<string[]>([]);
  const [stagedCategory, setStagedCategory] = useState<string>('all');

  const [viewMode, setViewMode] = useState<'home' | 'collection' | 'account' | 'info' | 'product'>('collection');
  const [gridCols, setGridCols] = useState<4 | 2>(4);
  const [infoSubPage, setInfoSubPage] = useState<'story' | 'store' | 'shipping' | 'terms' | 'returns' | 'privacy'>('story');
  
  // Simulated authenticated user state
  const [user, setUser] = useState<{ name: string; email: string; } | null>(null);

  // Unified Navigation Drawer States
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);
  const [navDrawerTab, setNavDrawerTab] = useState<'shop' | 'about' | 'search'>('shop');
  const [isContactOpen, setIsContactOpen] = useState(false);
  
  // Slide drawers trigger flags
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  
  // Selected fit to analyze in GetTheFit (AI Assistant)
  const [selectedFit, setSelectedFit] = useState<ModelFit | null>(null);
  
  // Selected product to preview
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [wishlistToasts, setWishlistToasts] = useState<{ id: string; product: Product }[]>([]);

  // Newsletter subscription states
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubmittingNewsletter, setIsSubmittingNewsletter] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Refs for scrolling navigation
  const fitSectionRef = useRef<HTMLDivElement>(null);
  const catalogSectionRef = useRef<HTMLDivElement>(null);
  const coreHeroRef = useRef<HTMLDivElement>(null);

  // Load a starter item on mount so user sees a gorgeous filled cart state right away
  useEffect(() => {
    const starterProduct = PRODUCTS.find(p => p.id === 'jewel-2'); // Curve Huggies 18K
    const secondProduct = PRODUCTS.find(p => p.id === 'jewel-9'); // Blue Enamel Pavé Ear Cuff
    if (starterProduct && secondProduct) {
      setCartItems([
        {
          id: `${starterProduct.id}-One Size-18K Yellow Gold`,
          product: starterProduct,
          selectedSize: 'One Size',
          selectedColor: '18K Yellow Gold',
          quantity: 2
        },
        {
          id: `${secondProduct.id}-One Size-18K Yellow Gold / Blue Enamel`,
          product: secondProduct,
          selectedSize: 'One Size',
          selectedColor: '18K Yellow Gold / Blue Enamel',
          quantity: 1
        }
      ]);
    }
  }, []);


  // Lock body scroll when any drawer or modal is open
  useEffect(() => {
    const isAnyOverlayOpen = 
      isNavDrawerOpen ||
      isContactOpen ||
      isCartOpen ||
      isWishlistOpen ||
      selectedFit !== null;

    if (isAnyOverlayOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [
    isNavDrawerOpen,
    isContactOpen,
    isCartOpen,
    isWishlistOpen,
    selectedFit
  ]);

  const handleScrollToFit = () => {
    if (viewMode !== 'home') {
      setViewMode('home');
      setTimeout(() => {
        fitSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } else {
      fitSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleScrollToCatalog = () => {
    handleSelectCategory('all');
  };

  const handleSelectCategory = (cat: 'all' | 'rings' | 'earrings' | 'ear-cuffs' | 'featured' | 'new-arrival') => {
    setActiveCategory(cat);
    setViewMode('collection');
    setIsNavDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectCategoryAndPage = (cat: 'all' | 'rings' | 'earrings' | 'ear-cuffs' | 'featured' | 'new-arrival') => {
    setActiveCategory(cat);
    setViewMode('collection');
    setIsNavDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleGoHome = () => {
    setViewMode('home');
    setActiveCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInfoPage = (subPage: 'story' | 'store' | 'shipping' | 'terms' | 'returns' | 'privacy') => {
    setInfoSubPage(subPage);
    setViewMode('info');
    setIsNavDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Add/Update cart functions
  const handleAddToCart = (product: Product, size: string, color: string) => {
    const comboId = `${product.id}-${size}-${color}`;
    setCartItems(prev => {
      const exists = prev.find(item => item.id === comboId);
      if (exists) {
        return prev.map(item => 
          item.id === comboId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: comboId, product, selectedSize: size, selectedColor: color, quantity: 1 }];
    });
  };

  // Bulk add entire outfit look from GetTheFit assistant
  const handleAddMultipleToCart = (productsToAdd: { product: Product, size: string, color: string }[]) => {
    productsToAdd.forEach(item => {
      handleAddToCart(item.product, item.size, item.color);
    });
    setTimeout(() => {
      setIsCartOpen(true);
    }, 1000);
  };

  const handleUpdateCartQuantity = (comboId: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === comboId) {
        const nextQty = item.quantity + delta;
        return nextQty > 0 ? { ...item, quantity: nextQty } : item;
      }
      return item;
    }));
  };

  const handleRemoveCartItem = (comboId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== comboId));
  };

  // Add/Remove wishlist functions
  const triggerWishlistToast = (product: Product) => {
    const id = Math.random().toString(36).substring(2, 9);
    setWishlistToasts(prev => [...prev, { id, product }]);
    setTimeout(() => {
      setWishlistToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleToggleWishlist = (product: Product) => {
    const exists = wishlist.some(item => item.id === product.id);
    if (exists) {
      setWishlist(prev => prev.filter(item => item.id !== product.id));
    } else {
      triggerWishlistToast(product);
      setWishlist(prev => [...prev, product]);
    }
  };

  // Filter and sort helper function
  const getFilteredAndSortedProducts = (category: string, availability: string[], sort: string) => {
    let list = category === 'all'
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === category);

    if (availability.length > 0) {
      list = list.filter(p => {
        // Mock stock: IDs ending in '3' or '7' are out-of-stock (about 20%)
        const isProductInStock = !p.id.endsWith('3') && !p.id.endsWith('7');
        if (availability.includes('in-stock') && !availability.includes('out-of-stock')) {
          return isProductInStock;
        }
        if (availability.includes('out-of-stock') && !availability.includes('in-stock')) {
          return !isProductInStock;
        }
        return true;
      });
    }

    const sorted = [...list];
    if (sort === 'featured') {
      sorted.sort((a, b) => {
        if (a.isBestseller && !b.isBestseller) return -1;
        if (!a.isBestseller && b.isBestseller) return 1;
        return 0;
      });
    } else if (sort === 'relevant') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'bestselling') {
      sorted.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
    } else if (sort === 'title-ascending') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'title-descending') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === 'price-ascending') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-descending') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sort === 'date-ascending') {
      sorted.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sort === 'date-descending') {
      sorted.sort((a, b) => b.id.localeCompare(a.id));
    }

    return sorted;
  };

  const handleOpenFilterDrawer = () => {
    setStagedSort(activeSort);
    setStagedAvailability(activeAvailability);
    setStagedCategory(activeCategory);
    setIsFilterOpen(true);
  };

  const handleApplyFilters = () => {
    setActiveSort(stagedSort);
    setActiveAvailability(stagedAvailability);
    setActiveCategory(stagedCategory as any);
    setIsFilterOpen(false);
  };

  const handleClearAllFilters = () => {
    setStagedSort('featured');
    setStagedAvailability([]);
    setStagedCategory('all');
  };

  const filteredProducts = getFilteredAndSortedProducts(activeCategory, activeAvailability, activeSort);
  const stagedFilteredCount = getFilteredAndSortedProducts(stagedCategory, stagedAvailability, stagedSort).length;

  // New Arrivals products specifically for top section list
  const newArrivals = PRODUCTS.filter(p => p.category === 'new-arrival').slice(0, 3);

  // Best Sellers products specifically for beautiful editorial cards
  const bestSellers = PRODUCTS.filter(p => p.isBestseller === true).slice(0, 4);

  return (
    <div className="w-full min-h-screen bg-[#FAF9F6] text-neutral-800 selection:bg-neutral-800 selection:text-white font-sans overflow-x-clip">
      
      {/* Navigation Brand Header Component */}
      <Navigation 
        cartCount={cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenShopDrawer={() => {
          if (isNavDrawerOpen && navDrawerTab === 'shop') {
            setIsNavDrawerOpen(false);
          } else {
            setNavDrawerTab('shop');
            setIsNavDrawerOpen(true);
          }
        }}
        onGoHome={() => {
          handleGoHome();
          setIsNavDrawerOpen(false);
        }}
        activeCategory={activeCategory}
        onScrollToFit={handleScrollToFit}
        onSelectCategory={handleSelectCategory}
        onOpenAccount={() => { setViewMode('account'); setIsNavDrawerOpen(false); }}
        isHome={viewMode === 'home'}
        user={user}
        onOpenContact={() => { setIsContactOpen(true); setIsNavDrawerOpen(false); }}
        onOpenAbout={() => {
          if (isNavDrawerOpen && navDrawerTab === 'about') {
            setIsNavDrawerOpen(false);
          } else {
            setNavDrawerTab('about');
            setIsNavDrawerOpen(true);
          }
        }}
        onOpenSearch={() => {
          if (isNavDrawerOpen && navDrawerTab === 'search') {
            setIsNavDrawerOpen(false);
          } else {
            setNavDrawerTab('search');
            setIsNavDrawerOpen(true);
          }
        }}
        isNavDrawerOpen={isNavDrawerOpen}
        navDrawerTab={navDrawerTab}
      />

      {viewMode === 'home' && (
        <>
          {/* ULTRA-MODERN SEAMLESS CINEMATIC VIDEO HERO SECTION (Replicates target layout identically) */}
          <section ref={coreHeroRef} className="w-full h-screen relative bg-black overflow-hidden">
        
        {/* Background Looping Video */}
        <div className="absolute inset-0 z-0 select-none">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover brightness-[0.7] contrast-[1.05]"
            referrerPolicy="no-referrer"
          >
            {/* Local luxury fashion video loop */}
            <source src="/HeroVid.mp4" type="video/mp4" />
          </video>
          {/* Subtle overlay gradients for high-end cinematic atmosphere */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/35" />
        </div>

        {/* Centered Collection Branding Hero Title & CTA Button */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center select-none px-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="flex flex-col items-center translate-y-10 md:translate-y-20 lg:translate-y-28"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={handleScrollToCatalog}
                className="w-64 whitespace-nowrap px-6 py-3 flex items-center justify-center text-center border border-white/30 text-white font-sans text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.2em] indent-[0.2em] rounded-none hover:bg-white hover:text-neutral-950 hover:border-white transition-all duration-350 ease-in-out cursor-pointer shadow-xs active:scale-98"
              >
                Explore Collection
              </button>
              <button
                onClick={() => handleSelectCategory('featured')}
                className="w-64 whitespace-nowrap px-6 py-3 flex items-center justify-center text-center border border-white/30 text-white font-sans text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.2em] indent-[0.2em] rounded-none hover:bg-white hover:text-neutral-950 hover:border-white transition-all duration-350 ease-in-out cursor-pointer shadow-xs active:scale-98"
              >
                Best Sellers
              </button>
            </div>
          </motion.div>
        </div>

        {/* Bottom indicator (Scroll down trigger helper) */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-center select-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="text-white/40 text-[11px] tracking-widest uppercase cursor-pointer hover:text-white transition duration-300"
            onClick={handleScrollToCatalog}
          >
            <span className="animate-bounce block text-xs">↓</span>
          </motion.div>
        </div>
      </section>
        </>
      )}

           {viewMode === 'collection' && (
        <div className="pt-28 min-h-[70vh] bg-white">
          {/* Mockup Shop View Header Control Bar */}
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 pt-8 pb-6 border-b border-neutral-100 flex justify-between items-center text-[12px] md:text-[13px] font-sans text-neutral-800 uppercase tracking-widest select-none">
            <div className="flex items-center gap-2">
              <span className="text-neutral-450">View :</span>
              <button 
                onClick={() => setGridCols(4)}
                className={`cursor-pointer hover:text-neutral-900 transition ${gridCols === 4 ? 'font-bold border-b border-black pb-0.5' : 'text-neutral-400'}`}
              >
                Four
              </button>
              <button 
                onClick={() => setGridCols(2)}
                className={`cursor-pointer hover:text-neutral-900 transition ${gridCols === 2 ? 'font-bold border-b border-black pb-0.5' : 'text-neutral-400'}`}
              >
                Two
              </button>
            </div>
             <div>
              <button 
                className="cursor-pointer hover:text-neutral-900 transition"
                onClick={handleOpenFilterDrawer}
              >
                Filter & Sort
              </button>
            </div>
          </div>

          {/* Collection Grid */}
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-12">
            {filteredProducts.length === 0 ? (
              <div className="py-24 text-center text-neutral-500 font-sans tracking-[0.2em] uppercase text-xs">
                No designs registered in this collection folder.
              </div>
            ) : (
              <div className={`grid ${gridCols === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-2'} gap-x-8 gap-y-12`}>
                {filteredProducts.map((p) => {
                  return (
                    <div 
                      key={p.id}
                      onClick={() => {
                        setSelectedProduct(p);
                        setViewMode('product');
                        window.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                      className="group cursor-pointer flex flex-col text-left"
                    >
                      {/* Clean white box with aspect ratios */}
                      <div className="aspect-[4/5] rounded-none overflow-hidden bg-neutral-50 border border-neutral-100 relative hover:shadow-sm transition duration-500">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="w-full h-full object-cover group-hover:scale-101 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Title and Price */}
                      <div className="mt-4 space-y-1 px-0.5">
                        <h3 className="text-[12px] sm:text-[13px] font-sans font-bold text-neutral-900 tracking-wider uppercase group-hover:text-neutral-700 transition">
                          {p.name}
                        </h3>
                        <span className="text-[11px] sm:text-[12px] font-sans font-light text-neutral-550 block">
                          {formatINR(p.price)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'product' && selectedProduct && (
        <div className="pt-28 pb-20 min-h-[85vh] bg-white">
          <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12">
            
            {/* Two Column details structure */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
              
              {/* Left Column: Product images (Stacked vertically on desktop, swipe carousel on mobile) */}
              <div className="md:col-span-7 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible snap-x snap-mandatory md:snap-none space-x-4 md:space-x-0 md:space-y-6 pr-2 scrollbar-none pb-4 md:pb-0">
                {selectedProduct.images && selectedProduct.images.length > 0 ? (
                  selectedProduct.images.map((imgUrl, idx) => (
                    <div key={idx} className="bg-neutral-50 overflow-hidden border border-neutral-100/50 flex-shrink-0 w-[85vw] md:w-full snap-center">
                      <img
                        src={imgUrl}
                        alt={`${selectedProduct.name} view ${idx + 1}`}
                        className="w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))
                ) : (
                  <div className="bg-neutral-50 aspect-[4/5] flex items-center justify-center border border-neutral-100 w-full flex-shrink-0">
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>

              {/* Right Column: Sticky details */}
              <div className="md:col-span-5 sticky top-28 space-y-6 text-left">
                {/* Category Breadcrumb */}
                <div className="text-[11px] font-sans tracking-[0.15em] text-neutral-400 uppercase font-semibold">
                  {selectedProduct.category}
                </div>

                {/* Title and Wishlist Heart */}
                <div className="flex justify-between items-start gap-4">
                  <h1 className="text-xl sm:text-2xl font-sans font-bold tracking-wider text-neutral-900 uppercase">
                    {selectedProduct.name}
                  </h1>
                  <button
                    onClick={() => handleToggleWishlist(selectedProduct)}
                    className="p-1 hover:opacity-50 transition cursor-pointer"
                  >
                    <Heart 
                      className={`w-5 h-5 ${
                        wishlist.some(item => item.id === selectedProduct.id)
                          ? 'text-red-500 fill-current'
                          : 'text-neutral-800'
                      }`}
                    />
                  </button>
                </div>

                {/* Price */}
                <div className="text-[16px] sm:text-[18px] font-sans text-neutral-900 font-semibold mt-1">
                  {formatINR(selectedProduct.price)}
                </div>

                {/* Model Swatch Image Card (Image 2 style) */}
                <div className="flex items-center gap-4 py-3 border-y border-neutral-100 mt-2">
                  <div className="w-16 h-20 bg-neutral-50 border border-neutral-200 overflow-hidden flex-shrink-0">
                    <img 
                      src={selectedProduct.images[1] || selectedProduct.image} 
                      alt="Styling swatch" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] font-mono tracking-widest text-[#B58A3D] uppercase font-bold block">
                      STYLING SWATCH
                    </span>
                    <p className="text-[11px] text-neutral-500 max-w-[200px] leading-snug mt-1 font-light">
                      Visualized on-model detail view under professional studio exposure.
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-[13px] font-sans text-neutral-600 leading-relaxed font-light mt-4">
                  {selectedProduct.description}
                </p>

                {/* Product Code & Shipping Indicator */}
                <div className="space-y-1.5 pt-2">
                  <div className="text-[12px] font-sans text-neutral-500 flex items-center gap-2">
                    <span className="font-medium">Product Code:</span>
                    <span className="text-neutral-800">TBS-{selectedProduct.id.toUpperCase()}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(`TBS-${selectedProduct.id.toUpperCase()}`);
                        alert("Product code copied!");
                      }}
                      className="p-0.5 hover:text-black transition"
                      title="Copy Product Code"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  </div>

                  <div className="text-[12px] font-sans text-neutral-800 italic font-medium">
                    Ready to ship
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-4 border-t border-neutral-100">
                  <button
                    onClick={() => {
                      handleAddToCart(selectedProduct, 'One Size', '18K Yellow Gold');
                      setIsCartOpen(true);
                    }}
                    className="w-full bg-black hover:bg-neutral-900 text-white py-3.5 flex items-center justify-center text-center text-[11px] font-sans font-bold tracking-[0.2em] indent-[0.2em] uppercase transition cursor-pointer"
                  >
                    ADD TO CART
                  </button>

                  <button
                    onClick={() => {
                      alert(`Enquiry for ${selectedProduct.name} has been initiated.`);
                    }}
                    className="w-full bg-white hover:bg-neutral-50 text-black border border-black py-3.5 flex items-center justify-center text-center text-[11px] font-sans font-bold tracking-[0.2em] indent-[0.2em] uppercase transition cursor-pointer"
                  >
                    ENQUIRE
                  </button>
                </div>

                {/* Accordion Tabs */}
                <div className="pt-4 border-t border-neutral-100 space-y-1">
                  <ProductAccordion title="Product Details">
                    <ul className="list-disc list-inside space-y-1 text-neutral-500 font-light text-[12px]">
                      {selectedProduct.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  </ProductAccordion>

                  <ProductAccordion title="Delivery & Returns">
                    <p className="text-neutral-500 font-light text-[12px] leading-relaxed">
                      Complimentary fully-secured priority shipping across India. Standard dispatch within 2-4 business days. Returns accepted within 14 days under original seal certification.
                    </p>
                  </ProductAccordion>
                </div>
              </div>

            </div>

            {/* RELATED PRODUCTS BOTTOM CAROUSEL / GRID SECTION */}
            <div className="mt-28 pt-16 border-t border-neutral-100 text-left">
              <div className="flex gap-8 border-b border-neutral-100 pb-3 mb-8 text-[11px] font-sans font-bold tracking-[0.2em] uppercase">
                <span className="text-neutral-900 border-b border-black pb-3 cursor-pointer">
                  RELATED PRODUCTS
                </span>
                <span className="text-neutral-400 cursor-pointer hover:text-neutral-600 transition pb-3">
                  RECENTLY VIEWED
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                {PRODUCTS.filter(p => p.id !== selectedProduct.id).slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedProduct(p);
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                    className="group cursor-pointer flex flex-col text-left"
                  >
                    <div className="aspect-[4/5] bg-neutral-50 overflow-hidden border border-neutral-100">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-101 transition duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="mt-4 space-y-1">
                      <h4 className="text-[12px] font-sans font-bold tracking-wide text-neutral-800 uppercase group-hover:text-neutral-900 transition">
                        {p.name}
                      </h4>
                      <span className="text-[11px] font-sans text-neutral-500 block font-light">
                        {formatINR(p.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {viewMode === 'account' && (
        <div className="pt-10">
          <AccountView
            user={user}
            onLogin={(email, name) => setUser({ email, name: name || 'Patron' })}
            onLogout={() => setUser(null)}
            onGoHome={handleGoHome}
            wishlist={wishlist}
            onOpenWishlist={() => setIsWishlistOpen(true)}
            cartCount={cartItems.reduce((acc, curr) => acc + curr.quantity, 0)}
            onOpenCart={() => setIsCartOpen(true)}
            onSelectProduct={(product) => {
              setSelectedProduct(product);
              setViewMode('product');
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          />
        </div>
      )}

      {viewMode === 'info' && (
        <div id="atelier-editorial-page" className="pt-28 pb-20 min-h-[85vh] flex flex-col bg-neutral-50/40">
          <div className="max-w-[1300px] w-full mx-auto px-6 md:px-12">
            
            {/* Breadcrumb / Editorial Sub-Header */}
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-neutral-400 font-sans pb-4 border-b border-neutral-100">
              <button 
                id="editorial-home-btn"
                onClick={handleGoHome} 
                className="hover:text-neutral-900 transition-colors cursor-pointer"
              >
                Atelier Home
              </button>
              <span>/</span>
              <span className="text-[#B58A3D] font-bold">{
                infoSubPage === 'story' ? 'The Aora Story' :
                infoSubPage === 'store' ? 'Atelier Locations' :
                infoSubPage === 'shipping' ? 'Shipping Policy' :
                infoSubPage === 'terms' ? 'Terms of Service' :
                infoSubPage === 'returns' ? 'Return Policy' :
                'Privacy Policy'
              }</span>
            </div>

            <div className="flex flex-col lg:flex-row gap-12 mt-10">
              {/* Sidebar Navigation */}
              <div className="w-full lg:w-1/4 flex flex-col gap-1 pr-6 border-r border-neutral-150/50">
                <span className="text-[10px] font-mono tracking-[0.2em] text-[#B58A3D] uppercase font-bold block mb-4 text-left">
                  Atelier Navigation
                </span>
                
                {[
                  { key: 'story', label: 'The Aora Story' },
                  { key: 'store', label: 'Atelier Locations' },
                  { key: 'shipping', label: 'Shipping Policy' },
                  { key: 'returns', label: 'Returns & Cancellation' },
                  { key: 'terms', label: 'Terms of Service' },
                  { key: 'privacy', label: 'Privacy Policy' }
                ].map((item) => (
                  <button
                    id={`sidebar-link-${item.key}`}
                    key={item.key}
                    onClick={() => handleOpenInfoPage(item.key as any)}
                    className={`py-3.5 px-4 text-[12px] font-sans font-semibold uppercase tracking-[0.16em] text-left border-l-2 transition-colors duration-200 cursor-pointer flex items-center justify-between group ${
                      infoSubPage === item.key 
                        ? 'border-[#B58A3D] text-[#B58A3D] bg-neutral-150/20' 
                        : 'border-transparent text-neutral-500 hover:text-neutral-900 hover:border-neutral-200 hover:bg-neutral-50/50'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      infoSubPage === item.key ? 'translate-x-1 text-[#B58A3D]' : 'text-neutral-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-neutral-400'
                    }`} />
                  </button>
                ))}
              </div>

              {/* Main Content Area */}
              <div className="flex-1 min-w-0 bg-white border border-neutral-100 p-8 md:p-12 shadow-sm rounded-none relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={infoSubPage}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full text-left"
                  >
                    {infoSubPage === 'story' && (
                      <div className="flex flex-col md:flex-row gap-8 items-stretch">
                        <div className="w-full md:w-5/12 min-h-[300px] bg-neutral-100 overflow-hidden relative rounded-none">
                          <img
                            src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600"
                            alt="Fine Atelier Workshop"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute bottom-4 left-4 bg-white/95 px-2.5 py-1 text-[8px] font-mono tracking-widest uppercase shadow-sm">
                            ATELIER WORKSHOP / NO. 04
                          </span>
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-2">
                          <div className="space-y-6">
                            <div className="space-y-1">
                              <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">ATELIER DIRECTIVE</span>
                              <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900 leading-tight">
                                THE AORA STORY
                              </h2>
                            </div>

                            <div className="space-y-4 font-serif italic text-neutral-600 text-[14.5px] leading-relaxed">
                              <p>
                                Established with a devotion to structural purity and raw precious metals, <strong className="font-sans not-italic font-bold text-neutral-900">AORA</strong> represents the intersection of luxury architectural jewelry and handcrafted metalsmithing.
                              </p>
                              <p>
                                Bypassing standard seasonal fashion schedules, our private studio manufactures jewelry and hand-finished architectural settings close to origin channels.
                              </p>
                              <p>
                                We believe luxury resides in complete transparency—valuing ethical craftsmanship, circular post-consumer certified materials, and rich precious gems above volume.
                              </p>
                            </div>
                          </div>

                          <div className="pt-8 border-t border-neutral-100 flex flex-col gap-1 mt-6">
                            <span className="font-display text-xs tracking-widest uppercase text-neutral-900 font-bold">AORA</span>
                            <div className="text-[8px] font-mono text-neutral-400 uppercase tracking-widest flex gap-2">
                              <span>MUMBAI</span>
                              <span>•</span>
                              <span>MILAN</span>
                              <span>•</span>
                              <span>NEW YORK</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {infoSubPage === 'store' && (
                      <div className="space-y-8">
                        <div className="space-y-2 border-b border-neutral-100 pb-5">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">Atelier Locations</span>
                          <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900">Our Flagship Hubs</h2>
                          <p className="text-xs font-serif text-neutral-500 leading-relaxed italic max-w-2xl pt-2">
                            Join us at our flagships and physical archives to experience tactile custom draping services, personalized style diagnostics, and private collection displays.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                          {/* Mumbai */}
                          <div className="p-6 border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors duration-300 space-y-4 rounded-none">
                            <span className="text-[9px] font-mono tracking-wider text-[#B58A3D] uppercase font-bold block">01 / India</span>
                            <h4 className="text-sm font-sans font-bold text-neutral-950 tracking-wider uppercase">THE COLABA CHAMBERS</h4>
                            <p className="text-[11.5px] text-neutral-600 leading-relaxed font-sans">
                              Ground Floor, Standard Building<br />
                              Colaba, Mumbai, India - 400001
                            </p>
                            <div className="pt-2 border-t border-neutral-200/60 flex flex-col gap-0.5">
                              <span className="text-[9px] font-mono text-neutral-400 block uppercase tracking-wider">Hours</span>
                              <span className="text-[11px] font-sans text-neutral-800 font-medium">11:00 AM - 8:00 PM IST</span>
                            </div>
                          </div>

                          {/* Milan */}
                          <div className="p-6 border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors duration-300 space-y-4 rounded-none">
                            <span className="text-[9px] font-mono tracking-wider text-[#B58A3D] uppercase font-bold block">02 / Italy</span>
                            <h4 className="text-sm font-sans font-bold text-neutral-950 tracking-wider uppercase">VIA DELLA SPIGA ATELIER</h4>
                            <p className="text-[11.5px] text-neutral-600 leading-relaxed font-sans">
                              Cortile Interno, Piano 1<br />
                              Milan, Italy - 20121
                            </p>
                            <div className="pt-2 border-t border-neutral-200/60 flex flex-col gap-0.5">
                              <span className="text-[9px] font-mono text-neutral-400 block uppercase tracking-wider">Hours</span>
                              <span className="text-[11px] font-sans text-neutral-800 font-medium">By Private Disclosures Only</span>
                            </div>
                          </div>

                          {/* New York */}
                          <div className="p-6 border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors duration-300 space-y-4 rounded-none">
                            <span className="text-[9px] font-mono tracking-wider text-[#B58A3D] uppercase font-bold block">03 / USA</span>
                            <h4 className="text-sm font-sans font-bold text-neutral-950 tracking-wider uppercase">MERCER STREET SALON</h4>
                            <p className="text-[11.5px] text-neutral-600 leading-relaxed font-sans">
                              74 Mercer St, Third Floor<br />
                              Soho, New York, NY - 10012
                            </p>
                            <div className="pt-2 border-t border-neutral-200/60 flex flex-col gap-0.5">
                              <span className="text-[9px] font-mono text-neutral-400 block uppercase tracking-wider">Hours</span>
                              <span className="text-[11px] font-sans text-neutral-800 font-medium">10:00 AM - 7:00 PM EST</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-5 border border-dashed border-neutral-200 bg-neutral-50/30 text-center text-xs text-neutral-500 font-sans tracking-wide mt-6 leading-relaxed rounded-none">
                          For private fitting requests or bespoke commission inquiries at any of our ateliers, please contact our physical support channels via <button onClick={() => setIsContactOpen(true)} className="font-bold underline text-neutral-800 hover:text-[#B58A3D] cursor-pointer">Private Bookings</button>.
                        </div>
                      </div>
                    )}

                    {infoSubPage === 'shipping' && (
                      <div className="space-y-6">
                        <div className="border-b border-neutral-100 pb-5">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">Atelier Logistics</span>
                          <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900 mt-1">Shipping & Convergence Policy</h2>
                        </div>

                        <div className="space-y-6 text-neutral-700 text-[13px] leading-relaxed">
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 1. Worldwide Courier Channels
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              AORA commissions secure, priority air transport routes for all orders. Since each jewelry selection undergoes meticulous engineering, expect processing within 2–4 business days.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 2. Duties & Taxes
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              Any required duties or regional customs tariffs are assessed transparently during checkout or processed according to dynamic destination terminal schedules.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 3. Direct Signature Handover
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              To secure value, all luxury garments and raw silk commissions are transported in tamper-evident materials and require a live digital signature on physical delivery.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {infoSubPage === 'returns' && (
                      <div className="space-y-6">
                        <div className="border-b border-neutral-100 pb-5">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">Atelier Authentication</span>
                          <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900 mt-1">Return & exchange Policy</h2>
                        </div>

                        <div className="space-y-6 text-neutral-700 text-[13px] leading-relaxed">
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 1. Atelier Verification Standard
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              To secure carbon neutrality, we encourage utilizing our integrated sizers and "Get the Fit Assistant" tool prior to order checkouts.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 2. 14-Day Return Window
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              If you are not entirely comfortable with your selected order, you may initiate a secure return process within 14 calendar days of your signed package delivery. Items must remain in unworn, unwashed, and original protective packaging tags.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 3. Return Consignments
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              Simply contact our concierge to schedule a complimentary home collection. All pieces undergo strict laboratory review before a dynamic refund is posted to your primary secure payment credentials.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {infoSubPage === 'terms' && (
                      <div className="space-y-6">
                        <div className="border-b border-neutral-100 pb-5">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">Atelier Covenant</span>
                          <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900 mt-1">Terms of Service</h2>
                        </div>

                        <div className="space-y-6 text-neutral-700 text-[13px] leading-relaxed">
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 1. Material Devotion
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              By accessing the AORA digital design systems or allocating commissions, you consent to our structural integrity frameworks. All specifications represent artisanal precision.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 2. Limited Releases
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              We manufacture garments and tailored knits in limited, single-allocation runs to minimize structural waste and uphold standard ethical work mandates. We reserve final distribution discretion.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 3. User Accounts & Archive Secure Pass
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              As a patron of AORA, any credentials created grant you exclusive secure authorization logs. Patrons pledge to uphold luxury atelier codes, respecting design integrity.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {infoSubPage === 'privacy' && (
                      <div className="space-y-6">
                        <div className="border-b border-neutral-100 pb-5">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-[#B58A3D] uppercase font-bold">Atelier Cryptography</span>
                          <h2 className="text-3xl font-display font-light uppercase tracking-widest text-neutral-900 mt-1">Confidentiality & Privacy Policy</h2>
                        </div>

                        <div className="space-y-6 text-neutral-700 text-[13px] leading-relaxed">
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 1. Absolute Discretion
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              Any client profile telemetry, dimensional measurements, and order logs remain fully encrypted. We never lease or distribute your digital records.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 2. Secure Sizing Storage
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              Physical fit measurements stored inside our AI Diagnostic registry exist strictly to offer bespoke personalization tips. You may wipe these records anytime by requesting.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-[13px] font-sans font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-[#B58A3D] rounded-full"></span> 3. Atelier Data Protection
                            </h3>
                            <p className="pl-3.5 text-neutral-600 font-light">
                              Your connections across our web systems undergo military-grade layer socket protection, ensuring your financial and dimensional privacy remains secure.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* PERFECTLY REPRODUCED NEWSLETTER SUBSCRIPTION SECTION */}
      <section className="w-full bg-white pt-24 pb-16 px-6 text-center">
        <div className="max-w-xl mx-auto space-y-5">
          <h3 className="text-[12px] md:text-[13px] font-sans font-bold uppercase tracking-[0.2em] text-neutral-900">
            SIGN UP FOR THE NEWSLETTER
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] font-sans text-[#4c4c4c] font-light tracking-wide max-w-sm mx-auto leading-relaxed">
            Sign up to discover new collections,<br />
            curated edits, events, and more
          </p>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (!newsletterEmail) return;
              setIsSubmittingNewsletter(true);
              setTimeout(() => {
                setIsSubmittingNewsletter(false);
                setNewsletterSubscribed(true);
                setNewsletterEmail('');
              }, 1200);
            }}
            className="pt-6 max-w-lg mx-auto"
          >
            {newsletterSubscribed ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[11px] font-sans text-neutral-900 uppercase tracking-widest py-3 font-semibold"
              >
                ✓ Thank you for subscribing.
              </motion.div>
            ) : (
              <div id="newsletter-form-row" className="flex border-b border-neutral-300 focus-within:border-neutral-950 transition-colors duration-300 pb-1.5">
                <input 
                  type="email" 
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter Mail Address"
                  required
                  disabled={isSubmittingNewsletter}
                  className="flex-1 bg-transparent py-2 text-[12px] sm:text-[13px] text-neutral-900 placeholder-neutral-400 focus:outline-none font-sans"
                />
                <button
                  type="submit"
                  disabled={isSubmittingNewsletter}
                  className="px-2 text-[12px] sm:text-[13px] font-sans text-neutral-500 hover:text-black uppercase tracking-wider transition-colors duration-300 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingNewsletter ? "Signing Up..." : "Sign Up"}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* LUXURY EDITORIAL FOOTER SECTION */}
      <footer className="w-full bg-white text-neutral-800 pb-16 px-6 md:px-12 sm:px-8 border-t border-neutral-100">
        <div className="max-w-[1300px] mx-auto pt-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-12 text-left">
            
            {/* Column 1: CUSTOMER CARE */}
            <div className="space-y-5">
              <span className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-950 block">
                CUSTOMER CARE
              </span>
              <div className="space-y-3.5 text-[12.5px] font-sans text-neutral-600 tracking-wide font-normal">
                <div>
                  <button 
                    onClick={() => setIsContactOpen(true)}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Contact Us
                  </button>
                </div>
                <div>
                  <button 
                    onClick={() => handleOpenInfoPage('shipping')}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Shipping Policy
                  </button>
                </div>
                <div>
                  <button 
                    onClick={() => handleOpenInfoPage('terms')}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Terms of Service
                  </button>
                </div>
                <div>
                  <button 
                    onClick={() => handleOpenInfoPage('returns')}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Return and Cancellation Policy
                  </button>
                </div>
              </div>
            </div>

            {/* Column 2: OUR BRAND */}
            <div className="space-y-5">
              <span className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-950 block">
                OUR BRAND
              </span>
              <div className="space-y-3.5 text-[12.5px] font-sans text-neutral-600 tracking-wide font-normal">
                <div>
                  <button 
                    onClick={() => { setNavDrawerTab('about'); setIsNavDrawerOpen(true); }}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    About Us
                  </button>
                </div>
                <div>
                  <button 
                    onClick={() => handleOpenInfoPage('store')}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Our Store
                  </button>
                </div>
                <div>
                  <button 
                    onClick={() => handleOpenInfoPage('story')}
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Resources
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: COMMUNITY */}
            <div className="space-y-5">
              <span className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-950 block">
                COMMUNITY
              </span>
              <div className="space-y-3.5 text-[12.5px] font-sans text-neutral-600 tracking-wide font-normal">
                <div>
                  <a 
                    href="https://instagram.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Instagram
                  </a>
                </div>
                <div>
                  <a 
                    href="https://facebook.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    Facebook
                  </a>
                </div>
                <div>
                  <a 
                    href="https://linkedin.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-neutral-950 transition duration-200 cursor-pointer block text-left"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>

            {/* Column 4: SHIPPING TO INDIA */}
            <div className="space-y-5">
              <span className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-950 block">
                SHIPPING TO INDIA
              </span>
              <div className="text-[12.5px] font-sans text-neutral-600 leading-relaxed tracking-wide font-normal">
                For any queries <button onClick={() => setIsContactOpen(true)} className="font-bold underline text-black hover:opacity-80 transition duration-200 cursor-pointer">Contact Us</button>
              </div>
            </div>

          </div>

          {/* Sub-footer bottom bar */}
          <div className="border-t border-[#f0f0f0] mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center text-[12.5px] font-sans text-neutral-500 tracking-wide">
            <div>
              <span>&copy; AORA 2026</span>
            </div>
            <div className="flex space-x-8 mt-4 sm:mt-0 font-normal">
              <button 
                onClick={() => handleOpenInfoPage('terms')} 
                className="hover:text-neutral-900 transition duration-200 cursor-pointer text-neutral-600"
              >
                Terms of Service
              </button>
              <button 
                onClick={() => handleOpenInfoPage('privacy')} 
                className="hover:text-neutral-900 transition duration-200 cursor-pointer text-neutral-600"
              >
                Privacy Policy
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* Slide Drawers & Modal Overlays */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      {/* Standalone Right-Side Contact Drawer */}
      <ContactDrawer 
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        user={user}
      />

      {/* Filter and Sort Right-Side Drawer */}
      <FilterDrawer 
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        selectedSort={stagedSort}
        onSelectSort={setStagedSort}
        selectedAvailability={stagedAvailability}
        onUpdateAvailability={setStagedAvailability}
        selectedCategory={stagedCategory}
        onSelectCategory={setStagedCategory}
        totalFilteredCount={stagedFilteredCount}
        onClearAll={handleClearAllFilters}
        onApply={handleApplyFilters}
      />

      {/* Wishlist Drawer Panel */}
      <AnimatePresence>
        {isWishlistOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWishlistOpen(false)}
              className="fixed inset-0 bg-black z-[80] pointer-events-auto"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-white text-neutral-950 z-[80] shadow-2xl flex flex-col pointer-events-auto border-l border-neutral-100"
            >
              {/* Header - Identical to Contact Drawer */}
              <div className="px-6 py-5 border-b border-neutral-100/80 flex items-center justify-between bg-white">
                <h2 className="text-[14px] sm:text-[15px] font-sans font-normal tracking-wide text-neutral-900 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-neutral-800 fill-neutral-800 stroke-[1]" />
                  Your Wishlist ({wishlist.length})
                </h2>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="p-1 hover:opacity-50 transition cursor-pointer"
                  aria-label="Close Wishlist Drawer"
                >
                  <X className="w-[18px] h-[18px] text-neutral-800 stroke-[1.2]" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-white">
                {wishlist.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-16">
                    <Heart className="w-8 h-8 text-neutral-300 mb-4 stroke-[1]" />
                    <p className="text-[11.5px] font-sans font-bold uppercase tracking-[0.18em] text-neutral-400">WISHLIST IS EMPTY</p>
                    <p className="text-[12.5px] text-neutral-500 mt-2 max-w-xs leading-relaxed font-light">
                      Save couture while browsing to queue or compare them side-by-side.
                    </p>
                  </div>
                ) : (
                  wishlist.map(p => (
                    <div 
                      key={p.id} 
                      className="flex gap-4 p-3 bg-white border border-neutral-100/80 hover:border-neutral-400/60 transition duration-300 cursor-pointer flex-shrink-0"
                      onClick={() => {
                        setSelectedProduct(p);
                        setViewMode('product');
                        setIsWishlistOpen(false);
                        window.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                    >
                      <div className="w-14 h-18 bg-neutral-50 overflow-hidden border border-neutral-100/50">
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 text-left flex flex-col justify-between py-0.5">
                        <div className="space-y-0.5">
                          <h4 className="text-[12px] font-sans font-medium tracking-wide text-neutral-950 uppercase truncate">{p.name}</h4>
                          <span className="text-[11px] font-sans text-neutral-500 block font-light">${p.price}</span>
                        </div>
                        <span className="text-[10.5px] font-sans font-medium text-[#B58A3D] uppercase tracking-wider flex items-center gap-1 mt-1">
                          View Details <ChevronRight className="w-3 h-3 stroke-[1.5]" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Adaptive Fit Styling Adviser Drawer */}
      <GetTheFitAssistant 
        isOpen={selectedFit !== null}
        onClose={() => setSelectedFit(null)}
        fit={selectedFit}
        onAddMultipleToCart={handleAddMultipleToCart}
      />



      {/* Subtle Wishlist Toast HUD */}
      <div className="fixed top-24 right-4 sm:right-6 z-[100] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        <AnimatePresence>
          {wishlistToasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="pointer-events-auto w-full bg-white text-neutral-900 border border-neutral-100/90 shadow-xl p-3 flex gap-4 items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-12 bg-neutral-50 overflow-hidden border border-neutral-105 flex-shrink-0">
                  <img
                    src={toast.product.image}
                    alt={toast.product.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="min-w-0 flex flex-col text-left">
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.16em] text-[#B58A3D] flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-500 fill-current" /> Saved to Wishlist
                  </span>
                  <p className="text-[12px] font-sans font-medium text-neutral-950 truncate max-w-[170px] uppercase mt-0.5">
                    {toast.product.name}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    setIsWishlistOpen(true);
                    setWishlistToasts(prev => prev.filter(t => t.id !== toast.id));
                  }}
                  className="text-[10.5px] font-sans font-semibold tracking-wider text-neutral-900 hover:text-[#B58A3D] border-b border-neutral-800 pb-0.5 hover:border-[#B58A3D] transition-colors uppercase whitespace-nowrap cursor-pointer"
                >
                  View
                </button>
                <button
                  onClick={() => {
                    setWishlistToasts(prev => prev.filter(t => t.id !== toast.id));
                  }}
                  className="p-1 hover:opacity-50 transition-opacity cursor-pointer"
                  aria-label="Close Notification"
                >
                  <X className="w-3.5 h-3.5 text-neutral-400 stroke-[1.5]" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>



      {/* Unified Left Navigation Drawer */}
      <NavigationDrawer
        isOpen={isNavDrawerOpen}
        onClose={() => setIsNavDrawerOpen(false)}
        activeTab={navDrawerTab}
        setActiveTab={setNavDrawerTab}
        onSelectCategoryAndPage={handleSelectCategoryAndPage}
        onSelectProduct={(product) => {
          setSelectedProduct(product);
          setViewMode('product');
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenStoreModal={() => handleOpenInfoPage('store')}
        onOpenMeetModal={() => handleOpenInfoPage('story')}
        user={user}
        onOpenAccount={() => { setViewMode('account'); setIsNavDrawerOpen(false); }}
        onOpenContact={() => { setIsContactOpen(true); setIsNavDrawerOpen(false); }}
      />
    </div>
  );
}
