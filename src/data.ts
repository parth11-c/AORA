/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  reviewsCount: string;
  category: 'rings' | 'earrings' | 'ear-cuffs' | 'featured' | 'new-arrival';
  image: string;
  images: string[];
  description: string;
  sizes: string[];
  colors: string[];
  details: string[];
  fitId?: string;
  isBestseller?: boolean;
}

export interface ModelFit {
  id: string;
  title: string;
  modelHeight: string;
  size: string;
  image: string;
  tagline: string;
  itemIds: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'jewel-1',
    name: 'LEOPARD DIAMOND RING',
    price: 222000,
    rating: 5,
    reviewsCount: '48 Reviews',
    category: 'rings',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'An exquisite statement piece, this Leopard Diamond Ring features hand-set black enamel leopard spots surrounded by brilliant cut diamonds in 18K yellow gold.',
    sizes: ['5', '6', '7', '8'],
    colors: ['18K Yellow Gold'],
    details: [
      '18K Solid Yellow Gold',
      'Brilliant cut round diamonds (Total weight: 1.25 carats)',
      'Hand-painted premium black enamel detailing',
      'Custom luxury AORA jewelry box included'
    ],
    fitId: 'fit-royal'
  },
  {
    id: 'jewel-2',
    name: 'CURVE HUGGIES 18K',
    price: 123000,
    rating: 5,
    reviewsCount: '86 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Smooth, modern, and effortlessly chic, these Curve Huggies in 18K yellow gold wrap the ear with a subtle, contemporary elegance.',
    sizes: ['One Size'],
    colors: ['18K Yellow Gold'],
    details: [
      '18K Solid Yellow Gold (Total weight: 4.8 grams)',
      'Polished mirror finish with rounded edges',
      'Secure click-lock clasp mechanism',
      'Hypoallergenic and nickel-free'
    ],
    fitId: 'fit-vibes',
    isBestseller: true
  },
  {
    id: 'jewel-3',
    name: 'CLAW CLIMBER EARRING',
    price: 654000,
    rating: 5,
    reviewsCount: '32 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Artistically styled claws that climb the lobe, featuring channel-set baguette cut diamonds set in 18K yellow gold.',
    sizes: ['Left Ear', 'Right Ear', 'Pair'],
    colors: ['18K Yellow Gold'],
    details: [
      '18K Solid Yellow Gold',
      'Hand-selected baguette-cut white diamonds (VVS clarity)',
      'Anatomical climb curvature fitting',
      'Requires a single standard lobe piercing'
    ],
    fitId: 'fit-royal'
  },
  {
    id: 'jewel-4',
    name: 'SNOW PAVÉ DIAMOND FLICK EARRING',
    price: 440000, // matches product code suffix or price in screenshot: 4,40,000 (Wait, 440000 rupees)
    rating: 5,
    reviewsCount: '64 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'A sparkling play of 208 natural round diamonds set in lustrous 14k yellow gold. Effortlessly chic, these earrings catch the light and attention with every flick.',
    sizes: ['One Size'],
    colors: ['14K Yellow Gold'],
    details: [
      '14K Solid Yellow Gold',
      '208 Hand-set natural round brilliant cut diamonds',
      'Polished high-gloss crescent curve outline styling',
      'Secure security post latch backing'
    ],
    fitId: 'fit-vibes',
    isBestseller: true
  },
  {
    id: 'jewel-5',
    name: 'CURVE HUGGIES 14K',
    price: 88000,
    rating: 5,
    reviewsCount: '19 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Smaller version of our classic curve huggies, crafted in durable 14K yellow gold for an understated daily signature.',
    sizes: ['One Size'],
    colors: ['14K Yellow Gold'],
    details: [
      '14K Solid Yellow Gold',
      'Understated minimal proportions',
      'Click-to-lock secure fitting'
    ]
  },
  {
    id: 'jewel-6',
    name: 'WHITE CURVE HUGGIES 14K',
    price: 87000,
    rating: 5,
    reviewsCount: '24 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Sleek and ice-cool 14K white gold huggies featuring a subtle high-polish curve that catches the light beautifully.',
    sizes: ['One Size'],
    colors: ['14K White Gold'],
    details: [
      '14K Solid White Gold with Rhodium plating',
      'Brilliant white gold reflectivity',
      'Click-lock closure'
    ]
  },
  {
    id: 'jewel-7',
    name: 'ROSE CURVE HUGGIES 14K',
    price: 89000,
    rating: 5,
    reviewsCount: '12 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Warm, radiant rose gold curve huggies crafted in 14K gold, adding a soft, romantic touch to your jewelry edit.',
    sizes: ['One Size'],
    colors: ['14K Rose Gold'],
    details: [
      '14K Solid Rose Gold',
      'Romantic blush hue gold alloy',
      'Ideal for stacking layouts'
    ]
  },
  {
    id: 'jewel-8',
    name: 'WHITE CURVE HUGGIES 18K',
    price: 113000,
    rating: 5,
    reviewsCount: '41 Reviews',
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'Exquisite 18K white gold huggies that follow the natural curvature of the ear with structured, architectural simplicity.',
    sizes: ['One Size'],
    colors: ['18K White Gold'],
    details: [
      '18K Solid White Gold',
      'High-grade premium rhodium overlay finish',
      'Daily wear secure latch'
    ]
  },
  {
    id: 'jewel-9',
    name: 'BLUE ENAMEL PAVÉ EAR CUFF',
    price: 178000,
    rating: 5,
    reviewsCount: '53 Reviews',
    category: 'ear-cuffs',
    image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800'
    ],
    description: 'A bold pop of color, this ear cuff combines vibrant cobalt blue enamel with brilliant white diamond pavé bands in 18K gold.',
    sizes: ['One Size'],
    colors: ['18K Yellow Gold / Blue Enamel'],
    details: [
      '18K Solid Yellow Gold',
      'Cobalt Blue hand-fired glass enamel bands',
      'Pavé white diamonds (0.35 carats)',
      'Slip-on comfortable cuff structure'
    ],
    isBestseller: true
  }
];

export const MODEL_FITS: ModelFit[] = [
  {
    id: 'fit-vibes',
    title: 'THE HUGGIES STACK',
    modelHeight: '176 CM',
    size: 'One Size',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
    tagline: 'Delicate stacked hoops and curve huggies styled with clean diamond climber accents.',
    itemIds: ['jewel-2', 'jewel-4', 'jewel-5']
  },
  {
    id: 'fit-royal',
    title: 'THE DIAMOND LUXE',
    modelHeight: '180 CM',
    size: 'One Size',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
    tagline: 'High-jewelry diamond statements featuring climber earrings and leopard cocktail rings.',
    itemIds: ['jewel-1', 'jewel-3']
  }
];
