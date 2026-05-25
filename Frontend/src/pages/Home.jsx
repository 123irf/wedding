import { startTransition, useEffect, useEffectEvent, useRef, useState } from 'react'
import groomVisual from '../assets/groom.png'
import jewelleryVisual from '../assets/jewellery.png'
import heroVisual from '../assets/slide1-q82.jpg'
import AuthModal from '../components/AuthModal'
import useCartSummary from '../hooks/useCartSummary'
import useAuthSession from '../hooks/useAuthSession'
import { clearStoredAuthSession, getSessionFirstName } from '../lib/auth'
import { addProductToCart } from '../lib/cart'

const topbarMessage = 'Free Shipping on Orders Above Rs4999'

const fallbackNavLinks = [
  { label: 'Bride', href: '#bride-and-groom' },
  { label: 'Groom', href: '#bride-and-groom' },
  { label: 'Jewellery', href: '#quick-categories' },
  { label: 'Accessories', href: '#quick-categories' },
  { label: 'Beauty', href: '#quick-categories' },
  { label: 'Wedding Services', href: '#wedding-services' },
]

const fallbackHeroSlides = [
  {
    key: 'couple',
    image: heroVisual,
    alt: 'WEDORA bridal celebration banner',
    imagePosition: '72% center',
    eyebrow: 'New Collection 2026',
    titleLines: ['Celebrate', 'Your Forever'],
    descriptionLines: ['Exquisite wedding styles', 'For every beautiful moment'],
    cta: 'Shop Now',
    href: '#trending-favourites',
  },
  {
    key: 'bride',
    image: jewelleryVisual,
    alt: 'WEDORA jewellery collection banner',
    imagePosition: 'center center',
    eyebrow: 'Bride Edit',
    titleLines: ['Bridal', 'Collection'],
    descriptionLines: ['Timeless elegance', 'For every ceremony'],
    cta: 'Explore Now',
    href: '#bride-and-groom',
  },
  {
    key: 'groom',
    image: groomVisual,
    alt: 'WEDORA groom sherwani collection banner',
    imagePosition: 'center center',
    eyebrow: 'Groom Edit',
    titleLines: ['Groom', 'Collection'],
    descriptionLines: ['Royal tailoring', 'For the grand arrival'],
    cta: 'Explore Now',
    href: '#bride-and-groom',
  },
]

const fallbackQuickCategories = [
  { title: 'Bridal Wear', slug: 'bridal-wear', icon: 'sparkles', href: '#bride-and-groom' },
  { title: 'Groom Wear', slug: 'groom-wear', icon: 'arch', href: '#bride-and-groom' },
  { title: 'Jewellery', slug: 'jewellery', icon: 'gem', href: '#trending-collections' },
  { title: 'Beauty', slug: 'beauty', icon: 'drop', href: '#trending-collections' },
  { title: 'Accessories', slug: 'accessories', icon: 'bag', href: '#trending-favourites' },
  { title: 'Footwear', slug: 'footwear', icon: 'heels', href: '#trending-favourites' },
  { title: 'Decor & Gifts', slug: 'decor-gifts', icon: 'flower', href: '#wedding-services' },
]

const coupleCollections = [
  {
    title: 'Bride Collection',
    eyebrow: 'Soft glamour',
    description:
      'Lehengas, heirloom jewellery, and beauty essentials styled for every ceremony with a warm, emotional finish.',
    cta: 'Explore Bridal Edit',
    image: heroVisual,
    imagePosition: '72% center',
    tone: 'rose',
    highlights: ['Lehenga Stories', 'Jewellery Layers', 'Beauty Rituals'],
  },
  {
    title: 'Groom Collection',
    eyebrow: 'Royal tailoring',
    description:
      'Sherwanis, safa pairings, and finishing details curated for a grand entry that still feels refined and modern.',
    cta: 'Explore Groom Edit',
    image: groomVisual,
    imagePosition: 'center center',
    tone: 'gold',
    highlights: ['Sherwani Edit', 'Mojari Picks', 'Ceremony Details'],
  },
]

const featuredCollections = [
  {
    title: 'Bridal Jewellery',
    subtitle: 'Statement layers for pheras, receptions, and heirloom-worthy portraits.',
    cta: 'Shop the edit',
    image: jewelleryVisual,
    imagePosition: 'center center',
    tone: 'gold',
    accent: 'Rose Gold Shine',
  },
  {
    title: 'Groom Sherwani',
    subtitle: 'Ivory, sand, and regal silhouettes tailored for elegant wedding arrivals.',
    cta: 'Explore now',
    image: groomVisual,
    imagePosition: 'center center',
    tone: 'sand',
    accent: 'Royal Arrival',
  },
  {
    title: 'Bridal Glow Essentials',
    subtitle: 'Camera-ready finishing touches for luminous skin and soft celebratory glam.',
    cta: 'View beauty picks',
    image: heroVisual,
    imagePosition: '72% center',
    tone: 'rose',
    accent: 'Reception Ready',
  },
]

const collectionSlug = 'wedding-collection'
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')

