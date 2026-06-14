/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Heart, ShoppingBag, User } from 'lucide-react';

interface NavigationProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenShopDrawer: () => void;
  onGoHome: () => void;
  onScrollToFit: () => void;
  activeCategory: string;
  onSelectCategory: (category: 'all' | 'men' | 'women' | 'kids' | 'featured' | 'new-arrival') => void;
  onOpenAccount: () => void;
  isHome: boolean;
  user: { name: string; email: string; } | null;
  onOpenContact: () => void;
  onOpenAbout: () => void;
  onOpenSearch: () => void;
  
  // High-fidelity active tab coordination
  isNavDrawerOpen?: boolean;
  navDrawerTab?: 'shop' | 'about' | 'search';
}

export function Navigation({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenShopDrawer,
  onGoHome,
  onScrollToFit,
  activeCategory,
  onSelectCategory,
  onOpenAccount,
  isHome,
  user,
  onOpenContact,
  onOpenAbout,
  onOpenSearch,
  isNavDrawerOpen = false,
  navDrawerTab = 'shop'
}: NavigationProps) {
  // Use homepage dark header (transparent over media) when homepage is active
  const isDarkHeader = isHome;

  return (
    <div className="absolute top-0 left-0 right-0 h-20 md:h-[84px] pointer-events-none z-auto">
      {/* 
        LAYER 1: Navbar Background Canvas (z-30, lower than drawer z-50 and backdrop z-50)
        Thus, the drawer backdrop/panel naturally slides over this background layer.
      */}
      <div 
        className={`absolute inset-0 transition-all duration-500 z-10 ${
          isDarkHeader 
            ? 'bg-gradient-to-b from-black/60 via-black/20 to-transparent' 
            : 'bg-white border-b border-neutral-200/50 shadow-xs'
        }`}
        style={{ zIndex: 30 }}
      />

      {/* 
        LAYER 2: Interactive Content of the Navbar
        Left block stays on top of sliding drawer (z-60), while center and right blocks go behind drawer backdrop (z-40).
      */}
      <div 
        className="relative w-full max-w-[1500px] mx-auto px-6 md:px-12 h-full flex items-center justify-between pointer-events-auto z-auto"
      >
        
        {/* LEFT NAV BLOCK: Shop, About Us, Search (On top of drawer: z-[60]) */}
        <div className="flex items-center space-x-6 lg:space-x-8 text-[10px] md:text-[11.5px] font-sans font-medium tracking-[0.2em] uppercase relative z-[60]">
          {/* Shop Option with Drawer */}
          <button 
            id="nav-shop-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'shop' ? undefined : onOpenShopDrawer}
            className={`transition duration-300 py-1.5 focus:outline-none cursor-pointer border-b ${
              isNavDrawerOpen
                ? navDrawerTab === 'shop'
                  ? 'text-neutral-900 font-bold border-neutral-900 pointer-events-none'
                  : 'text-neutral-400 border-transparent hover:text-neutral-600'
                : isDarkHeader
                  ? 'text-white border-transparent hover:opacity-75'
                  : 'text-neutral-900 border-transparent hover:opacity-60'
            }`}
          >
            Shop
          </button>

          {/* About Us Link */}
          <button 
            id="nav-about-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'about' ? undefined : onOpenAbout}
            className={`transition duration-300 py-1.5 focus:outline-none cursor-pointer border-b ${
              isNavDrawerOpen
                ? navDrawerTab === 'about'
                  ? 'text-neutral-900 font-bold border-neutral-900 pointer-events-none'
                  : 'text-neutral-400 border-transparent hover:text-neutral-600'
                : isDarkHeader
                  ? 'text-white border-transparent hover:opacity-75'
                  : 'text-neutral-900 border-transparent hover:opacity-60'
            }`}
          >
            About Us
          </button>

          {/* Search Trigger */}
          <button 
            id="nav-search-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'search' ? undefined : onOpenSearch} 
            className={`transition duration-300 flex items-center gap-1.5 focus:outline-none cursor-pointer py-1.5 border-b ${
              isNavDrawerOpen
                ? navDrawerTab === 'search'
                  ? 'text-neutral-900 font-bold border-neutral-900 pointer-events-none'
                  : 'text-neutral-400 border-transparent hover:text-neutral-600'
                : isDarkHeader
                  ? 'text-white border-transparent hover:opacity-75'
                  : 'text-neutral-900 border-transparent hover:opacity-60'
            }`}
          >
            <Search className="w-3 h-3 stroke-[2]" />
            <span>Search</span>
          </button>
        </div>

        {/* CENTER COLUMN: Stunning AORA branding (Below drawer backdrop/panel: z-40) */}
        <div className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-auto z-40">
          <button 
            onClick={onGoHome} 
            className="font-display font-light text-xl sm:text-2xl md:text-3.5xl tracking-[0.3em] uppercase hover:opacity-75 transition duration-500 block focus:outline-none leading-tight"
            style={{ 
              color: isDarkHeader ? '#ffffff' : '#000000' 
            }}
          >
            AORA
          </button>
          <span className={`text-[6px] md:text-[7px] font-mono tracking-[0.45em] uppercase block -mt-0.5 select-none ${
            isDarkHeader ? 'text-neutral-300' : 'text-neutral-500'
          }`}>
            HAUTE COUTURE
          </span>
        </div>

        {/* RIGHT NAV BLOCK: Contact Us, Account, Wishlist, Cart (Below drawer backdrop/panel: z-40) */}
        <div className={`flex items-center space-x-4 lg:space-x-6 text-[10px] md:text-[11.5px] font-sans font-medium tracking-[0.2em] uppercase justify-end relative z-40 ${
          isDarkHeader ? 'text-white' : 'text-neutral-900'
        }`}>
          
          {/* Contact Us */}
          <button 
            id="nav-contact-btn"
            onClick={onOpenContact}
            className="hidden lg:inline-block transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-75"
          >
            Contact Us
          </button>

          {/* Account Button */}
          <button 
            id="nav-account-btn"
            onClick={onOpenAccount}
            className="transition duration-300 py-1.5 focus:outline-none flex items-center justify-center cursor-pointer relative hover:opacity-75"
            title={user ? `Account (${user.name})` : 'Account'}
          >
            <User className="w-4.5 h-4.5 stroke-[1.8]" />
            {user && (
              <span className="absolute top-1 right-0.5 w-1.5 h-1.5 bg-[#B58A3D] rounded-full animate-pulse" />
            )}
          </button>

          {/* Wishlist Button */}
          <button 
            id="nav-wishlist-btn"
            onClick={onOpenWishlist}
            className="transition duration-300 py-1.5 relative focus:outline-none flex items-center justify-center cursor-pointer hover:opacity-75"
            title="Wishlist"
          >
            <Heart className={`w-4.5 h-4.5 stroke-[1.8] ${wishlistCount > 0 ? 'text-red-500 fill-current' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-1 bg-red-650 text-white text-[8px] font-mono leading-none h-3.5 w-3.5 rounded-full flex items-center justify-center border border-[#FAF9F6] shadow-xs font-bold scale-90">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart Button */}
          <button 
            id="nav-cart-btn"
            onClick={onOpenCart}
            className={`transition duration-300 py-1.5 relative focus:outline-none flex items-center justify-center cursor-pointer font-semibold ${
              isDarkHeader 
                ? 'text-[#e5c158] hover:text-white' 
                : 'text-[#a17a2d] hover:text-[#7f5d1e]'
            }`}
            title="Shopping Bag"
          >
            <ShoppingBag className="w-4.5 h-4.5 stroke-[1.8]" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-1 bg-neutral-950 text-white text-[8px] font-mono leading-none h-3.5 w-3.5 rounded-full flex items-center justify-center border border-[#B58A3D]/40 shadow-xs font-bold scale-90">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Subcategories bar - beautiful adaptive line */}
      <div className={`w-full flex md:hidden mt-3 justify-center gap-5 pt-2 border-t text-[9px] font-sans font-semibold tracking-widest uppercase ${
        isDarkHeader 
          ? 'border-white/5 text-neutral-300' 
          : 'border-neutral-200/50 text-neutral-500'
      }`}>
        <button 
          onClick={() => onSelectCategory('women')}
          className={`hover:text-amber-600 transition ${activeCategory === 'women' ? (isDarkHeader ? 'text-white border-b border-white' : 'text-neutral-950 border-b border-black') : ''}`}
        >
          Women
        </button>
        <button 
          onClick={() => onSelectCategory('men')}
          className={`hover:text-amber-600 transition ${activeCategory === 'men' ? (isDarkHeader ? 'text-white border-b border-white' : 'text-neutral-950 border-b border-black') : ''}`}
        >
          Men
        </button>
        <button 
          onClick={() => onSelectCategory('featured')}
          className={`hover:text-amber-600 transition ${activeCategory === 'featured' ? (isDarkHeader ? 'text-white border-b border-white' : 'text-neutral-950 border-b border-black') : ''}`}
        >
          Best Sellers
        </button>
      </div>
    </div>
  );
}
