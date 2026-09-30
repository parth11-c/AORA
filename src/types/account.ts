/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from '../data';

export type OrderStatus =
  | 'In Atelier Production'
  | 'Quality Inspection'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export interface OrderTrackingStep {
  status: OrderStatus;
  location: string;
  timestamp: string;
  description: string;
  completed: boolean;
  current?: boolean;
}

export interface OrderItem {
  id?: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
  selectedSize?: string;
  selectedColor?: string;
  productId?: string;
}

export interface ShippingAddress {
  id: string;
  label: string;
  recipient: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  isDefault?: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'upi' | 'shoppay';
  cardBrand?: string; // 'Visa' | 'Mastercard' | 'Amex'
  last4?: string;
  expiry?: string;
  holderName?: string;
  isDefault?: boolean;
}

export interface SizingProfile {
  heightCm: number;
  weightKg: number;
  preferredFit: 'Slim' | 'Tailored' | 'Classic' | 'Oversized';
  chestInches?: number;
  waistInches?: number;
  hipsInches?: number;
  shoulderInches?: number;
  favoriteFabric?: string;
}

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  trackingNumber: string;
  carrier: string;
  courierAgent?: {
    name: string;
    phone: string;
  };
  estimatedDelivery: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  trackingHistory: OrderTrackingStep[];
  cancelReason?: string;
}

export const INITIAL_ORDERS: Order[] = [];