const fallbackCollectionProducts = [
  {
    name: 'Embroidered Bridal Lehenga',
    details: 'Silk Blend | Maroon',
    price: 'Rs 24,999',
    originalPrice: 'Rs 39,999',
    discount: '38% OFF',
    rating: '4.8',
    reviews: '120',
    sold: '2K+ sold',
    badge: 'Bestseller',
    badgeTone: 'warm',
    badgeIcon: 'sparkles',
    media: 'photo',
    tone: 'maroon',
    imagePosition: '84% center',
    cta: 'Add to Cart',
  },
  {
    name: 'Embroidered Sherwani',
    details: 'Jacquard | Ivory',
    price: 'Rs 16,999',
    originalPrice: 'Rs 24,999',
    discount: '32% OFF',
    rating: '4.7',
    reviews: '89',
    sold: '1K+ sold',
    badge: 'New Arrival',
    badgeTone: 'sage',
    badgeIcon: 'sparkles',
    media: 'scene',
    scene: 'sherwani',
    sceneNote: 'Royal Ivory',
    icon: 'arch',
    tone: 'ivory',
    cta: 'Add to Cart',
  },
  {
    name: 'Kundan Necklace Set',
    details: 'Brass | Gold Plated',
    price: 'Rs 7,499',
    originalPrice: 'Rs 12,499',
    discount: '40% OFF',
    rating: '4.9',
    reviews: '200',
    sold: '3K+ sold',
    badge: 'Popular',
    badgeTone: 'warm',
    badgeIcon: 'star',
    media: 'scene',
    scene: 'necklace',
    sceneNote: 'Emerald Drop Finish',
    icon: 'gem',
    tone: 'emerald',
    cta: 'Add to Cart',
  },
  {
    name: 'Embellished Heels',
    details: 'PU Leather | Gold',
    price: 'Rs 2,999',
    originalPrice: 'Rs 4,999',
    discount: '40% OFF',
    rating: '4.6',
    reviews: '76',
    sold: '800+ sold',
    badge: 'Trending',
    badgeTone: 'lilac',
    badgeIcon: 'star',
    media: 'scene',
    scene: 'heels',
    sceneNote: 'Reception Ready',
    icon: 'heels',
    tone: 'champagne',
    cta: 'Add to Cart',
  },
  {
    name: 'Designer Saree',
    details: 'Georgette | Blush Pink',
    price: 'Rs 8,999',
    originalPrice: 'Rs 14,999',
    discount: '40% OFF',
    rating: '4.7',
    reviews: '95',
    sold: '1K+ sold',
    badge: 'Bestseller',
    badgeTone: 'warm',
    badgeIcon: 'sparkles',
    media: 'photo',
    tone: 'blush',
    imagePosition: '86% center',
    cta: 'Add to Cart',
  },
  {
    name: "Men's Mojari",
    details: 'Leather | Beige',
    price: 'Rs 1,999',
    originalPrice: 'Rs 3,499',
    discount: '43% OFF',
    rating: '4.6',
    reviews: '42',
    sold: '600+ sold',
    badge: 'New Arrival',
    badgeTone: 'sage',
    badgeIcon: 'sparkles',
    media: 'scene',
    scene: 'mojari',
    sceneNote: 'Hand-finished Pair',
    icon: 'loafer',
    tone: 'sand',
    cta: 'Add to Cart',
  },
  {
    name: 'Luxury Oud Perfume',
    details: '100 ml | Eau De Parfum',
    price: 'Rs 3,499',
    originalPrice: 'Rs 5,999',
    discount: '42% OFF',
    rating: '4.8',
    reviews: '150',
    sold: '2K+ sold',
    badge: 'Popular',
    badgeTone: 'warm',
    badgeIcon: 'star',
    media: 'scene',
    scene: 'perfume',
    sceneNote: 'Amber Floral Notes',
    icon: 'bottle',
    tone: 'amber',
    cta: 'Add to Cart',
  },
  {
    name: 'Floral Mandap Decor',
    details: 'Premium Decor | Customizable',
    price: 'Rs 24,999',
    originalPrice: 'Rs 35,999',
    discount: '31% OFF',
    rating: '4.9',
    reviews: '30',
    sold: '400+ sold',
    badge: 'Trending',
    badgeTone: 'lilac',
    badgeIcon: 'star',
    media: 'scene',
    scene: 'decor',
    sceneNote: 'Custom Floral Build',
    icon: 'arch',
    tone: 'garden',
    action: 'single',
    cta: 'Enquire Now',
    ctaIcon: 'phone',
  },
]

const fallbackProducts = fallbackCollectionProducts.map((product) => ({
  ...product,
  action: product.action ?? 'cart',
  badgeIcon: product.badgeIcon ?? '',
  badgeTone: product.badgeTone ?? 'warm',
  cta: product.cta ?? 'Add to Cart',
  ctaIcon: product.ctaIcon ?? '',
  imageUrl: product.imageUrl ?? '',
  imagePosition: product.imagePosition ?? '50% center',
  media: product.media ?? 'photo',
  sceneNote: product.sceneNote ?? '',
}))

const fallbackCollectionInfo = {
  slug: collectionSlug,
  name: 'Wedding Collection',
  subtitle: 'Handpicked styles for your big day',
  productCount: fallbackProducts.length,
}

const fallbackCatalogDiscovery = {
  collection_slug: collectionSlug,
  collection_name: fallbackCollectionInfo.name,
  collection_subtitle: fallbackCollectionInfo.subtitle,
  total_products: fallbackProducts.length,
  audiences: [
    { value: 'bride', label: 'Bride', count: 3 },
    { value: 'groom', label: 'Groom', count: 2 },
    { value: 'couple', label: 'Couple', count: 3 },
  ],
  categories: fallbackQuickCategories.map((category, index) => ({
    slug: category.slug,
    name: category.title,
    count: Math.max(1, fallbackProducts.length - index),
  })),
  events: [],
  listing_types: [
    { value: 'product', label: 'Product', count: 7 },
    { value: 'service', label: 'Service', count: 1 },
  ],
}

function normalizeProduct(product) {
  return {
    ...product,
    action: product.action ?? 'cart',
    badgeIcon: product.badgeIcon ?? product.badge_icon ?? '',
    badgeTone: product.badgeTone ?? product.badge_tone ?? 'warm',
    cta: product.cta ?? 'Add to Cart',
    ctaIcon: product.ctaIcon ?? product.cta_icon ?? '',
    imageUrl: product.imageUrl ?? product.image_url ?? '',
    imagePosition: product.imagePosition ?? product.image_position ?? '50% center',
    media: product.media ?? 'photo',
    sceneNote: product.sceneNote ?? product.scene_note ?? '',
  }
}

function normalizeCollection(source, productCount = fallbackCollectionInfo.productCount) {
  return {
    slug: source?.slug ?? source?.collection_slug ?? fallbackCollectionInfo.slug,
    name: source?.name ?? source?.collection_name ?? fallbackCollectionInfo.name,
    subtitle: source?.subtitle ?? source?.collection_subtitle ?? fallbackCollectionInfo.subtitle,
    productCount: source?.product_count ?? productCount,
  }
}

function normalizeCatalogDiscovery(payload) {
  if (!payload || typeof payload !== 'object') {
    return fallbackCatalogDiscovery
  }

  return {
    collection_slug: payload.collection_slug ?? fallbackCatalogDiscovery.collection_slug,
    collection_name: payload.collection_name ?? fallbackCatalogDiscovery.collection_name,
    collection_subtitle: payload.collection_subtitle ?? fallbackCatalogDiscovery.collection_subtitle,
    total_products: Number.isFinite(payload.total_products) ? payload.total_products : fallbackCatalogDiscovery.total_products,
    audiences: Array.isArray(payload.audiences) && payload.audiences.length > 0 ? payload.audiences : fallbackCatalogDiscovery.audiences,
    categories: Array.isArray(payload.categories) && payload.categories.length > 0 ? payload.categories : fallbackCatalogDiscovery.categories,
    events: Array.isArray(payload.events) ? payload.events : fallbackCatalogDiscovery.events,
    listing_types:
      Array.isArray(payload.listing_types) && payload.listing_types.length > 0
        ? payload.listing_types
        : fallbackCatalogDiscovery.listing_types,
  }
}

const weddingServices = [
  {
    title: 'Photography',
    description: 'Editorial coverage for engagement shoots, rituals, and reception portraits.',
    icon: 'camera',
    tone: 'rose',
  },
  {
    title: 'Makeup Artist',
    description: 'Soft glam, heritage looks, and touch-up planning that lasts across every event.',
    icon: 'drop',
    tone: 'champagne',
  },
  {
    title: 'Decoration',
    description: 'Mandap florals, aisle styling, and intimate settings with a warm luxury feel.',
    icon: 'flower',
    tone: 'sage',
  },
  {
    title: 'Catering',
    description: 'Curated menus and plated experiences that feel thoughtful instead of generic.',
    icon: 'toast',
    tone: 'amber',
  },
]

