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

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'AT-98421',
    date: 'July 26, 2026',
    status: 'Out for Delivery',
    trackingNumber: 'AORA-EXPRESS-98421',
    carrier: 'AORA Concierge Express (BlueDart Air)',
    courierAgent: {
      name: 'Rajesh Malhotra',
      phone: '+91 98201 44123'
    },
    estimatedDelivery: 'Today, by 6:00 PM',
    items: [
      {
        id: 'cloth-2',
        name: 'TAILORED WOOL BLAZER',
        quantity: 1,
        price: 123000,
        selectedSize: 'M',
        selectedColor: 'Atelier Black',
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800'
      },
      {
        id: 'cloth-9',
        name: 'SIGNATURE ATELIER SCARF',
        quantity: 1,
        price: 178000,
        selectedSize: 'One Size',
        selectedColor: 'Cobalt Blue / Crimson Onyx',
        image: 'https://images.unsplash.com/photo-1574164904299-3a102b110380?auto=format&fit=crop&q=80&w=800'
      }
    ],
    subtotal: 301000,
    discount: 45150,
    shippingFee: 0,
    total: 255850,
    shippingAddress: {
      id: '1',
      label: 'Primary Residence',
      recipient: 'Gauri Bhende',
      street: 'Flat 402, Elite Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zip: '400050',
      country: 'India',
      phone: '+91 98200 12345',
      isDefault: true
    },
    paymentMethod: 'Visa ending in 4242',
    trackingHistory: [
      {
        status: 'In Atelier Production',
        location: 'AORA Atelier Lab, Milan',
        timestamp: 'July 22, 2026 • 10:30 AM',
        description: 'Bespoke tailoring & precision cut completed by master craftsperson.',
        completed: true
      },
      {
        status: 'Quality Inspection',
        location: 'AORA Vault & Finishing Hub, Milan',
        timestamp: 'July 24, 2026 • 04:15 PM',
        description: 'Garment passed 24-point seam strain and fabric authenticity audit.',
        completed: true
      },
      {
        status: 'Dispatched',
        location: 'Chhatrapati Shivaji International Airport, Mumbai',
        timestamp: 'July 25, 2026 • 11:45 PM',
        description: 'Priority flight arrived & cleared custom express clearance.',
        completed: true
      },
      {
        status: 'Out for Delivery',
        location: 'Bandra Delivery Center, Mumbai',
        timestamp: 'July 26, 2026 • 08:30 AM',
        description: 'Courier partner Rajesh M. departed for final white-glove doorstep delivery.',
        completed: true,
        current: true
      },
      {
        status: 'Delivered',
        location: 'Bandra West, Mumbai',
        timestamp: 'Pending Doorstep Handover',
        description: 'Recipients signature required upon arrival.',
        completed: false
      }
    ]
  },
  {
    id: 'AT-81940',
    date: 'June 10, 2026',
    status: 'In Atelier Production',
    trackingNumber: 'AORA-EXPRESS-81940',
    carrier: 'AORA Atelier Direct',
    estimatedDelivery: 'July 30, 2026',
    items: [
      {
        id: 'cloth-4',
        name: 'OVERSIZED TRENCH COAT',
        quantity: 1,
        price: 215000,
        selectedSize: 'L',
        selectedColor: 'Camel Sand',
        image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80&w=800'
      }
    ],
    subtotal: 215000,
    discount: 0,
    shippingFee: 0,
    total: 215000,
    shippingAddress: {
      id: '1',
      label: 'Primary Residence',
      recipient: 'Gauri Bhende',
      street: 'Flat 402, Elite Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zip: '400050',
      country: 'India',
      phone: '+91 98200 12345',
      isDefault: true
    },
    paymentMethod: 'Shop Pay',
    trackingHistory: [
      {
        status: 'In Atelier Production',
        location: 'AORA Atelier Workshop, Paris',
        timestamp: 'June 10, 2026 • 02:00 PM',
        description: 'Custom pattern fitting and raw wool assembly in progress.',
        completed: true,
        current: true
      },
      {
        status: 'Quality Inspection',
        location: 'Quality Assurance Vault',
        timestamp: 'Estimated July 28, 2026',
        description: 'Scheduled for detailed thermal and seam strength check.',
        completed: false
      },
      {
        status: 'Dispatched',
        location: 'International Logistics',
        timestamp: 'Pending',
        description: 'Package pending dispatch to local hub.',
        completed: false
      },
      {
        status: 'Out for Delivery',
        location: 'Destination Hub',
        timestamp: 'Pending',
        description: 'Package pending delivery dispatch.',
        completed: false
      },
      {
        status: 'Delivered',
        location: 'Bandra West, Mumbai',
        timestamp: 'Pending',
        description: 'Final delivery completion.',
        completed: false
      }
    ]
  },
  {
    id: 'AT-29381',
    date: 'April 14, 2026',
    status: 'Delivered',
    trackingNumber: 'AORA-DELIVERED-29381',
    carrier: 'DHL Express Courier',
    courierAgent: {
      name: 'Vikram Singh',
      phone: '+91 98111 22334'
    },
    estimatedDelivery: 'April 18, 2026',
    items: [
      {
        id: 'cloth-7',
        name: 'SILK EVENING GOWN',
        quantity: 1,
        price: 340000,
        selectedSize: 'S',
        selectedColor: 'Emerald Onyx',
        image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&q=80&w=800'
      }
    ],
    subtotal: 340000,
    discount: 51000,
    shippingFee: 0,
    total: 289000,
    shippingAddress: {
      id: '1',
      label: 'Primary Residence',
      recipient: 'Gauri Bhende',
      street: 'Flat 402, Elite Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      zip: '400050',
      country: 'India',
      phone: '+91 98200 12345',
      isDefault: true
    },
    paymentMethod: 'Mastercard ending in 8812',
    trackingHistory: [
      {
        status: 'In Atelier Production',
        location: 'AORA Silk Atelier, Como',
        timestamp: 'April 14, 2026 • 09:00 AM',
        description: 'Raw silk weave and custom embroidery finish.',
        completed: true
      },
      {
        status: 'Quality Inspection',
        location: 'Como Quality Vault',
        timestamp: 'April 15, 2026 • 03:20 PM',
        description: 'Passed luxury garment certification.',
        completed: true
      },
      {
        status: 'Dispatched',
        location: 'Milan Malpensa Airport',
        timestamp: 'April 16, 2026 • 08:10 PM',
        description: 'Dispatched via DHL Express Air.',
        completed: true
      },
      {
        status: 'Out for Delivery',
        location: 'Mumbai Hub',
        timestamp: 'April 18, 2026 • 09:00 AM',
        description: 'Out with courier Vikram S.',
        completed: true
      },
      {
        status: 'Delivered',
        location: 'Bandra West, Mumbai',
        timestamp: 'April 18, 2026 • 02:45 PM',
        description: 'Delivered and signed by Gauri Bhende.',
        completed: true,
        current: true
      }
    ]
  }
];
