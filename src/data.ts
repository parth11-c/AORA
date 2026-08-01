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
  category: 'men' | 'women' | 'accessories';
  image: string;
  images: string[];
  description: string;
  sizes: string[];
  colors: string[];
  details: string[];
  fitId?: string;
  isBestseller?: boolean;
  isNewArrival?: boolean;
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

export const PRODUCTS: Product[] = [];

export const MODEL_FITS: ModelFit[] = [
  {
    id: 'fit-vibes',
    title: 'THE DOWNTOWN MINIMALIST',
    modelHeight: '176 CM',
    size: 'M',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
    tagline: 'A tailored wool blazer paired with flowing wide-leg silk trousers and a draped geometric crepe blouse.',
    itemIds: ['cloth-2', 'cloth-4', 'cloth-5']
  },
  {
    id: 'fit-royal',
    title: 'THE BESPOKE TAILORED LOOK',
    modelHeight: '180 CM',
    size: 'L',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800',
    tagline: 'An architectural wool coat layered over a clean high-collar Egyptian cotton shirt.',
    itemIds: ['cloth-1', 'cloth-3']
  }
];