const testimonials = [
  {
    quote:
      'Everything felt curated instead of crowded. The bride and groom edits made planning feel calm from the first shortlist.',
    name: 'Aarohi & Vihaan',
    detail: 'Jaipur celebration',
  },
  {
    quote:
      'We loved the spacious flow and service guidance. It felt closer to a luxury boutique than a busy marketplace.',
    name: 'Sana & Rohan',
    detail: 'Delhi wedding weekend',
  },
  {
    quote:
      'The collections carried emotion and clarity. We moved from jewellery to sherwanis to decor without losing the story.',
    name: 'Mira & Aditya',
    detail: 'Udaipur destination wedding',
  },
]

const footerShopLinks = [
  { label: 'Bridal Wear', href: '#bride-and-groom' },
  { label: 'Groom Wear', href: '#bride-and-groom' },
  { label: 'Jewellery', href: '#trending-collections' },
  { label: 'Footwear', href: '#trending-favourites' },
]

const footerPlanningLinks = [
  { label: 'Custom Design Requests', href: '#custom-design' },
  { label: 'Wedding Decor', href: '#wedding-services' },
  { label: 'Vendor Collections', href: '#wedding-services' },
  { label: 'Couple Wishlist', href: '#testimonials' },
]

const footerSupportLinks = [
  { label: 'Track Order', href: '#/orders' },
  { label: 'Shipping & Returns', href: '#testimonials' },
  { label: 'Size Guide', href: '#trending-favourites' },
  { label: 'Help & Support', href: '#/login' },
]

function AppIcon({ name, className }) {
  let icon

  switch (name) {
    case 'menu':
      icon = (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )
      break
    case 'flower':
      icon = (
        <>
          <circle cx="12" cy="7" r="3" />
          <circle cx="17" cy="12" r="3" />
          <circle cx="12" cy="17" r="3" />
          <circle cx="7" cy="12" r="3" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </>
      )
      break
    case 'lotus':
      icon = (
        <>
          <path d="M12 5.2c-1.5 1.4-2.4 3.5-2.4 5.8 0 1.8.6 3.4 2.4 4.8 1.8-1.4 2.4-3 2.4-4.8 0-2.3-.9-4.4-2.4-5.8Z" />
          <path d="M12 15.8c-3.1-.7-5.5-3-5.5-6 0-1.6.5-3.1 1.6-4.4 2.2 1.1 3.7 3.5 3.9 6.6" />
          <path d="M12 15.8c3.1-.7 5.5-3 5.5-6 0-1.6-.5-3.1-1.6-4.4-2.2 1.1-3.7 3.5-3.9 6.6" />
          <path d="M5 18.4c1.8-2 4.3-3 7-3s5.2 1 7 3" />
        </>
      )
      break
    case 'heart':
      icon = (
        <path d="M12 20s-6.2-4.2-8.4-8C1.7 8.8 3.2 5 6.9 5c2.1 0 3.3 1.2 4.1 2.5C11.8 6.2 13 5 15.1 5 18.8 5 20.3 8.8 20.4 12c-2.2 3.8-8.4 8-8.4 8Z" />
      )
      break
    case 'user':
      icon = (
        <>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
        </>
      )
      break
    case 'bell':
      icon = (
        <>
          <path d="M6 16h12c-1.2-1.3-1.8-3-1.8-4.8V10a4.2 4.2 0 1 0-8.4 0v1.2C7.8 13 7.2 14.7 6 16Z" />
          <path d="M10 18a2 2 0 0 0 4 0" />
        </>
      )
      break
    case 'bag':
      icon = (
        <>
          <path d="M6 8h12l-1 11H7L6 8Z" />
          <path d="M9 10V8a3 3 0 0 1 6 0v2" />
        </>
      )
      break
    case 'cart':
      icon = (
        <>
          <circle cx="10" cy="18" r="1.5" />
          <circle cx="17" cy="18" r="1.5" />
          <path d="M4 6h2.4l1.4 7.2h9l2-5.2H8.2" />
        </>
      )
      break
    case 'search':
      icon = (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="m16 16 4 4" />
        </>
      )
      break
    case 'pin':
      icon = (
        <>
          <path d="M12 20s-5-4.5-5-9a5 5 0 1 1 10 0c0 4.5-5 9-5 9Z" />
          <circle cx="12" cy="11" r="1.7" />
        </>
      )
      break
    case 'chevronDown':
      icon = <path d="m6 9 6 6 6-6" />
      break
    case 'chevronRight':
      icon = <path d="m9 6 6 6-6 6" />
      break
    case 'chevronLeft':
      icon = <path d="m15 6-6 6 6 6" />
      break
    case 'star':
      icon = (
        <path d="m12 3.6 2.5 5.1 5.6.8-4 3.9 1 5.5-5.1-2.7-5.1 2.7 1-5.5-4-3.9 5.6-.8L12 3.6Z" />
      )
      break
    case 'ring':
      icon = (
        <>
          <path d="M9.5 8.5 12 4l2.5 4.5" />
          <path d="M10.5 6.8h3" />
          <circle cx="12" cy="14" r="5" />
        </>
      )
      break
    case 'sun':
      icon = (
        <>
          <circle cx="12" cy="12" r="3.7" />
          <path d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5" />
        </>
      )
      break
    case 'leaf':
      icon = (
        <>
          <path d="M18 6c-5.4 0-9.2 2.7-10.6 7.4-.6 1.8-.6 3.5-.6 4.6 1.1 0 2.8 0 4.6-.6C16 15.9 18.7 12.1 18 6Z" />
          <path d="M8 16c1.5-2.1 3.7-4.1 6.7-5.6" />
        </>
      )
      break
    case 'drop':
      icon = (
        <>
          <path d="M12 4.5c2.8 3.6 4.5 6 4.5 8.2A4.5 4.5 0 1 1 7.5 12.7c0-2.2 1.7-4.6 4.5-8.2Z" />
        </>
      )
      break
    case 'music':
      icon = (
        <path d="M14 5v10.5a2.5 2.5 0 1 1-2.5-2.5c.6 0 1.1.1 1.5.4V7.3L18 6v8.5a2.5 2.5 0 1 1-2.5-2.5c.6 0 1.1.1 1.5.4V5.4L14 5Z" />
      )
      break
    case 'arch':
      icon = (
        <>
          <path d="M4 20h16" />
          <path d="M6.5 20V11.2L12 6l5.5 5.2V20" />
          <path d="M9 20v-5h6v5" />
        </>
      )
      break
    case 'toast':
      icon = (
        <>
          <path d="M6 4h4v1.2A2.8 2.8 0 0 1 7.2 8 2.8 2.8 0 0 1 4.4 5.2V4H6Z" />
          <path d="M17.6 4h-4v1.2A2.8 2.8 0 0 0 16.4 8a2.8 2.8 0 0 0 2.8-2.8V4h-1.6Z" />
          <path d="M7.2 8v4.5L5.5 20M16.4 8v4.5L18.1 20M9.5 20h-8M22 20h-8" />
        </>
      )
      break
    case 'camera':
      icon = (
        <>
          <path d="M4 8.5h4L9.5 6h5L16 8.5h4v9.5H4V8.5Z" />
          <circle cx="12" cy="13.3" r="3.2" />
        </>
      )
      break
    case 'plane':
      icon = <path d="m21 4-8.5 8.5M21 4l-6.5 16-2.4-6.9L5.2 10.7 21 4Z" />
      break
    case 'shield':
      icon = (
        <path d="M12 3.8 18 6v5.3c0 4.1-2.4 7-6 8.9-3.6-1.9-6-4.8-6-8.9V6l6-2.2Z" />
      )
      break
    case 'truck':
      icon = (
        <>
          <path d="M3.5 7.5h9v7h-9zM12.5 9h3.7l2.3 2.6v2.9h-6Z" />
          <circle cx="7" cy="17" r="1.6" />
          <circle cx="16.7" cy="17" r="1.6" />
        </>
      )
      break
    case 'refresh':
      icon = (
        <>
          <path d="M19 7.5V4h-3.5" />
          <path d="M19 4a8 8 0 1 0 2.2 8.5" />
        </>
      )
      break
    case 'lock':
      icon = (
        <>
          <rect x="5.5" y="10.5" width="13" height="9" rx="2.2" />
          <path d="M8.5 10.5V8.6a3.5 3.5 0 1 1 7 0v1.9" />
        </>
      )
      break
    case 'sparkles':
      icon = (
        <>
          <path d="M12 3.5 13.7 8 18.5 9.7 13.7 11.4 12 16l-1.7-4.6L5.5 9.7 10.3 8 12 3.5Z" />
          <path d="M18.5 4.5 19.2 6l1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7.7-1.5ZM6 16.5l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7.7-1.5Z" />
        </>
      )
      break
    case 'bottle':
      icon = (
        <>
          <path d="M10 4.5h4" />
          <path d="M10.8 4.5v2.2l-1.8 1.9V19h6V8.6L13.2 6.7V4.5" />
          <path d="M9 12h6" />
        </>
      )
      break
    case 'receipt':
      icon = (
        <>
          <path d="M8 4.5h8v15l-2-1.4-2 1.4-2-1.4-2 1.4v-15Z" />
          <path d="M10 8h4M10 11.5h4M10 15h3" />
        </>
      )
      break
    case 'gem':
      icon = (
        <>
          <path d="M7 8.2 9.4 5h5.2L17 8.2 12 19 7 8.2Z" />
          <path d="M7 8.2h10M9.4 5 12 8.2 14.6 5" />
        </>
      )
      break
    case 'heels':
      icon = <path d="M4 16.5h16c-.3-1.9-2-3-4.1-3.4-2.9-.7-4.5-2.4-5.1-5.8-.8 2.8-2.3 5.1-6.8 5.7V16.5Z" />
      break
    case 'loafer':
      icon = (
        <>
          <path d="M4.5 15.5c1.7 0 3.3-.4 4.7-1.2L12 12.7c.8-.4 1.6-.7 2.5-.7h2.2c1.5 0 2.8 1 3.2 2.4l.6 2.1H4.5v-1Z" />
          <path d="M9.8 14.2 8.4 11.8" />
        </>
      )
      break
    case 'phone':
      icon = (
        <path d="M8.7 5.5c.3-.7 1.1-1 1.8-.8l1.9.6c.7.2 1.1.9 1 1.6l-.3 1.9c-.1.4 0 .8.3 1.1l1.4 1.4c.3.3.7.4 1.1.3l1.9-.3c.7-.1 1.4.3 1.6 1l.6 1.9c.2.7-.1 1.5-.8 1.8l-1.7.8c-.9.4-2 .5-3 .2-2.5-.7-4.7-2.1-6.5-3.9-1.8-1.8-3.2-4-3.9-6.5-.3-1-.2-2.1.2-3l.8-1.7Z" />
      )
      break
    case 'headset':
      icon = (
        <>
          <path d="M5 13v-1a7 7 0 1 1 14 0v1" />
          <rect x="4.5" y="12.5" width="3.5" height="5.5" rx="1.6" />
          <rect x="16" y="12.5" width="3.5" height="5.5" rx="1.6" />
          <path d="M19.5 18c0 1.7-1.3 3-3 3H13" />
        </>
      )
      break
    case 'board':
      icon = (
        <>
          <path d="M8 4.5h8v15H8z" />
          <path d="M10 8h4M10 11.5h4M10 15h4" />
          <path d="M9.5 3.5h5v2h-5z" />
        </>
      )
      break
    default:
      icon = <circle cx="12" cy="12" r="6" />
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {icon}
    </svg>
  )
}

