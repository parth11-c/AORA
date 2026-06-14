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
  category: 'men' | 'women' | 'kids' | 'featured' | 'new-arrival';
  image: string;
  description: string;
  sizes: string[];
  colors: string[];
  details: string[];
  fitId?: string; // Links this product to a specific Model Fit if desired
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
  // --- New Arrivals Section ---
  {
    id: 'na-1',
    name: 'Aria Silk Blouse',
    price: 320,
    rating: 5,
    reviewsCount: '86 Reviews',
    category: 'new-arrival',
    image: 'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&q=80&w=800',
    description: 'A fluid, light-refracting washed silk crepe blouse featuring heavy drop cuffs, an organic mock collar, and handcrafted mother-of-pearl buttons.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Oatmeal Crepe', 'Alabaster White', 'Midnight Obsidian'],
    details: [
      '100% heavy silk crepe de chine, 22mm weight',
      'Hand-stitched concealed functional placket',
      'Artisanal pleated back yoke for luxury drape flow',
      'Dry clean only'
    ],
    fitId: 'fit-vibes'
  },
  {
    id: 'na-2',
    name: 'Elysian Velvet Blazer',
    price: 540,
    rating: 5,
    reviewsCount: '64 Reviews',
    category: 'new-arrival',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=800',
    description: 'Tailored with sharp precision, this structured velvet blazer exhibits deep padded shoulders and silk satin lapel trims for premier nighttime wear.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Rich Onyx', 'Imperial Burgundy', 'Deep Midnight Blue'],
    details: [
      'Italian cotton-viscose dense velvet pile exterior',
      '100% silk satin interiors and pocket linings',
      'Hand-molded double breast button layout closure',
      'Classic rear dual vent architecture styling'
    ],
    fitId: 'fit-royal'
  },
  {
    id: 'na-3',
    name: 'Crystalline Drop Earrings',
    price: 285,
    rating: 5,
    reviewsCount: '48 Reviews',
    category: 'new-arrival',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800',
    description: 'Sculpture in miniature. Raw clear-cut prism minerals hanging from organic 18-karat recycled solid gold wires.',
    sizes: ['ONESIZE'],
    colors: ['18k Gold & Crystal', 'Sterling Silver & Smokey Quartz'],
    details: [
      'Genuine hand-cut ethically mined quartz crystals',
      'Nickel-free premium hypallergenic materials',
      'Stamped brand monogram detailing on lock clasp',
      'Each natural pair carries unique raw mineral formations'
    ],
    fitId: 'fit-vibes'
  },

  // --- Best Seller Section (Luxury Minimalist Neutral Backdrops) ---
  {
    id: 'bs-1',
    name: 'Satin Pleated Vest',
    price: 240,
    rating: 5,
    reviewsCount: '1.2k Reviews',
    category: 'featured',
    isBestseller: true,
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
    description: 'A structural asymmetric vest that wraps around the torso with fluid pleating and a hidden side tie. Styled for editorial distinction.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Champagne Satin', 'Charcoal Matte'],
    details: [
      'Fluid heavy viscose-satin with sand washed finish',
      'Asymmetric structural crossover fastening',
      'Satin-covered invisible loop adjusters',
      'Perfect standalone vest or structured jacket insert'
    ],
    fitId: 'fit-vibes'
  },
  {
    id: 'bs-2',
    name: 'Aurelia Gold Choker',
    price: 680,
    rating: 5,
    reviewsCount: '980 Reviews',
    category: 'featured',
    isBestseller: true,
    image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=800',
    description: 'A sculptural, organically contoured raw choker necklace engineered to embrace the collarbones with fluid grace.',
    sizes: ['ONESIZE'],
    colors: ['24k Gold Vermeil', 'Heavy Sterling Silver'],
    details: [
      'Thick 2.5-micron gold vermeil coat on solid silver core',
      'Spring-loaded concealed rear safety hinge',
      'Mirror polished interior with soft satin outer face',
      'Accompanied by custom suede archival storage box'
    ],
    fitId: 'fit-creative'
  },
  {
    id: 'bs-3',
    name: 'Ivory Cashmere Coat',
    price: 890,
    rating: 5,
    reviewsCount: '1.9k Reviews',
    category: 'featured',
    isBestseller: true,
    image: 'https://images.unsplash.com/photo-1548624149-fb9bb8af55d5?auto=format&fit=crop&q=80&w=800',
    description: 'The pinnacle of luxury outerwear. Spun from double-faced cashmere with seamless hand-locked hems and an elegant cascading wrap silhouette.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Cloud Ivory', 'Caramel Beige', 'Classic Noir Black'],
    details: [
      '100% fine double-faced Inner Mongolia cashmere pile',
      'Entirely zero-seam hidden hand-rolled stitch construction',
      'Detachable self-belt for tailored or fluid options',
      'Slightly oversized profile perfect for elegant layered suits'
    ],
    fitId: 'fit-royal'
  },
  {
    id: 'bs-4',
    name: 'Sienna Silk Trouser',
    price: 380,
    rating: 5,
    reviewsCount: '2.4k Reviews',
    category: 'featured',
    isBestseller: true,
    image: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&q=80&w=800',
    description: 'Flowing floor-length tailored pants featuring an elegant high rise, deep side pleats, and comfortable concealed lateral pockets.',
    sizes: ['24', '26', '28', '30', '32'],
    colors: ['Warm Clay Sienna', 'Alabaster Sand', 'Midnight Ink'],
    details: [
      'Structured heavyweight silk triple-gabardine woven face',
      'Relaxed high-waisted architectural column leg line',
      'Genuine corozo military belt-loop buttons',
      'Pre-shrunk silk fiber for flawless leg-line crease preservation'
    ],
    fitId: 'fit-vibes'
  },

  // --- Supplementary Standard Shop items to fill out Men/Women/Kids categories ---
  {
    id: 'shop-w1',
    name: 'Monolith Knit Dress',
    price: 410,
    rating: 5,
    reviewsCount: '380 Reviews',
    category: 'women',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=800',
    description: 'A sleek, figure-skimming knit column dress structured with premium merino ribbing and an elegant, delicate low open back strap loop.',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: ['Deep Bronze', 'Warm Pearl Beige', 'Nero Black'],
    details: [
      '80% fine extrafine merino wool, 20% Mulberry silk blend',
      'Refined structural ribbed knit texture blocks',
      'Eco-certified anti-pilling high-twisted fiber yarn',
      'Machine washable on cold delicate cycle, dry flat'
    ]
  },
  {
    id: 'shop-m1',
    name: 'T-Bar Signature Bracelet',
    price: 450,
    rating: 5,
    reviewsCount: '580 Reviews',
    category: 'men',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
    description: 'An architectural chain masterpiece. Heavy solid cast links featuring our signature geometric T-Bar secure click lock.',
    sizes: ['S', 'M', 'L'],
    colors: ['18k Yellow Gold Dipped', 'Polished Solid Sterling Silver'],
    details: [
      'Heavy cast solid 925 sterling silver base alloy',
      'Individually hand-soldered, filed, and micro-buffed links',
      'Engraved brand validation stamps and year of forge',
      'Weight: 42g pure metal density'
    ]
  },
  {
    id: 'shop-k1',
    name: 'Petit Cashmere Cape',
    price: 180,
    rating: 5,
    reviewsCount: '120 Reviews',
    category: 'kids',
    image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&q=80&w=500',
    description: 'A cloud-soft miniature wrap cape keeping younger family trendsetters incredibly cozy and impeccably styled.',
    sizes: ['2Y', '4Y', '6Y', '8Y'],
    colors: ['Soft Honey', 'Poudre Pink', 'Gentle Blue'],
    details: [
      '100% fine double-woven premium cashmere wool',
      'Chafeless interior satin ribbon borders',
      'Easy snap magnetic secure collar fastener'
    ]
  }
];

export const MODEL_FITS: ModelFit[] = [
  {
    id: 'fit-vibes',
    title: 'THE SHIELDS OF AURELIA',
    modelHeight: '176 CM',
    size: 'S',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
    tagline: 'Flowing natural silk blouses juxtaposed elegantly over structured gold vermeil chest contours and wide-leg silk trousers.',
    itemIds: ['na-1', 'na-3', 'bs-1', 'bs-4']
  },
  {
    id: 'fit-royal',
    title: 'THE MONOCHROME COUTURE',
    modelHeight: '180 CM',
    size: 'M',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=800',
    tagline: 'Precision dual-vent velvet blazers married with hand-locked double-faced ivory wrap coats.',
    itemIds: ['na-2', 'bs-3', 'shop-m1']
  }
];
