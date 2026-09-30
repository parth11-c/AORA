/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Package,
  Truck,
  Users,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Edit2,
  DollarSign,
  Eye,
  LogOut,
  Sparkles,
  ShoppingBag,
  Mail,
  ShieldCheck,
  ChevronRight,
  Printer,
  X,
  FileText,
  Trash2,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { Product, PRODUCTS as initialProducts } from '../data';
import { Order, OrderStatus } from '../types/account';
import { saveProductToFirestore, deleteProductFromFirestore, seedInitialProductsToFirestore, seedOrdersToFirestore } from '../services/firebaseService';


export interface AdminViewProps {
  products?: Product[];
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  onLogoutAdmin: () => void;
  onSwitchToStorefront: () => void;
  onSaveProduct?: (product: Product) => void;
  onDeleteProduct?: (productId: string) => void;
}

type AdminTab = 'overview' | 'orders' | 'inventory' | 'customers' | 'inquiries';

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  memberTier: string;
  joinedDate: string;
}

const INITIAL_CUSTOMERS: CustomerRecord[] = [];

interface InquiryTicket {
  id: string;
  customerName: string;
  email: string;
  orderId?: string;
  subject: string;
  message: string;
  date: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

const INITIAL_INQUIRIES: InquiryTicket[] = [];

export function AdminView({
  products,
  orders,
  onUpdateOrderStatus,
  onLogoutAdmin,
  onSwitchToStorefront,
  onSaveProduct,
  onDeleteProduct
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  // Inventory state
  const [catalog, setCatalog] = useState<Product[]>(products || initialProducts);

  useEffect(() => {
    if (products) {
      setCatalog(products);
    }
  }, [products]);

  const dynamicCustomers = React.useMemo(() => {
    const map = new Map<string, CustomerRecord>();
    (orders || []).forEach(ord => {
      const email = (ord as any).userEmail || ord.shippingAddress?.recipient || 'client@aoros.com';
      const name = ord.shippingAddress?.recipient || email.split('@')[0];
      const city = ord.shippingAddress?.city || 'Mumbai';
      const existing = map.get(email);
      if (existing) {
        existing.totalOrders += 1;
        existing.totalSpent += ord.total;
      } else {
        map.set(email, {
          id: `CUST-${map.size + 101}`,
          name: name,
          email: email,
          city: city,
          totalOrders: 1,
          totalSpent: ord.total,
          memberTier: ord.total > 150000 ? 'AORA Private VIP Atelier' : 'AORA Private Atelier',
          joinedDate: ord.date || '2026'
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProductModal, setNewProductModal] = useState(false);
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');
  const [newProductImages, setNewProductImages] = useState<string[]>(['', '', '']);
  const [newProductImageErrors, setNewProductImageErrors] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    price: 15000,
    category: 'Outerwear',
    description: '',
    colors: ['Black', 'Charcoal'],
    sizes: ['S', 'M', 'L', 'XL']
  });

  const handleOpenNewProductModal = () => {
    setNewProduct({
      name: '',
      price: 15000,
      category: 'Outerwear',
      description: '',
      colors: ['Black', 'Charcoal'],
      sizes: ['S', 'M', 'L', 'XL']
    });
    setNewProductImages(['', '', '']);
    setNewProductImageErrors(null);
    setNewProductModal(true);
  };

  const handleSetNewProductImage = (index: number, value: string) => {
    setNewProductImages(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (newProductImageErrors) {
      setNewProductImageErrors(null);
    }
  };

  const handleFileUpload = (file: File, onSuccess: (base64Url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onSuccess(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Support Inbox State
  const [inquiries, setInquiries] = useState<InquiryTicket[]>(INITIAL_INQUIRIES);

  // Compute metrics
  const totalGrossRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
  const activeDispatchesCount = orders.filter(
    o => o.status === 'Out for Delivery' || o.status === 'Dispatched' || o.status === 'In Atelier Production'
  ).length;
  const outForDeliveryCount = orders.filter(o => o.status === 'Out for Delivery').length;

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.id.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      order.shippingAddress.recipient.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      order.items.some(i => i.name.toLowerCase().includes(orderSearchQuery.toLowerCase()));

    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && order.status === statusFilter;
  });

  const handleUpdatePrice = async (id: string, newPrice: number) => {
    const updatedPrice = Math.max(1, newPrice);
    const itemToUpdate = catalog.find(i => i.id === id);
    if (itemToUpdate) {
      const updatedItem = { ...itemToUpdate, price: updatedPrice };
      setCatalog(prev => prev.map(item => item.id === id ? updatedItem : item));
      if (onSaveProduct) {
        onSaveProduct(updatedItem);
      } else {
        await saveProductToFirestore(updatedItem).catch(console.error);
      }
    }
  };

  const handleRemoveProduct = async (id: string) => {
    setCatalog(prev => prev.filter(item => item.id !== id));
    if (onDeleteProduct) {
      onDeleteProduct(id);
    } else {
      await deleteProductFromFirestore(id).catch(console.error);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    const validImages = newProductImages.map(img => img ? img.trim() : '').filter(Boolean);
    if (validImages.length === 0) {
      setNewProductImageErrors('Please upload or provide at least 1 garment photo URL.');
      return;
    }

    setNewProductImageErrors(null);

    const imagesArray = [
      validImages[0],
      validImages[1] || validImages[0],
      validImages[2] || validImages[1] || validImages[0]
    ];

    const created: Product = {
      id: `garment-${Date.now()}`,
      name: newProduct.name.toUpperCase(),
      price: Number(newProduct.price),
      rating: 5,
      reviewsCount: '1 Review',
      category: (newProduct.category as any) || 'women',
      description: newProduct.description || 'Bespoke Atelier Luxury Garment.',
      image: validImages[0],
      images: imagesArray,
      colors: newProduct.colors && newProduct.colors.length > 0 ? newProduct.colors : ['Black'],
      sizes: newProduct.sizes && newProduct.sizes.length > 0 ? newProduct.sizes : ['S', 'M', 'L', 'XL'],
      details: ['Handcrafted tailoring', 'Artisanal finish'],
      isNewArrival: true,
      isBestseller: true
    };

    setCatalog(prev => [created, ...prev]);
    setNewProductModal(false);
    setNewProduct({
      name: '',
      price: 15000,
      category: 'women',
      description: ''
    });
    setNewProductImages(['', '', '']);

    if (onSaveProduct) {
      onSaveProduct(created);
    } else {
      await saveProductToFirestore(created).catch(console.error);
    }
  };

  const handleSaveEditedProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setCatalog(prev => prev.map(p => p.id === editingProduct.id ? editingProduct : p));
    if (onSaveProduct) {
      onSaveProduct(editingProduct);
    } else {
      await saveProductToFirestore(editingProduct).catch(console.error);
    }
    setEditingProduct(null);
  };


  const handleToggleInquiryStatus = (id: string) => {
    setInquiries(prev =>
      prev.map(t => {
        if (t.id === id) {
          const nextStatus = t.status === 'Open' ? 'In Progress' : t.status === 'In Progress' ? 'Resolved' : 'Open';
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 font-sans text-left pb-24">
      {/* TOP ATELIER ADMIN HEADER BAR */}
      <header className="sticky top-0 z-40 bg-neutral-950 text-white border-b border-neutral-800 shadow-md">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-xs font-mono uppercase">
                A
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-light text-xl tracking-[0.2em] uppercase text-white">
                    AOROS <span className="text-xs font-mono tracking-widest text-neutral-400 uppercase font-bold pl-1">ATELIER ADMIN</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-mono font-bold uppercase rounded-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Live Vault Session
                  </span>
                </div>
                <p className="text-[10px] font-mono text-neutral-400">
                  Authenticated: Master Atelier Director (admin@aora.com)
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onSwitchToStorefront}
              className="px-3.5 py-2 bg-neutral-850 hover:bg-neutral-750 text-white text-[11px] font-sans font-bold tracking-wider uppercase transition cursor-pointer border border-neutral-700 flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-neutral-400" />
              View Storefront
            </button>

            <button
              onClick={onLogoutAdmin}
              className="px-3.5 py-2 bg-red-950/80 hover:bg-red-900 text-red-200 text-[11px] font-sans font-bold tracking-wider uppercase transition cursor-pointer border border-red-800 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit Admin
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="bg-neutral-900 border-t border-neutral-800">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'overview', label: 'Analytics Overview', icon: TrendingUp },
              { id: 'orders', label: `Orders & Dispatch (${orders.length})`, icon: Package },
              { id: 'inventory', label: `Inventory (${catalog.length})`, icon: ShoppingBag },
              { id: 'customers', label: 'Customer Directory', icon: Users },
              { id: 'inquiries', label: `Concierge Inbox (${inquiries.filter(i => i.status !== 'Resolved').length})`, icon: Mail }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`px-5 py-3.5 text-xs font-sans font-bold uppercase tracking-wider transition whitespace-nowrap flex items-center gap-2 border-b-2 cursor-pointer ${
                    isActive
                      ? 'border-white text-white bg-neutral-950'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-850'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* MAIN ADMIN DASHBOARD BODY */}
      <main className="max-w-[1400px] mx-auto px-6 md:px-12 pt-10 space-y-8">
        {/* TAB 1: ANALYTICS OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-neutral-250 pb-4">
              <div>
                <h2 className="font-display font-light text-2xl tracking-[0.1em] text-neutral-950 uppercase">
                  EXECUTIVE MANAGEMENT DASHBOARD
                </h2>
                <p className="text-xs text-neutral-500 font-light pt-0.5">
                  Real-time revenue metrics, active courier dispatches, and inventory controls.
                </p>
              </div>
              <span className="text-xs font-mono text-neutral-500">
                LAST UPDATED: <strong className="text-neutral-900 font-bold">JUST NOW</strong>
              </span>
            </div>

            {/* TOP METRICS CARDS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-6 bg-white border border-neutral-200 space-y-3 shadow-sm">
                <div className="flex justify-between items-center text-neutral-400">
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase">GROSS SALES REVENUE</span>
                  <DollarSign className="w-4 h-4 text-neutral-950" />
                </div>
                <div className="text-3xl font-display font-light text-neutral-950">
                  ₹{totalGrossRevenue.toLocaleString()}
                </div>
                <div className="text-[11px] font-mono text-emerald-700 flex items-center gap-1 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> +18.4% vs last period
                </div>
              </div>

              <div className="p-6 bg-white border border-neutral-200 space-y-3 shadow-sm">
                <div className="flex justify-between items-center text-neutral-400">
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase">TOTAL ORDERS</span>
                  <Package className="w-4 h-4 text-neutral-950" />
                </div>
                <div className="text-3xl font-display font-light text-neutral-950">
                  {orders.length}
                </div>
                <p className="text-[11px] text-neutral-500 font-light">
                  {orders.filter(o => o.status === 'Delivered').length} completed deliveries
                </p>
              </div>

              <div className="p-6 bg-white border border-neutral-200 space-y-3 shadow-sm">
                <div className="flex justify-between items-center text-neutral-400">
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase">ACTIVE DISPATCHES</span>
                  <Truck className="w-4 h-4 text-neutral-950" />
                </div>
                <div className="text-3xl font-display font-light text-neutral-950 flex items-center gap-2">
                  {activeDispatchesCount}
                  {outForDeliveryCount > 0 && (
                    <span className="text-xs font-mono font-bold bg-neutral-950 text-white px-2 py-0.5">
                      {outForDeliveryCount} OUT TODAY
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-neutral-500 font-light">
                  In production & courier transit
                </p>
              </div>

              <div className="p-6 bg-white border border-neutral-200 space-y-3 shadow-sm">
                <div className="flex justify-between items-center text-neutral-400">
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase">CATALOG PRODUCTS</span>
                  <ShoppingBag className="w-4 h-4 text-neutral-950" />
                </div>
                <div className="text-3xl font-display font-light text-neutral-950">
                  {catalog.length}
                </div>
                <p className="text-[11px] text-neutral-500 font-light">
                  All tailored garments active
                </p>
              </div>
            </div>

            {/* RECENT ORDERS QUICK ACTION TABLE */}
            <div className="space-y-4 pt-4">
              <div className="flex justify-between items-center">
                <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-neutral-950">
                  CRITICAL ORDER DISPATCH ACTIONS
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-sans font-semibold text-neutral-950 underline hover:opacity-75"
                >
                  View All Orders →
                </button>
              </div>

              <div className="bg-white border border-neutral-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-mono font-bold text-neutral-500 uppercase">
                    <tr>
                      <th className="p-4">ORDER ID</th>
                      <th className="p-4">CUSTOMER</th>
                      <th className="p-4">DATE</th>
                      <th className="p-4">STATUS</th>
                      <th className="p-4">TOTAL</th>
                      <th className="p-4">LIFECYCLE STATUS ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {orders.slice(0, 5).map(ord => (
                      <tr key={ord.id} className="hover:bg-neutral-50/70 transition">
                        <td className="p-4 font-mono font-bold text-neutral-950">#{ord.id}</td>
                        <td className="p-4">
                          <p className="font-bold text-neutral-900">{ord.shippingAddress.recipient}</p>
                          <p className="text-[11px] text-neutral-450">{ord.shippingAddress.city}</p>
                        </td>
                        <td className="p-4 text-neutral-500">{ord.date}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-neutral-950 text-white">
                            {ord.status}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-neutral-950">₹{ord.total.toLocaleString()}</td>
                        <td className="p-4">
                          <select
                            value={ord.status}
                            onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className="bg-neutral-50 border border-neutral-300 text-xs font-sans font-bold text-neutral-900 px-3 py-1.5 focus:outline-none focus:border-black cursor-pointer"
                          >
                            <option value="In Atelier Production">In Atelier Production</option>
                            <option value="Quality Inspection">Quality Inspection</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT & DISPATCH */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-neutral-250 pb-4">
              <div>
                <h2 className="font-display font-light text-2xl tracking-[0.1em] text-neutral-950 uppercase">
                  ORDER FULFILLMENT & COURIER CONTROL
                </h2>
                <p className="text-xs text-neutral-500 font-light pt-0.5">
                  Update order stages, assign carrier tracking details, and inspect customer invoices.
                </p>
              </div>

              {/* SEARCH & SYNC CONTROLS */}
              <div className="flex items-center gap-3 max-w-md w-full">
                <button
                  onClick={async () => {
                    try {
                      alert("Syncing orders to Cloud Firestore...");
                      await seedOrdersToFirestore(orders);
                      alert("Successfully synced all orders to Cloud Firestore!");
                    } catch (err: any) {
                      alert(`Sync Note: ${err.message || 'Check Firestore Rules in Firebase Console.'}`);
                    }
                  }}
                  className="px-3 py-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-800 font-sans text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 flex-shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Sync Orders
                </button>
                <div className="relative w-full">
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search order #, customer, or garment..."
                    className="w-full bg-white border border-neutral-300 py-2.5 pl-9 pr-4 text-xs font-sans focus:outline-none focus:border-black"
                  />
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* STATUS FILTER PILLS */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <span className="text-[10px] font-mono font-bold uppercase text-neutral-400 tracking-wider mr-2">FILTER BY:</span>
              {[
                { id: 'all', label: 'All Orders' },
                { id: 'In Atelier Production', label: 'In Atelier Production' },
                { id: 'Dispatched', label: 'Dispatched' },
                { id: 'Out for Delivery', label: 'Out for Delivery' },
                { id: 'Delivered', label: 'Delivered' }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-3.5 py-1.5 text-xs font-sans uppercase font-bold tracking-wider transition cursor-pointer border ${
                    statusFilter === st.id
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-600 border-neutral-250 hover:border-black'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* ORDERS LIST */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center bg-white border border-neutral-200 space-y-2">
                  <Package className="w-8 h-8 text-neutral-300 mx-auto" />
                  <p className="text-sm font-sans font-bold text-neutral-900 uppercase">NO ORDERS MATCHING CRITERIA</p>
                  <p className="text-xs text-neutral-500">Try adjusting your search query or filter filter tab.</p>
                </div>
              ) : (
                filteredOrders.map(order => (
                  <div key={order.id} className="bg-white border border-neutral-200 p-6 space-y-5 shadow-sm hover:border-neutral-400 transition">
                    <div className="flex flex-wrap justify-between items-center gap-4 border-b border-neutral-150 pb-4">
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-sm font-bold text-neutral-950 uppercase">
                          ORDER #{order.id}
                        </span>
                        <span className="text-xs text-neutral-400 font-light">• Placed on {order.date}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedInvoiceOrder(order)}
                          className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-[11px] font-sans font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5" /> View Invoice
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      {/* GARMENTS LIST */}
                      <div className="lg:col-span-6 space-y-3">
                        <span className="text-[10px] font-mono font-bold uppercase text-neutral-450 tracking-wider block">PURCHASED GARMENTS</span>
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="w-12 h-14 object-cover border border-neutral-200" />
                            <div className="text-xs space-y-0.5">
                              <p className="font-bold text-neutral-900">{item.name}</p>
                              <p className="text-neutral-500 font-light">Qty: {item.quantity} • Size: {item.selectedSize || 'M'} • Color: {item.selectedColor || 'Black'}</p>
                              <p className="font-mono font-bold text-neutral-950">₹{item.price.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* SHIPPING ADDRESS & COURIER */}
                      <div className="lg:col-span-3 text-xs space-y-1 border-l lg:border-l-neutral-200 lg:pl-6">
                        <span className="text-[10px] font-mono font-bold uppercase text-neutral-450 tracking-wider block">RECIPIENT DETAILS</span>
                        <p className="font-bold text-neutral-900">{order.shippingAddress.recipient}</p>
                        <p className="text-neutral-600 font-light">{order.shippingAddress.street}, {order.shippingAddress.city}</p>
                        <p className="text-neutral-500 font-light">Carrier: {order.carrier}</p>
                        <p className="font-mono text-[11px] text-neutral-700">Tracking: {order.trackingNumber}</p>
                      </div>

                      {/* STATUS SWITCHER CONTROL */}
                      <div className="lg:col-span-3 bg-neutral-50 p-4 border border-neutral-200 space-y-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-neutral-950 tracking-wider block">UPDATE ORDER STAGE</span>
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="w-full bg-white border border-neutral-300 text-xs font-sans font-bold text-neutral-950 py-2 px-3 focus:outline-none focus:border-black cursor-pointer"
                        >
                          <option value="In Atelier Production">In Atelier Production</option>
                          <option value="Quality Inspection">Quality Inspection</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <p className="text-[10px] text-neutral-500 font-light">
                          Modifications instantly sync to customer profile.
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-neutral-250 pb-4">
              <div>
                <h2 className="font-display font-light text-2xl tracking-[0.1em] text-neutral-950 uppercase">
                  GARMENT CATALOG & INVENTORY
                </h2>
                <p className="text-xs text-neutral-500 font-light pt-0.5">
                  Update pricing, stock availability, and introduce new atelier garments to Cloud Firestore.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={async () => {
                    try {
                      alert("Syncing catalog to Cloud Firestore...");
                      await seedInitialProductsToFirestore(catalog);
                      alert("Successfully synced all catalog products to Cloud Firestore!");
                    } catch (err: any) {
                      alert(`Sync Note: ${err.message || 'Check Firestore Rules in Firebase Console.'}`);
                    }
                  }}
                  className="px-3.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-neutral-800 font-sans text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Sync All to Cloud Firestore
                </button>

                <button
                  onClick={handleOpenNewProductModal}
                  className="px-4 py-2.5 bg-neutral-950 hover:bg-neutral-850 text-white font-sans text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add New Atelier Garment
                </button>
              </div>
            </div>

            {/* CATALOG GRID */}
            {catalog.length === 0 ? (
              <div className="p-12 text-center bg-white border border-neutral-200 space-y-3">
                <ShoppingBag className="w-8 h-8 text-neutral-300 mx-auto" />
                <p className="text-sm font-sans font-bold text-neutral-900 uppercase">NO GARMENTS IN INVENTORY</p>
                <p className="text-xs text-neutral-500">Click "Add New Atelier Garment" above to introduce a garment to the catalog.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catalog.map(product => (
                  <div key={product.id} className="bg-white border border-neutral-200 p-5 space-y-4 shadow-sm hover:border-black transition">
                    <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[9px] font-mono uppercase px-2 py-0.5 font-bold">
                        {product.category}
                      </span>
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          onClick={() => setEditingProduct({ ...product, images: product.images || [product.image] })}
                          title="Edit Garment & Photos"
                          className="p-2 bg-neutral-950/80 hover:bg-neutral-900 text-white border border-neutral-700 transition cursor-pointer shadow-md"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to remove "${product.name}" from inventory?`)) {
                              handleRemoveProduct(product.id);
                            }
                          }}
                          title="Remove from Inventory"
                          className="p-2 bg-neutral-950/80 hover:bg-red-900 text-white border border-neutral-700 hover:border-red-700 transition cursor-pointer shadow-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display font-light text-base text-neutral-950 uppercase tracking-wide">
                        {product.name}
                      </h3>
                      <p className="text-xs text-neutral-500 font-light line-clamp-2">
                        {product.description}
                      </p>

                      <div className="pt-2 flex justify-between items-center border-t border-neutral-150">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono uppercase text-neutral-400 font-bold block">PRICE (INR)</span>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-sm font-bold text-neutral-950">₹</span>
                            <input
                              type="number"
                              value={product.price}
                              onChange={(e) => handleUpdatePrice(product.id, Number(e.target.value))}
                              className="w-28 bg-neutral-50 border border-neutral-300 text-xs font-mono font-bold text-neutral-950 px-2 py-1 focus:outline-none focus:border-black"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingProduct({ ...product, images: product.images || [product.image] })}
                            className="px-2.5 py-1.5 text-[10px] font-mono uppercase font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 transition cursor-pointer flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Remove "${product.name}" from inventory catalog?`)) {
                                handleRemoveProduct(product.id);
                              }
                            }}
                            className="px-2.5 py-1.5 text-[10px] font-mono uppercase font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition cursor-pointer flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CUSTOMER DIRECTORY */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="border-b border-neutral-250 pb-4">
              <h2 className="font-display font-light text-2xl tracking-[0.1em] text-neutral-950 uppercase">
                CUSTOMER & MEMBER DIRECTORY
              </h2>
              <p className="text-xs text-neutral-500 font-light pt-0.5">
                Registered clientele database, lifetime order values, and VIP atelier memberships.
              </p>
            </div>

            <div className="bg-white border border-neutral-200 overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-mono font-bold text-neutral-500 uppercase">
                  <tr>
                    <th className="p-4">CUSTOMER NAME</th>
                    <th className="p-4">EMAIL ADDRESS</th>
                    <th className="p-4">PRIMARY CITY</th>
                    <th className="p-4">TOTAL ORDERS</th>
                    <th className="p-4">LIFETIME SPEND</th>
                    <th className="p-4">MEMBER TIER</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {dynamicCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-neutral-500 font-mono text-xs">
                        No registered client order records found yet. Client accounts will appear live as orders are placed.
                      </td>
                    </tr>
                  ) : (
                    dynamicCustomers.map(cust => (
                      <tr key={cust.id} className="hover:bg-neutral-50/70 transition">
                        <td className="p-4 font-bold text-neutral-950">{cust.name}</td>
                        <td className="p-4 text-neutral-600">{cust.email}</td>
                        <td className="p-4 font-mono">{cust.city}</td>
                        <td className="p-4 font-mono font-bold text-neutral-950">{cust.totalOrders}</td>
                        <td className="p-4 font-mono font-bold text-neutral-950">₹{cust.totalSpent.toLocaleString()}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-neutral-950 text-white">
                            {cust.memberTier}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CONCIERGE INBOX */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="border-b border-neutral-250 pb-4">
              <h2 className="font-display font-light text-2xl tracking-[0.1em] text-neutral-950 uppercase">
                ATELIER CONCIERGE INBOX
              </h2>
              <p className="text-xs text-neutral-500 font-light pt-0.5">
                Client support messages, custom tailoring requests, and delivery instructions.
              </p>
            </div>

            <div className="space-y-4">
              {inquiries.map(ticket => (
                <div key={ticket.id} className="bg-white border border-neutral-200 p-6 space-y-4 shadow-sm hover:border-black transition">
                  <div className="flex justify-between items-start flex-wrap gap-2 border-b border-neutral-150 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono font-bold text-neutral-450 uppercase">{ticket.id} • {ticket.date}</span>
                      <h3 className="font-sans font-bold text-sm text-neutral-950">{ticket.subject}</h3>
                      <p className="text-xs text-neutral-500 font-light">From: {ticket.customerName} ({ticket.email})</p>
                    </div>

                    <button
                      onClick={() => handleToggleInquiryStatus(ticket.id)}
                      className={`px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border cursor-pointer ${
                        ticket.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : ticket.status === 'In Progress'
                          ? 'bg-neutral-950 text-white border-neutral-950'
                          : 'bg-white text-neutral-800 border-neutral-300'
                      }`}
                    >
                      Status: {ticket.status}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-700 font-light leading-relaxed bg-neutral-50 p-4 border border-neutral-200">
                    "{ticket.message}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* NEW PRODUCT MODAL */}
      {newProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-lg w-full p-6 space-y-6 shadow-2xl border border-neutral-300 text-left max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-neutral-200 pb-3">
              <h3 className="font-display font-light text-lg uppercase tracking-wider text-neutral-950">
                ADD NEW ATELIER GARMENT
              </h3>
              <button onClick={() => setNewProductModal(false)} className="text-neutral-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-5 text-xs">
              <div className="space-y-1">
                <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">GARMENT NAME *</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g. EMBROIDERED SILK TRENCH COAT"
                  className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">PRICE (INR) *</label>
                  <input
                    type="number"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">CATEGORY *</label>
                  <select
                    value={newProduct.category || 'women'}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans"
                  >
                    <option value="women">Women's Collection</option>
                    <option value="men">Men's Collection</option>
                    <option value="accessories">Accessories</option>
                    <option value="Outerwear">Outerwear</option>
                    <option value="Tops">Tops</option>
                    <option value="Bottoms">Bottoms</option>
                    <option value="Dresses">Dresses</option>
                  </select>
                </div>
              </div>

              {/* IMAGE SELECTION */}
              <div className="space-y-3 border border-neutral-200 p-4 bg-neutral-50/50">
                <div className="flex justify-between items-center border-b border-neutral-200 pb-2">
                  <div>
                    <label className="font-mono font-bold text-[10px] uppercase text-neutral-800 block">
                      GARMENT PHOTOS <span className="text-black font-bold">(1 OR MORE IMAGES *)</span>
                    </label>
                    <p className="text-[10px] text-neutral-500 font-sans">
                      Provide 1 or more garment photo URLs or uploaded images.
                    </p>
                  </div>
                  <div className={`px-2 py-0.5 text-[10px] font-mono font-bold border uppercase ${
                    newProductImages.filter(img => img.trim() !== '').length >= 1
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-amber-100 text-amber-900 border-amber-300'
                  }`}>
                    {newProductImages.filter(img => img.trim() !== '').length} / 3 Uploaded
                  </div>
                </div>

                {newProductImageErrors && (
                  <div className="p-3 bg-red-50 border border-red-300 text-red-800 text-[11px] font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                    <span>{newProductImageErrors}</span>
                  </div>
                )}

                <div className="space-y-3">
                  {[
                    { label: 'Photo 1 (Primary Cover Photo) *', placeholder: 'Frontal cover photo URL or upload file...' },
                    { label: 'Photo 2 (Side / Angle View) *', placeholder: 'Side profile or angle photo URL or upload file...' },
                    { label: 'Photo 3 (Detail / Fabric View) *', placeholder: 'Fabric close-up or back detail photo URL or upload file...' }
                  ].map((slot, idx) => {
                    const currentImg = newProductImages[idx];
                    return (
                      <div key={idx} className="p-3 bg-white border border-neutral-250 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[10px] font-bold uppercase text-neutral-700">
                            {slot.label}
                          </span>
                          {currentImg ? (
                            <span className="text-[9px] font-mono text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-600" /> Attached
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono text-red-600 font-bold">* Required</span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {currentImg ? (
                            <div className="relative group w-14 h-16 border border-neutral-300 flex-shrink-0 bg-neutral-100 overflow-hidden">
                              <img src={currentImg} alt={`Slot ${idx + 1}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleSetNewProductImage(idx, '')}
                                className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-[9px] font-mono uppercase font-bold cursor-pointer"
                              >
                                Clear
                              </button>
                            </div>
                          ) : (
                            <div className="w-14 h-16 border-2 border-dashed border-neutral-300 flex flex-col items-center justify-center text-neutral-400 flex-shrink-0 bg-neutral-50">
                              <ImageIcon className="w-5 h-5" />
                              <span className="text-[8px] font-mono mt-0.5">#{idx + 1}</span>
                            </div>
                          )}

                          <div className="flex-1 space-y-1.5">
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] font-mono uppercase font-bold transition cursor-pointer">
                              <Upload className="w-3 h-3" />
                              Upload Image #{idx + 1}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleFileUpload(e.target.files[0], (url) => handleSetNewProductImage(idx, url));
                                  }
                                }}
                                className="hidden"
                              />
                            </label>

                            <input
                              type="text"
                              value={currentImg}
                              onChange={(e) => handleSetNewProductImage(idx, e.target.value)}
                              placeholder={slot.placeholder}
                              className="w-full bg-neutral-50 border border-neutral-250 p-1.5 focus:outline-none focus:border-black font-mono text-[10px]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">DESCRIPTION</label>
                <textarea
                  rows={3}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewProductModal(false)}
                  className="px-4 py-2.5 border border-neutral-300 font-sans font-bold uppercase tracking-wider text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-neutral-950 text-white font-sans font-bold uppercase tracking-wider text-[11px]"
                >
                  Save to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-lg w-full p-6 space-y-6 shadow-2xl border border-neutral-300 text-left max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-neutral-200 pb-3">
              <h3 className="font-display font-light text-lg uppercase tracking-wider text-neutral-950">
                EDIT ATELIER GARMENT DETAILS
              </h3>
              <button onClick={() => setEditingProduct(null)} className="text-neutral-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedProduct} className="space-y-5 text-xs">
              <div className="space-y-1">
                <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">GARMENT NAME *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">PRICE (INR) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">CATEGORY *</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as any })}
                    className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
              </div>

              {/* MAIN GARMENT PHOTO MODIFICATION */}
              <div className="space-y-2 border border-neutral-200 p-4 bg-neutral-50/50">
                <label className="font-mono font-bold text-[10px] uppercase text-neutral-600 block">MAIN GARMENT PHOTO</label>
                
                <div className="flex items-center gap-4">
                  <img src={editingProduct.image} alt={editingProduct.name} className="w-16 h-20 object-cover border border-neutral-300" />
                  
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-950 text-white text-[11px] font-sans font-bold uppercase tracking-wider transition cursor-pointer hover:bg-neutral-850">
                      <Upload className="w-3.5 h-3.5" />
                      Upload New Photo File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleFileUpload(e.target.files[0], (url) => setEditingProduct({ ...editingProduct, image: url }));
                          }
                        }}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="text"
                      value={editingProduct.image}
                      onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                      placeholder="Or enter image URL..."
                      className="w-full bg-white border border-neutral-300 p-2 focus:outline-none focus:border-black font-mono text-[10px]"
                    />
                  </div>
                </div>
              </div>

              {/* ADDITIONAL GARMENT GALLERY PHOTOS */}
              <div className="space-y-2 border border-neutral-200 p-4 bg-neutral-50/50">
                <div className="flex justify-between items-center">
                  <label className="font-mono font-bold text-[10px] uppercase text-neutral-600 block">ADDITIONAL GALLERY PHOTOS ({editingProduct.images?.length || 0})</label>
                  <label className="px-2.5 py-1 bg-white hover:bg-neutral-200 text-neutral-900 border border-neutral-300 text-[10px] font-mono font-bold uppercase transition cursor-pointer flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add Extra Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleFileUpload(e.target.files[0], (url) => {
                            const updatedImages = [...(editingProduct.images || [editingProduct.image]), url];
                            setEditingProduct({ ...editingProduct, images: updatedImages });
                          });
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {(editingProduct.images || [editingProduct.image]).map((img, idx) => (
                    <div key={idx} className="relative group border border-neutral-300 aspect-[3/4] bg-neutral-100">
                      <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = (editingProduct.images || []).filter((_, i) => i !== idx);
                          setEditingProduct({ ...editingProduct, images: filtered.length ? filtered : [editingProduct.image] });
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-950 text-white rounded-none opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono font-bold text-[10px] uppercase text-neutral-500">DESCRIPTION</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 p-2.5 focus:outline-none focus:border-black font-sans"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 border border-neutral-300 font-sans font-bold uppercase tracking-wider text-[11px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-neutral-950 text-white font-sans font-bold uppercase tracking-wider text-[11px]"
                >
                  Save Garment Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVOICE PREVIEW MODAL */}
      {selectedInvoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-xl w-full p-8 space-y-6 shadow-2xl border border-neutral-300 text-left">
            <div className="flex justify-between items-start border-b border-neutral-200 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">OFFICIAL ATELIER INVOICE</span>
                <h3 className="font-display font-light text-2xl uppercase tracking-wider text-neutral-950">
                  ORDER #{selectedInvoiceOrder.id}
                </h3>
              </div>
              <button onClick={() => setSelectedInvoiceOrder(null)} className="text-neutral-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between border-b border-neutral-100 pb-3">
                <div>
                  <p className="font-bold text-neutral-900">Billed To:</p>
                  <p className="text-neutral-600 font-light">{selectedInvoiceOrder.shippingAddress.recipient}</p>
                  <p className="text-neutral-500 font-light">{selectedInvoiceOrder.shippingAddress.street}, {selectedInvoiceOrder.shippingAddress.city}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-neutral-900">Date: {selectedInvoiceOrder.date}</p>
                  <p className="text-neutral-500 font-light">Status: {selectedInvoiceOrder.status}</p>
                </div>
              </div>

              <div className="space-y-2">
                {selectedInvoiceOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1">
                    <span>{item.name} (x{item.quantity})</span>
                    <span className="font-mono font-bold">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-neutral-200 pt-3 flex justify-between font-bold text-sm text-neutral-950">
                <span>TOTAL PAID</span>
                <span className="font-mono">₹{selectedInvoiceOrder.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-neutral-200">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-neutral-950 text-white font-sans font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Invoice
              </button>
              <button
                onClick={() => setSelectedInvoiceOrder(null)}
                className="px-4 py-2 border border-neutral-300 font-sans font-bold uppercase tracking-wider text-[10px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