function ActionIconButton({ icon, label, count, className = '', href, onClick }) {
  const normalizedCount = Number(count)
  const shouldShowCount = Number.isFinite(normalizedCount) && normalizedCount > 0

  const content = (
    <>
      <AppIcon className="icon-button__icon" name={icon} />
      {shouldShowCount ? <span className="icon-button__badge">{normalizedCount}</span> : null}
    </>
  )

  if (href) {
    return (
      <a aria-label={label} className={`icon-button ${className}`.trim()} href={href}>
        {content}
      </a>
    )
  }

  return (
    <button aria-label={label} className={`icon-button ${className}`.trim()} onClick={onClick} type="button">
      {content}
    </button>
  )
}

function ProductMedia({ product }) {
  if (product.imageUrl || product.media === 'photo') {
    return (
      <img
        alt={product.name ? `${product.name} product image` : ''}
        className={`product-card__image product-card__image--photo product-card__image--${product.tone}`}
        src={product.imageUrl || heroVisual}
        style={{ objectPosition: product.imagePosition }}
      />
    )
  }

  return (
    <div className={`product-card__scene product-card__scene--${product.tone} product-card__scene--${product.scene}`}>
      <span aria-hidden="true" className="product-card__scene-halo" />
      <span aria-hidden="true" className="product-card__scene-plinth" />

      <div className="product-card__scene-object">
        <AppIcon className="product-card__scene-icon" name={product.icon} />
      </div>

      {product.sceneNote ? <span className="product-card__scene-note">{product.sceneNote}</span> : null}
    </div>
  )
}

function ShowcaseImage({ alt = '', className, image, imagePosition = 'center center' }) {
  return <img alt={alt} className={className} src={image} style={{ objectPosition: imagePosition }} />
}

function getProductHref(product) {
  const fallbackSlug = product?.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return `#/products/${product?.slug ?? fallbackSlug ?? ''}`
}

function resolveCategoryVisual(categorySlug = '', categoryName = '') {
  const key = `${categorySlug} ${categoryName}`.toLowerCase()

  if (key.includes('groom')) {
    return {
      image: groomVisual,
      imagePosition: 'center center',
      icon: 'arch',
      href: '#bride-and-groom',
    }
  }

  if (key.includes('jewel')) {
    return {
      image: jewelleryVisual,
      imagePosition: 'center center',
      icon: 'gem',
      href: '#trending-collections',
    }
  }

  if (key.includes('beauty') || key.includes('cosmetic') || key.includes('makeup')) {
    return {
      image: heroVisual,
      imagePosition: '64% center',
      icon: 'drop',
      href: '#trending-collections',
    }
  }

  if (key.includes('access')) {
    return {
      image: jewelleryVisual,
      imagePosition: 'center center',
      icon: 'bag',
      href: '#trending-favourites',
    }
  }

  if (key.includes('foot')) {
    return {
      image: heroVisual,
      imagePosition: '78% center',
      icon: 'heels',
      href: '#trending-favourites',
    }
  }

  if (key.includes('decor') || key.includes('gift')) {
    return {
      image: heroVisual,
      imagePosition: '70% center',
      icon: 'flower',
      href: '#wedding-services',
    }
  }

  if (key.includes('photo')) {
    return {
      image: heroVisual,
      imagePosition: '72% center',
      icon: 'camera',
      href: '#wedding-services',
    }
  }

  return {
    image: heroVisual,
    imagePosition: '72% center',
    icon: 'sparkles',
    href: '#bride-and-groom',
  }
}

