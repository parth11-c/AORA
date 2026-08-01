/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Menu, Search, Heart, ShoppingBag } from 'lucide-react';

interface NavigationProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenShopDrawer: () => void;
  onGoHome: () => void;
  onScrollToFit: () => void;
  activeCategory: string;
  onSelectCategory: (category: 'all' | 'men' | 'women' | 'accessories' | 'featured' | 'new-arrival') => void;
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
  const isDarkHeader = isHome;
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    if (!isHome) {
      setIsVisible(true);
      return;
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 10) {
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }

      if (Math.abs(currentScrollY - lastScrollY) < 10) return;

      if (currentScrollY > lastScrollY) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, isHome]);

  return (
    <div 
      className={`fixed top-0 left-0 right-0 h-20 md:h-[84px] z-50 md:z-[60] transition-all duration-300 transform ${
        isHome && !isVisible ? '-translate-y-full' : 'translate-y-0'
      } pointer-events-none ${
        isDarkHeader 
          ? 'bg-gradient-to-b from-black/55 via-black/20 to-transparent border-0 shadow-none' 
          : 'bg-white border-b border-neutral-100 shadow-xs'
      }`}
    >
      <div 
        className="w-full max-w-[1500px] mx-auto px-6 md:px-12 h-full flex items-center justify-between pointer-events-none"
      >
        
        {/* ==================== 1. DESKTOP LEFT NAV BLOCK ==================== */}
        <div 
          className={`hidden md:flex items-center space-x-6 lg:space-x-8 text-[11px] md:text-[13px] font-sans font-medium tracking-wider transition-colors duration-300 pointer-events-auto ${
            isDarkHeader && !isNavDrawerOpen ? 'text-white' : 'text-neutral-800'
          }`}
        >
          <button 
            id="nav-shop-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'shop' ? undefined : onOpenShopDrawer}
            className={`transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60 ${
              isNavDrawerOpen && navDrawerTab === 'shop' 
                ? (isDarkHeader && !isNavDrawerOpen) 
                  ? 'font-semibold text-white border-b border-white' 
                  : 'font-semibold text-neutral-900 border-b border-neutral-900' 
                : ''
            }`}
          >
            Shop
          </button>

          <button 
            id="nav-about-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'about' ? undefined : onOpenAbout}
            className={`transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60 ${
              isNavDrawerOpen && navDrawerTab === 'about' 
                ? (isDarkHeader && !isNavDrawerOpen) 
                  ? 'font-semibold text-white border-b border-white' 
                  : 'font-semibold text-neutral-900 border-b border-neutral-900' 
                : ''
            }`}
          >
            About Us
          </button>

          <button 
            id="nav-search-btn"
            onClick={isNavDrawerOpen && navDrawerTab === 'search' ? undefined : onOpenSearch} 
            className={`transition duration-300 focus:outline-none cursor-pointer py-1.5 hover:opacity-60 ${
              isNavDrawerOpen && navDrawerTab === 'search' 
                ? (isDarkHeader && !isNavDrawerOpen) 
                  ? 'font-semibold text-white border-b border-white' 
                  : 'font-semibold text-neutral-900 border-b border-neutral-900' 
                : ''
            }`}
          >
            Search
          </button>
        </div>

        {/* ==================== 2. MOBILE LEFT NAV BLOCK (Hamburger + Search Icon) ==================== */}
        <div 
          className={`flex md:hidden items-center space-x-4 transition-colors duration-300 pointer-events-auto ${
            isDarkHeader && !isNavDrawerOpen ? 'text-white' : 'text-neutral-800'
          }`}
        >
          {/* Hamburger Menu opens Shop Navigation Drawer */}
          <button 
            onClick={onOpenShopDrawer}
            className="p-1.5 focus:outline-none hover:opacity-65 transition cursor-pointer text-current"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5.5 h-5.5 stroke-[1.5]" />
          </button>

          {/* Search Trigger */}
          <button 
            onClick={onOpenSearch}
            className="p-1.5 focus:outline-none hover:opacity-65 transition cursor-pointer text-current"
            aria-label="Open Search"
          >
            <Search className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* ==================== 3. CENTER COLUMN: Elegant AORA branding ==================== */}
        <div className="absolute left-1/2 -translate-x-1/2 text-center z-45 pointer-events-auto">
          <button 
            onClick={onGoHome} 
            className={`font-display font-light text-2xl sm:text-3xl md:text-[34px] tracking-[0.25em] uppercase hover:opacity-75 transition-colors duration-300 block focus:outline-none leading-none ${
              isDarkHeader && !isNavDrawerOpen ? 'text-white' : 'text-neutral-950'
            }`}
          >
            AOROS
          </button>
        </div>

        {/* ==================== 4. DESKTOP RIGHT NAV BLOCK ==================== */}
        <div 
          className={`hidden md:flex items-center space-x-6 lg:space-x-8 text-[11px] md:text-[13px] font-sans font-medium tracking-wider transition-colors duration-300 justify-end pointer-events-auto ${
            isDarkHeader ? 'text-white' : 'text-neutral-800'
          }`}
        >
          <button 
            id="nav-contact-btn"
            onClick={onOpenContact}
            className="transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60"
          >
            Contact Us
          </button>

          <button 
            id="nav-account-btn"
            onClick={onOpenAccount}
            className="transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60"
          >
            Account
          </button>

          <button 
            id="nav-wishlist-btn"
            onClick={onOpenWishlist}
            className="transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60"
          >
            Wishlist({wishlistCount})
          </button>

          <button 
            id="nav-cart-btn"
            onClick={onOpenCart}
            className="transition duration-300 py-1.5 focus:outline-none cursor-pointer hover:opacity-60 font-semibold"
          >
            Cart ({cartCount})
          </button>
        </div>

        {/* ==================== 5. MOBILE RIGHT NAV BLOCK (Heart + Bag Icon with Badge) ==================== */}
        <div 
          className={`flex md:hidden items-center space-x-4 transition-colors duration-300 pointer-events-auto ${
            isDarkHeader && !isNavDrawerOpen ? 'text-white' : 'text-neutral-800'
          }`}
        >
          {/* Wishlist Heart */}
          <button 
            onClick={onOpenWishlist}
            className="p-1.5 focus:outline-none hover:opacity-65 transition cursor-pointer text-current"
            aria-label="Open Wishlist"
          >
            <Heart className="w-5 h-5 stroke-[1.5]" />
          </button>

          {/* Cart Bag with Black Count Badge */}
          <button 
            onClick={onOpenCart}
            className="p-1.5 focus:outline-none hover:opacity-65 transition relative cursor-pointer text-current"
            aria-label="Open Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[8px] font-sans font-bold rounded-full flex items-center justify-center border border-white select-none">
                {cartCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