function buildHeroNavLinks(discovery) {
  if (!Array.isArray(discovery?.categories) || discovery.categories.length === 0) {
    return fallbackNavLinks
  }

  const categoryLinks = discovery.categories

  const reservedLabels = new Set(['bride', 'groom', 'wedding services'])
  const dynamicLinks = categoryLinks
    .filter((category) => !reservedLabels.has((category.name ?? '').toLowerCase()))
    .slice(0, 4)
    .map((category) => ({
      label: category.name,
      href: resolveCategoryVisual(category.slug, category.name).href,
    }))

  const resolvedLinks = [
    { label: 'Bride', href: '#bride-and-groom' },
    { label: 'Groom', href: '#bride-and-groom' },
    ...dynamicLinks,
    { label: 'Wedding Services', href: '#wedding-services' },
  ]

  return resolvedLinks.length > 0 ? resolvedLinks : fallbackNavLinks
}

function buildQuickCategoryItems(products, discovery) {
  const categoryLinks = Array.isArray(discovery?.categories) && discovery.categories.length > 0
    ? discovery.categories
    : fallbackCatalogDiscovery.categories
  const sourceProducts = Array.isArray(products) && products.length > 0 ? products : fallbackProducts

  return categoryLinks.slice(0, 7).map((category) => {
    const categoryProduct =
      sourceProducts.find((product) => product.category_slug === category.slug && Boolean(product.imageUrl)) ??
      sourceProducts.find((product) => product.category_slug === category.slug)
    const visual = resolveCategoryVisual(category.slug, category.name)

    return {
      title: category.name,
      slug: category.slug,
      href: visual.href,
      icon: categoryProduct?.icon || visual.icon,
      image: categoryProduct?.imageUrl || visual.image,
      imagePosition: categoryProduct?.imagePosition || visual.imagePosition,
    }
  })
}

function buildHeroSlides(products, collectionInfo) {
  const sourceProducts = Array.isArray(products) && products.length > 0 ? products : fallbackProducts
  const collectionName = collectionInfo?.name ?? fallbackCollectionInfo.name
  const collectionSubtitle = collectionInfo?.subtitle ?? fallbackCollectionInfo.subtitle

  const coupleProduct =
    sourceProducts.find((product) => product.audience === 'couple' && Boolean(product.imageUrl)) ??
    sourceProducts.find((product) => product.audience === 'couple') ??
    sourceProducts[0]
  const brideProduct =
    sourceProducts.find((product) => product.audience === 'bride' && Boolean(product.imageUrl)) ??
    sourceProducts.find((product) => product.audience === 'bride') ??
    sourceProducts[0]
  const groomProduct =
    sourceProducts.find((product) => product.audience === 'groom' && Boolean(product.imageUrl)) ??
    sourceProducts.find((product) => product.audience === 'groom') ??
    sourceProducts[1] ??
    sourceProducts[0]

  return [
    {
      ...fallbackHeroSlides[0],
      image: coupleProduct?.imageUrl || fallbackHeroSlides[0].image,
      imagePosition: coupleProduct?.imagePosition || fallbackHeroSlides[0].imagePosition,
      alt: coupleProduct?.name ? `${coupleProduct.name} hero banner` : fallbackHeroSlides[0].alt,
      eyebrow: `${collectionName} ${new Date().getFullYear()}`,
      descriptionLines: [collectionSubtitle, 'For every beautiful moment'],
      href: coupleProduct ? getProductHref(coupleProduct) : fallbackHeroSlides[0].href,
      badge: coupleProduct?.badge || 'Curated Couple Edit',
      detail: coupleProduct?.name || collectionName,
    },
    {
      ...fallbackHeroSlides[1],
      image: brideProduct?.imageUrl || heroVisual,
      imagePosition: brideProduct?.imagePosition || '72% center',
      alt: brideProduct?.name ? `${brideProduct.name} hero banner` : fallbackHeroSlides[1].alt,
      eyebrow: brideProduct?.event_name || 'Bridal Collection',
      descriptionLines: [brideProduct?.name || 'Timeless elegance', brideProduct?.details || 'Lehengas, jewellery, and beauty'],
      cta: brideProduct?.cta || fallbackHeroSlides[1].cta,
      href: brideProduct ? getProductHref(brideProduct) : fallbackHeroSlides[1].href,
      badge: brideProduct?.badge || 'Bride Edit',
      detail: brideProduct?.price || collectionSubtitle,
    },
    {
      ...fallbackHeroSlides[2],
      image: groomProduct?.imageUrl || groomVisual,
      imagePosition: groomProduct?.imagePosition || 'center center',
      alt: groomProduct?.name ? `${groomProduct.name} hero banner` : fallbackHeroSlides[2].alt,
      eyebrow: groomProduct?.event_name || 'Groom Collection',
      descriptionLines: [groomProduct?.name || 'Royal tailoring', groomProduct?.details || 'Classic looks for every ceremony'],
      cta: groomProduct?.cta || fallbackHeroSlides[2].cta,
      href: groomProduct ? getProductHref(groomProduct) : fallbackHeroSlides[2].href,
      badge: groomProduct?.badge || 'Groom Edit',
      detail: groomProduct?.price || collectionSubtitle,
    },
  ]
}

export default function Home() {
  const authSession = useAuthSession()
  const { itemCount } = useCartSummary()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [collectionInfo, setCollectionInfo] = useState(fallbackCollectionInfo)
  const [catalogDiscovery, setCatalogDiscovery] = useState(fallbackCatalogDiscovery)
  const [products, setProducts] = useState(fallbackProducts)
  const [productListState, setProductListState] = useState('loading')
  const [productListMessage, setProductListMessage] = useState('Loading live product list...')
  const [cartFeedback, setCartFeedback] = useState('')
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const cartFeedbackTimeoutRef = useRef(null)
  const accountName = getSessionFirstName(authSession)
  const heroSlides = buildHeroSlides(products, collectionInfo)
  const quickCategories = buildQuickCategoryItems(products, catalogDiscovery)
  const heroNavLinks = buildHeroNavLinks(catalogDiscovery)
  const totalSlides = heroSlides.length
  const shouldShowCarouselControls = totalSlides > 1

  const handleLogout = () => {
    clearStoredAuthSession()
  }

  const openAuthModal = () => {
    setIsAuthModalOpen(true)
  }

  const showCartFeedback = (message) => {
    setCartFeedback(message)

    window.clearTimeout(cartFeedbackTimeoutRef.current)
    cartFeedbackTimeoutRef.current = window.setTimeout(() => {
      setCartFeedback('')
    }, 2400)
  }

  useEffect(() => {
    return () => {
      window.clearTimeout(cartFeedbackTimeoutRef.current)
    }
  }, [])

  const handleAddToCart = async (product) => {
    if (!authSession) {
      openAuthModal()
      return
    }

    try {
      await addProductToCart({
        product_slug: product.slug,
        quantity: 1,
      })
      showCartFeedback(`${product.name} added to cart.`)
    } catch (error) {
      showCartFeedback(error.message)
    }
  }

  const cycleSlide = useEffectEvent(() => {
    startTransition(() => {
      setCurrentSlide((activeSlide) => (activeSlide + 1) % totalSlides)
    })
  })

  const goToSlide = (index) => {
    startTransition(() => {
      setCurrentSlide(index)
    })
  }

  const nextSlide = () => {
    startTransition(() => {
      setCurrentSlide((activeSlide) => (activeSlide + 1) % totalSlides)
    })
  }

  const previousSlide = () => {
    startTransition(() => {
      setCurrentSlide((activeSlide) => (activeSlide - 1 + totalSlides) % totalSlides)
    })
  }

  useEffect(() => {
    if (totalSlides <= 1) {
      return undefined
    }

    const rotation = window.setInterval(() => {
      cycleSlide()
    }, 5200)

    return () => window.clearInterval(rotation)
  }, [totalSlides])

  useEffect(() => {
    const controller = new AbortController()

    const loadHomepageCatalog = async () => {
      try {
        const [collectionResponse, productsResponse, discoveryResponse] = await Promise.all([
          fetch(`${apiBaseUrl}/api/collections/${collectionSlug}/`, {
            signal: controller.signal,
          }),
          fetch(`${apiBaseUrl}/api/collections/${collectionSlug}/products/`, {
            signal: controller.signal,
          }),
          fetch(`${apiBaseUrl}/api/collections/${collectionSlug}/filters/`, {
            signal: controller.signal,
          }),
        ])

        if (!collectionResponse.ok) {
          throw new Error(`Collection API responded with ${collectionResponse.status}`)
        }

        if (!productsResponse.ok) {
          throw new Error(`Product API responded with ${productsResponse.status}`)
        }

        const collectionPayload = await collectionResponse.json()
        const productsPayload = await productsResponse.json()
        const discoveryPayload = discoveryResponse.ok ? await discoveryResponse.json() : fallbackCatalogDiscovery
        const liveProducts = Array.isArray(productsPayload) ? productsPayload.map(normalizeProduct) : []

        startTransition(() => {
          setCollectionInfo(normalizeCollection(collectionPayload, liveProducts.length))
          setCatalogDiscovery(normalizeCatalogDiscovery(discoveryPayload))
          setProducts(liveProducts)

          if (liveProducts.length === 0) {
            setProductListState('empty')
            setProductListMessage('No products are saved in this collection yet.')
            return
          }

          setProductListState('live')
          setProductListMessage('')
        })
      } catch (error) {
        if (error.name === 'AbortError') {
          return
        }

        startTransition(() => {
          setCollectionInfo(fallbackCollectionInfo)
          setCatalogDiscovery(fallbackCatalogDiscovery)
          setProducts(fallbackProducts)
          setProductListState('fallback')
          setProductListMessage('Showing sample cards while the Django API is unavailable.')
        })
      }
    }

    loadHomepageCatalog()

    return () => controller.abort()
  }, [])

  return (
    <main className="desktop-page">
      <div className="desktop-shell">
        <section className="wedding-topbar">
          <div className="wedding-topbar__inner">
            <div className="wedding-topbar__lead">
              <AppIcon className="wedding-topbar__lead-icon" name="truck" />
              <span>{topbarMessage}</span>
            </div>

            <div className="wedding-topbar__links" aria-label="Utility links">
              <a className="wedding-topbar__link" href="#/orders">
                <AppIcon className="wedding-topbar__link-icon" name="receipt" />
                <span>Track Order</span>
              </a>
              <a className="wedding-topbar__link" href="#trending-favourites">
                <AppIcon className="wedding-topbar__link-icon" name="heart" />
                <span>Wishlist (0)</span>
              </a>
              {authSession ? (
                <button className="wedding-topbar__link wedding-topbar__link--button" onClick={handleLogout} type="button">
                  <AppIcon className="wedding-topbar__link-icon" name="user" />
                  <span>Hi, {accountName}</span>
                </button>
              ) : (
                <button className="wedding-topbar__link wedding-topbar__link--button" onClick={openAuthModal} type="button">
                  <AppIcon className="wedding-topbar__link-icon" name="user" />
                  <span>Login / Register</span>
                </button>
              )}
            </div>
          </div>
        </section>

        <header className="wedding-header">
          <div className="wedding-header__inner">
            <div className="wedding-brand">
              <div className="wedding-brand__mark">
                <AppIcon className="wedding-brand__icon" name="lotus" />
              </div>
              <div className="wedding-brand__copy">
                <p className="wedding-brand__name">WEDORA</p>
                <p className="wedding-brand__tagline">Celebrate your forever</p>
              </div>
            </div>

            <nav aria-label="Primary navigation" className="wedding-nav">
              {heroNavLinks.map((link, index) => (
                <a className={`wedding-nav__link ${index === 0 ? 'is-active' : ''}`} href={link.href} key={link.label}>
                  <span>{link.label}</span>
                </a>
              ))}
            </nav>

            <div className="wedding-header__tools">
              <ActionIconButton className="wedding-header__icon-button" icon="search" label="Search" />
              <ActionIconButton className="wedding-header__icon-button" icon="heart" label="Wishlist" />
              <ActionIconButton
                className="wedding-header__icon-button"
                count={itemCount > 0 ? String(itemCount) : undefined}
                href="#/cart"
                icon="bag"
                label="Bag"
              />
            </div>
          </div>
        </header>

        {isAuthModalOpen ? <AuthModal onClose={() => setIsAuthModalOpen(false)} /> : null}

        <section className="wedding-hero-section">
          <article className="wedding-hero">
            <div className="wedding-hero__viewport">
              <div
                className="wedding-hero__track"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {heroSlides.map((slide, index) => {
                  const TitleTag = index === 0 ? 'h1' : 'h2'

                  return (
                    <section className={`wedding-hero__slide wedding-hero__slide--${slide.key}`} key={slide.alt}>
                      <img
                        alt={slide.alt}
                        className="wedding-hero__image"
                        src={slide.image}
                        style={{ objectPosition: slide.imagePosition }}
                      />

                      <div className="wedding-hero__wash" />

                      <div className="wedding-hero__content-shell">
                        <div className="wedding-hero__copy">
                          <p className="wedding-hero__eyebrow">{slide.eyebrow}</p>

                          <TitleTag className="wedding-hero__title">
                            {slide.titleLines.map((line) => (
                              <span key={line}>{line}</span>
                            ))}
                          </TitleTag>

                          <div className="wedding-hero__ornament" />

                          <p className="wedding-hero__description">
                            {slide.descriptionLines.map((line) => (
                              <span key={line}>{line}</span>
                            ))}
                          </p>

                          <div className="wedding-hero__actions">
                            <a className="wedding-hero__cta" href={slide.href}>
                              {slide.cta}
                            </a>
                          </div>
                        </div>

                        <div className="wedding-hero__floating-card">
                          <span className="wedding-hero__floating-label">{slide.badge}</span>
                          <strong>{slide.detail}</strong>
                        </div>
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>

            {shouldShowCarouselControls ? (
              <>
                <button
                  aria-label="Previous slide"
                  className="wedding-hero__arrow wedding-hero__arrow--prev"
                  onClick={previousSlide}
                  type="button"
                >
                  <AppIcon className="wedding-hero__arrow-icon" name="chevronLeft" />
                </button>

                <button
                  aria-label="Next slide"
                  className="wedding-hero__arrow wedding-hero__arrow--next"
                  onClick={nextSlide}
                  type="button"
                >
                  <AppIcon className="wedding-hero__arrow-icon" name="chevronRight" />
                </button>

                <div className="wedding-hero__dots" role="tablist" aria-label="Promotional slides">
                  {heroSlides.map((slide, index) => (
                    <button
                      aria-label={`Show slide ${index + 1}`}
                      aria-pressed={index === currentSlide}
                      className={`wedding-hero__dot ${index === currentSlide ? 'is-active' : ''}`}
                      key={slide.alt}
                      onClick={() => goToSlide(index)}
                      type="button"
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="wedding-hero__dots wedding-hero__dots--static" aria-hidden="true">
                <span className="wedding-hero__dot is-active" />
              </div>
            )}
          </article>
        </section>

        <section className="store-section quick-categories-section" id="quick-categories">
          <div className="store-section__heading store-section__heading--compact">
            <span className="store-section__line" />
            <h2>Shop By Category</h2>
            <span className="store-section__line" />
          </div>

          <div className="quick-category-list quick-category-list--showcase">
            {quickCategories.map((category) => (
              <a className="quick-category-chip quick-category-chip--showcase" href={category.href} key={category.slug ?? category.title}>
                <span className="quick-category-chip__visual">
                  <img
                    alt={category.title}
                    className="quick-category-chip__image"
                    src={category.image}
                    style={{ objectPosition: category.imagePosition }}
                  />
                </span>
                <span className="quick-category-chip__label">{category.title}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="store-section couple-edit-section" id="bride-and-groom">
          <div className="section-intro">
            <span className="section-intro__eyebrow">Bride & Groom</span>
            <h2>Two distinct stories, one seamless celebration</h2>
            <p>
              Instead of many equal boxes, the homepage now gives bride and groom their own spacious, image-led
              moments with a stronger sense of occasion.
            </p>
          </div>

          <div className="couple-edit-grid">
            {coupleCollections.map((collection) => (
              <article className={`couple-card couple-card--${collection.tone}`} key={collection.title}>
                <ShowcaseImage
                  alt={collection.title}
                  className="couple-card__image"
                  image={collection.image}
                  imagePosition={collection.imagePosition}
                />
                <div className="couple-card__veil" />

                <div className="couple-card__content">
                  <p className="couple-card__eyebrow">{collection.eyebrow}</p>
                  <h3>{collection.title}</h3>
                  <p>{collection.description}</p>

                  <div className="couple-card__highlights">
                    {collection.highlights.map((highlight) => (
                      <span className="couple-card__highlight" key={highlight}>
                        {highlight}
                      </span>
                    ))}
                  </div>

                  <a className="couple-card__cta" href="#trending-collections">
                    {collection.cta}
                    <AppIcon className="couple-card__cta-icon" name="chevronRight" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="product-layout luxury-collections-section" id="trending-collections">
          <div className="catalog-panel catalog-panel--collection">
            <div className="section-intro">
              <span className="section-intro__eyebrow">Trending Collections</span>
              <h2>Wide, image-led edits with space to feel premium</h2>
              <p>
                Large banners lead the eye first, then a curated shelf of products helps couples continue the story
                without feeling overwhelmed.
              </p>
            </div>

            <div className="luxury-banner-stack">
              {featuredCollections.map((collection) => (
                <article className={`luxury-banner luxury-banner--${collection.tone}`} key={collection.title}>
                  <div className="luxury-banner__media">
                    <ShowcaseImage
                      alt={collection.title}
                      className="luxury-banner__image"
                      image={collection.image}
                      imagePosition={collection.imagePosition}
                    />
                  </div>

                  <div className="luxury-banner__overlay" />

                  <div className="luxury-banner__copy">
                    <span className="luxury-banner__accent">{collection.accent}</span>
                    <h3>{collection.title}</h3>
                    <p>{collection.subtitle}</p>
                    <a className="luxury-banner__link" href="#trending-favourites">
                      {collection.cta}
                      <AppIcon className="luxury-banner__link-icon" name="chevronRight" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="collection-header">
              <div className="collection-header__copy">
                <span className="collection-header__eyebrow">{collectionInfo.name}</span>
                <h2 id="trending-favourites">Most-loved pieces right now</h2>
                <p>
                  {collectionInfo.subtitle}.{' '}
                  {collectionInfo.productCount > 0
                    ? `${collectionInfo.productCount} curated picks are ready for shopping.`
                    : 'Curated picks will appear here once the collection is live.'}
                </p>
                {cartFeedback ? <p className="collection-header__status collection-header__status--ready">{cartFeedback}</p> : null}
                {productListMessage ? (
                  <p className={`collection-header__status collection-header__status--${productListState}`}>
                    {productListMessage}
                  </p>
                ) : null}
              </div>

              <a className="collection-header__link" href="#custom-design">
                Customize your look
                <AppIcon className="collection-header__link-icon" name="chevronRight" />
              </a>
            </div>

            <div className={`product-grid ${products.length === 0 ? 'product-grid--empty' : ''}`.trim()}>
              {products.length === 0 ? (
                <article className="product-grid__empty">
                  <h3>No products listed yet</h3>
                  <p>Add products in Django admin or seed more catalog items into Neon.</p>
                </article>
              ) : (
                products.map((product) => (
                  <article className={`product-card product-card--${product.tone}`} key={product.slug ?? product.name}>
                    <div className={`product-card__media product-card__media--${product.tone}`}>
                      <span className={`product-card__badge product-card__badge--${product.badgeTone}`}>
                        {product.badgeIcon ? (
                          <AppIcon className="product-card__badge-icon" name={product.badgeIcon} />
                        ) : null}
                        {product.badge}
                      </span>

                      <button aria-label={`Save ${product.name}`} className="product-card__save" type="button">
                        <AppIcon className="product-card__save-icon" name="heart" />
                      </button>

                      <a
                        aria-label={`View details for ${product.name}`}
                        className="product-card__media-link"
                        href={`#/products/${product.slug ?? product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`}
                      >
                        <ProductMedia product={product} />
                      </a>
                    </div>

                    <div className="product-card__body">
                      <div className="product-card__copy">
                        <h3>
                          <a
                            className="product-card__title-link"
                            href={`#/products/${product.slug ?? product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`}
                          >
                            {product.name}
                          </a>
                        </h3>
                        <p className="product-card__details">{product.details}</p>
                      </div>

                      <div className="product-card__meta">
                        <span className="product-card__meta-item">
                          <AppIcon className="product-card__meta-icon" name="star" />
                          {product.rating} ({product.reviews})
                        </span>
                        <span aria-hidden="true" className="product-card__meta-divider" />
                        <span className="product-card__meta-item">{product.sold}</span>
                      </div>

                      <div className="product-card__pricing">
                        <p className="product-card__price">{product.price}</p>
                        <p className="product-card__compare">{product.originalPrice}</p>
                        <p className="product-card__discount">{product.discount}</p>
                      </div>

                      {product.action === 'single' ? (
                        <a
                          className="product-card__cta product-card__cta--secondary"
                          href={`#/products/${product.slug ?? product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`}
                        >
                          <AppIcon className="product-card__cta-icon" name={product.ctaIcon} />
                          {product.cta}
                        </a>
                      ) : (
                        <div className="product-card__actions">
                          <button
                            aria-label={`Quick add ${product.name}`}
                            className="product-card__icon-action"
                            onClick={() => handleAddToCart(product)}
                            type="button"
                          >
                            <AppIcon className="product-card__action-icon" name="cart" />
                          </button>

                          <button className="product-card__cta" onClick={() => handleAddToCart(product)} type="button">
                            {product.cta}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="store-section wedding-services-section" id="wedding-services">
          <div className="section-intro">
            <span className="section-intro__eyebrow">Wedding Services</span>
            <h2>Trusted specialists for the moments around the outfit</h2>
            <p>
              Styling, visuals, and celebration services sit alongside the fashion journey so the homepage feels more
              complete and emotionally useful.
            </p>
          </div>

          <div className="wedding-services-grid">
            {weddingServices.map((item) => (
              <article className={`wedding-service-card wedding-service-card--${item.tone}`} key={item.title}>
                <div className="wedding-service-card__icon-wrap">
                  <AppIcon className="wedding-service-card__icon" name={item.icon} />
                </div>

                <div className="wedding-service-card__copy">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="store-section" id="custom-design">
          <article className="custom-design-banner">
            <div className="custom-design-banner__copy">
              <span className="section-intro__eyebrow">Custom Design</span>
              <h2>Want something that feels unmistakably yours?</h2>
              <p>
                Share your bridal palette, ceremony mood, or couple styling brief and we will turn it into a calmer,
                more personal shopping edit.
              </p>

              <div className="custom-design-banner__actions">
                <button className="custom-design-banner__primary" onClick={openAuthModal} type="button">
                  Start your design brief
                </button>
                <a className="custom-design-banner__secondary" href="#testimonials">
                  Read couple notes
                </a>
              </div>
            </div>

            <div className="custom-design-banner__detail-list">
              <div className="custom-design-banner__detail">
                <span>01</span>
                <p>Color palette curation for bride, groom, and family styling.</p>
              </div>
              <div className="custom-design-banner__detail">
                <span>02</span>
                <p>Handpicked jewellery, outfit, and finishing details for each ceremony.</p>
              </div>
              <div className="custom-design-banner__detail">
                <span>03</span>
                <p>Vendor and service suggestions that match the visual mood of the event.</p>
              </div>
            </div>
          </article>
        </section>

        <section className="store-section testimonials-section" id="testimonials">
          <div className="section-intro section-intro--center">
            <span className="section-intro__eyebrow">Testimonials</span>
            <h2>Couples remember how the experience felt</h2>
            <p>
              The visual tone matters as much as the catalog. These notes reinforce the more emotional, premium
              direction of the homepage.
            </p>
          </div>

          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <article className="testimonial-card" key={item.name}>
                <div className="testimonial-card__stars" aria-hidden="true">
                  <AppIcon className="testimonial-card__star" name="star" />
                  <AppIcon className="testimonial-card__star" name="star" />
                  <AppIcon className="testimonial-card__star" name="star" />
                </div>
                <p className="testimonial-card__quote">"{item.quote}"</p>
                <div className="testimonial-card__author">
                  <strong>{item.name}</strong>
                  <span>{item.detail}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="site-footer">
          <div className="site-footer__inner">
            <div className="site-footer__hero">
            <div className="site-footer__brand-block">
              <div className="site-footer__brand-mark">
                <AppIcon className="site-footer__brand-icon" name="lotus" />
              </div>

              <div>
                <p className="site-footer__brand">WEDORA</p>
                <p className="site-footer__tagline">Everything for your big day, all in one curated place.</p>
              </div>
            </div>

            <div className="site-footer__hero-actions">
              <a className="site-footer__cta" href="#trending-collections">
                Explore Collections
              </a>
              <a className="site-footer__admin-link" href="#custom-design">
                Start Custom Design
              </a>
            </div>
          </div>

          <div className="site-footer__grid">
            <div className="site-footer__column site-footer__column--about">
              <p className="site-footer__heading">Why couples choose us</p>
              <p className="site-footer__copy">
                WEDORA brings bride, groom, jewellery, services, and custom design into one warmer, more
                intentional wedding journey.
              </p>

              <div className="site-footer__trust-list">
                <span>
                  <AppIcon className="site-footer__trust-icon" name="shield" />
                  Verified products
                </span>
                <span>
                  <AppIcon className="site-footer__trust-icon" name="truck" />
                  Wedding-ready delivery
                </span>
                <span>
                  <AppIcon className="site-footer__trust-icon" name="refresh" />
                  Easy returns
                </span>
              </div>
            </div>

            <div className="site-footer__column">
              <p className="site-footer__heading">Shop</p>
              <div className="site-footer__links">
                {footerShopLinks.map((link) => (
                  <a className="site-footer__link" href={link.href} key={link.label}>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="site-footer__column">
              <p className="site-footer__heading">Plan & Customize</p>
              <div className="site-footer__links">
                {footerPlanningLinks.map((link) => (
                  <a className="site-footer__link" href={link.href} key={link.label}>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="site-footer__column">
              <p className="site-footer__heading">Support</p>
              <div className="site-footer__links">
                {footerSupportLinks.map((link) => (
                  <a className="site-footer__link" href={link.href} key={link.label}>
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="site-footer__contact">
                <span>
                  <AppIcon className="site-footer__contact-icon" name="phone" />
                  +91 98765 43210
                </span>
                <span>
                  <AppIcon className="site-footer__contact-icon" name="headset" />
                  24x7 customer support
                </span>
                <span>
                  <AppIcon className="site-footer__contact-icon" name="pin" />
                  Shipping across India
                </span>
              </div>
            </div>
          </div>

          <div className="site-footer__bottom">
            <p>Copyright 2026 WEDORA. Crafted for weddings, rituals, and celebration shopping.</p>
            <div className="site-footer__bottom-links">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Returns</a>
            </div>
          </div>
          </div>
        </footer>
      </div>
    </main>
  )
}
