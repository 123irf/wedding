import { useEffect, useMemo, useRef, useState } from 'react'

import heroVisual from '../assets/slide1-q82.jpg'
import AuthModal from '../components/AuthModal'
import useCartSummary from '../hooks/useCartSummary'
import useAuthSession from '../hooks/useAuthSession'
import { clearStoredAuthSession, getSessionFirstName } from '../lib/auth'
import { addProductToCart } from '../lib/cart'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')
const collectionSlug = 'wedding-collection'

const fallbackProducts = [
  {
    slug: 'embroidered-bridal-lehenga',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'bride',
    audienceLabel: 'Bride',
    category_slug: 'bridal-wear',
    category_name: 'Bridal Wear',
    event_slug: 'wedding',
    event_name: 'Wedding Day',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: true,
    name: 'Embroidered Bridal Lehenga',
    details: 'Silk Blend | Maroon',
    price: 'Rs 24,999',
    priceAmount: '24999.00',
    originalPrice: 'Rs 39,999',
    originalPriceAmount: '39999.00',
    discount: '38% OFF',
    rating: '4.8',
    reviews: 120,
    sold: '2K+ sold',
    badge: 'Bestseller',
    badgeTone: 'warm',
    badgeIcon: 'sparkles',
    media: 'photo',
    tone: 'maroon',
    imageUrl: '',
    imagePosition: '84% center',
    scene: '',
    sceneNote: '',
    icon: '',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 1,
    isActive: true,
  },
  {
    slug: 'embroidered-sherwani',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'groom',
    audienceLabel: 'Groom',
    category_slug: 'groom-wear',
    category_name: 'Groom Wear',
    event_slug: 'wedding',
    event_name: 'Wedding Day',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: true,
    name: 'Embroidered Sherwani',
    details: 'Jacquard | Ivory',
    price: 'Rs 16,999',
    priceAmount: '16999.00',
    originalPrice: 'Rs 24,999',
    originalPriceAmount: '24999.00',
    discount: '32% OFF',
    rating: '4.7',
    reviews: 89,
    sold: '1K+ sold',
    badge: 'New Arrival',
    badgeTone: 'sage',
    badgeIcon: 'sparkles',
    media: 'scene',
    tone: 'ivory',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'sherwani',
    sceneNote: 'Royal Ivory',
    icon: 'arch',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: 'kundan-necklace-set',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'bride',
    audienceLabel: 'Bride',
    category_slug: 'jewellery',
    category_name: 'Jewellery',
    event_slug: 'wedding',
    event_name: 'Wedding Day',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: false,
    name: 'Kundan Necklace Set',
    details: 'Brass | Gold Plated',
    price: 'Rs 7,499',
    priceAmount: '7499.00',
    originalPrice: 'Rs 12,499',
    originalPriceAmount: '12499.00',
    discount: '40% OFF',
    rating: '4.9',
    reviews: 200,
    sold: '3K+ sold',
    badge: 'Popular',
    badgeTone: 'warm',
    badgeIcon: 'star',
    media: 'scene',
    tone: 'emerald',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'necklace',
    sceneNote: 'Emerald Drop Finish',
    icon: 'gem',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 3,
    isActive: true,
  },
  {
    slug: 'embellished-heels',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'bride',
    audienceLabel: 'Bride',
    category_slug: 'footwear',
    category_name: 'Footwear',
    event_slug: 'reception',
    event_name: 'Reception',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: false,
    name: 'Embellished Heels',
    details: 'PU Leather | Gold',
    price: 'Rs 2,999',
    priceAmount: '2999.00',
    originalPrice: 'Rs 4,999',
    originalPriceAmount: '4999.00',
    discount: '40% OFF',
    rating: '4.6',
    reviews: 76,
    sold: '800+ sold',
    badge: 'Trending',
    badgeTone: 'lilac',
    badgeIcon: 'star',
    media: 'scene',
    tone: 'champagne',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'heels',
    sceneNote: 'Reception Ready',
    icon: 'heels',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 4,
    isActive: true,
  },
  {
    slug: 'designer-saree',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'bride',
    audienceLabel: 'Bride',
    category_slug: 'bridal-wear',
    category_name: 'Bridal Wear',
    event_slug: 'reception',
    event_name: 'Reception',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: false,
    name: 'Designer Saree',
    details: 'Georgette | Blush Pink',
    price: 'Rs 8,999',
    priceAmount: '8999.00',
    originalPrice: 'Rs 14,999',
    originalPriceAmount: '14999.00',
    discount: '40% OFF',
    rating: '4.7',
    reviews: 95,
    sold: '1K+ sold',
    badge: 'Bestseller',
    badgeTone: 'warm',
    badgeIcon: 'sparkles',
    media: 'photo',
    tone: 'blush',
    imageUrl: '',
    imagePosition: '86% center',
    scene: '',
    sceneNote: '',
    icon: '',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: 'mens-mojari',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'groom',
    audienceLabel: 'Groom',
    category_slug: 'footwear',
    category_name: 'Footwear',
    event_slug: 'sangeet',
    event_name: 'Sangeet',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: false,
    name: "Men's Mojari",
    details: 'Leather | Beige',
    price: 'Rs 1,999',
    priceAmount: '1999.00',
    originalPrice: 'Rs 3,499',
    originalPriceAmount: '3499.00',
    discount: '43% OFF',
    rating: '4.6',
    reviews: 42,
    sold: '600+ sold',
    badge: 'New Arrival',
    badgeTone: 'sage',
    badgeIcon: 'sparkles',
    media: 'scene',
    tone: 'sand',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'mojari',
    sceneNote: 'Hand-finished Pair',
    icon: 'loafer',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 6,
    isActive: true,
  },
  {
    slug: 'luxury-oud-perfume',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'groom',
    audienceLabel: 'Groom',
    category_slug: 'grooming',
    category_name: 'Grooming',
    event_slug: 'engagement',
    event_name: 'Engagement',
    listing_type: 'product',
    listingTypeLabel: 'Product',
    is_customizable: false,
    name: 'Luxury Oud Perfume',
    details: '100 ml | Eau De Parfum',
    price: 'Rs 3,499',
    priceAmount: '3499.00',
    originalPrice: 'Rs 5,999',
    originalPriceAmount: '5999.00',
    discount: '42% OFF',
    rating: '4.8',
    reviews: 150,
    sold: '2K+ sold',
    badge: 'Popular',
    badgeTone: 'warm',
    badgeIcon: 'star',
    media: 'scene',
    tone: 'amber',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'perfume',
    sceneNote: 'Amber Floral Notes',
    icon: 'bottle',
    action: 'cart',
    cta: 'Add to Cart',
    ctaIcon: '',
    sortOrder: 7,
    isActive: true,
  },
  {
    slug: 'floral-mandap-decor',
    collection_slug: 'wedding-collection',
    collection_name: 'Wedding Collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'couple',
    audienceLabel: 'Couple',
    category_slug: 'decor-services',
    category_name: 'Decor Services',
    event_slug: 'wedding',
    event_name: 'Wedding Day',
    listing_type: 'service',
    listingTypeLabel: 'Service',
    is_customizable: true,
    name: 'Floral Mandap Decor',
    details: 'Premium Decor | Customizable',
    price: 'Rs 24,999',
    priceAmount: '24999.00',
    originalPrice: 'Rs 35,999',
    originalPriceAmount: '35999.00',
    discount: '31% OFF',
    rating: '4.9',
    reviews: 30,
    sold: '400+ sold',
    badge: 'Trending',
    badgeTone: 'lilac',
    badgeIcon: 'star',
    media: 'scene',
    tone: 'garden',
    imageUrl: '',
    imagePosition: '50% center',
    scene: 'decor',
    sceneNote: 'Custom Floral Build',
    icon: 'arch',
    action: 'single',
    cta: 'Enquire Now',
    ctaIcon: 'phone',
    sortOrder: 8,
    isActive: true,
  },
]

function normalizeProduct(product) {
  return {
    ...product,
    audienceLabel: product.audienceLabel ?? product.audience_label ?? '',
    badgeIcon: product.badgeIcon ?? product.badge_icon ?? '',
    badgeTone: product.badgeTone ?? product.badge_tone ?? 'warm',
    category_name: product.category_name ?? '',
    category_slug: product.category_slug ?? '',
    action: product.action ?? product.action_type ?? 'cart',
    cta: product.cta ?? product.cta_label ?? 'Add to Cart',
    ctaIcon: product.ctaIcon ?? product.cta_icon ?? '',
    imagePosition: product.imagePosition ?? product.image_position ?? '50% center',
    imageUrl: product.imageUrl ?? product.image_url ?? '',
    isActive: product.isActive ?? product.is_active ?? true,
    listingTypeLabel: product.listingTypeLabel ?? product.listing_type_label ?? '',
    media: product.media ?? product.media_type ?? 'photo',
    originalPrice: product.originalPrice ?? product.original_price ?? 'Rs 0',
    originalPriceAmount: product.originalPriceAmount ?? product.original_price_amount ?? '0',
    price: product.price ?? 'Rs 0',
    priceAmount: product.priceAmount ?? product.price_amount ?? '0',
    reviews: product.reviews ?? product.reviews_count ?? 0,
    sceneNote: product.sceneNote ?? product.scene_note ?? '',
    sortOrder: product.sortOrder ?? product.sort_order ?? 0,
  }
}

function createColorChoices(product) {
  const usesImagePreview = product.imageUrl || product.media === 'photo'

  switch (product.tone) {
    case 'maroon':
      return [
        { name: 'Maroon', tone: 'maroon', usesImagePreview },
        { name: 'Blush Pink', tone: 'blush', usesImagePreview },
        { name: 'Mint Sage', tone: 'sage', usesImagePreview },
      ]
    case 'ivory':
      return [
        { name: 'Ivory', tone: 'ivory', usesImagePreview },
        { name: 'Champagne', tone: 'champagne', usesImagePreview },
        { name: 'Beige Gold', tone: 'sand', usesImagePreview },
      ]
    case 'emerald':
      return [
        { name: 'Emerald', tone: 'emerald', usesImagePreview },
        { name: 'Champagne', tone: 'champagne', usesImagePreview },
        { name: 'Maroon', tone: 'maroon', usesImagePreview },
      ]
    default:
      return [
        { name: 'Main Tone', tone: product.tone || 'maroon', usesImagePreview },
        { name: 'Soft Gold', tone: 'champagne', usesImagePreview },
        { name: 'Blush', tone: 'blush', usesImagePreview },
      ]
  }
}

function getStory(product) {
  const defaultStory = {
    topbarItems: [
      { icon: 'truck', label: 'Free Shipping across India' },
      { icon: 'refresh', label: 'Easy 7 Days Returns' },
      { icon: 'wallet', label: 'COD Available' },
    ],
    utilityLinks: ['Track Order', 'Become a Seller', 'Help & Support'],
    navLinks: [
      { label: 'Bride', dropdown: true },
      { label: 'Groom', dropdown: true },
      { label: 'Couple Looks' },
      { label: 'Jewellery' },
      { label: 'Beauty' },
      { label: 'Decor & Gifts' },
      { label: 'Events' },
      { label: 'Offers' },
    ],
    searchPlaceholder: 'Search for outfits, jewellery, decor & more...',
    categoryLabel: 'All Categories',
    actionCounts: { wishlist: 12, cart: 2 },
    breadcrumb: [product.audienceLabel || 'Shop', product.category_name || 'Collection', product.name],
    sizes: product.listing_type === 'service' ? ['Consultation', 'Premium', 'Signature'] : ['XS', 'S', 'M', 'L', 'XL'],
    defaultSize: product.listing_type === 'service' ? 'Premium' : 'M',
    galleryCta: product.listing_type === 'service' ? 'View concept board' : 'View in 3D',
    sizeGuideLabel: 'Size Guide',
    promo: product.is_customizable
      ? 'Save extra Rs1500 on prepaid custom orders'
      : 'Save extra Rs750 on prepaid orders',
    availability: product.listing_type === 'service' ? 'Consultation slots are available' : 'M is available',
    deliveryDate: '24 May',
    deliveryCta: 'View Delivery Details',
    serviceRows: [
      { icon: 'truck', label: 'Delivery by 24 May', action: 'View Delivery Details' },
      { icon: 'wallet', label: 'COD available on this product' },
      { icon: 'refresh', label: 'Easy 7 days return & exchange' },
    ],
    detailBullets: [
      `Handpicked ${product.category_name?.toLowerCase() || 'wedding'} piece designed for ${product.event_name?.toLowerCase() || 'celebrations'}.`,
      product.is_customizable
        ? 'Customization support is available for color, fit, and finishing details.'
        : 'Ready-to-order option with refined finishing and wedding-ready presentation.',
      'Crafted to balance statement styling with comfortable wear through long celebrations.',
      'Ideal for gifting, wedding shoots, ceremonies, and special occasion styling.',
    ],
    fabricCare: [
      'Dry clean only for the first wash.',
      'Store in a breathable garment bag away from direct sunlight.',
      'Steam lightly on low heat before the event for a fresh finish.',
    ],
    shipping: [
      'Dispatch window: 2 to 4 business days for standard items.',
      'Customizable listings may take 7 to 14 days depending on the design brief.',
      'Delivery updates are shared by SMS and email once packed.',
    ],
    returns: [
      'Easy 7-day return on eligible ready-to-ship products.',
      'Customized orders are exchange-only after design approval.',
      'Support team can help with sizing or vendor coordination post-purchase.',
    ],
    assuranceItems: [
      { icon: 'shield', title: '100% Original Products', detail: 'Curated vendor inventory' },
      { icon: 'lock', title: 'Secure Payments', detail: 'Protected checkout flow' },
      { icon: 'refresh', title: 'Easy Returns & Exchange', detail: 'Support throughout the order' },
      { icon: 'truck', title: 'Free Delivery Across India', detail: 'Tracked shipping support' },
    ],
    highlightItems: [
      { icon: 'sparkles', title: 'Handcrafted', detail: 'By skilled artisans' },
      { icon: 'shield', title: 'Premium Quality', detail: 'Finest materials' },
      { icon: 'lock', title: 'Made in India', detail: 'Proudly Indian' },
    ],
    supportItems: [
      { icon: 'users', title: 'Trusted by 1M+ Customers', detail: 'Since 2018' },
      { icon: 'refresh', title: '7 Days Easy Returns', detail: 'No questions asked' },
      { icon: 'lock', title: 'Secure Payments', detail: '100% protected' },
      { icon: 'headset', title: '24x7 Customer Support', detail: "We're here to help" },
    ],
  }

  if (product.slug === 'embroidered-bridal-lehenga') {
    return {
      ...defaultStory,
      breadcrumb: ['Bride', 'Bridal Outfits', 'Lehengas', product.name],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      defaultSize: 'M',
      galleryCta: 'View in 3D',
      promo: 'Save extra Rs1500 on prepaid orders',
      availability: 'M is available',
      serviceRows: [
        { icon: 'truck', label: 'Delivery by 24 May', action: 'View Delivery Details' },
        { icon: 'wallet', label: 'COD available on this product' },
        { icon: 'refresh', label: 'Easy 7 days return & exchange' },
      ],
      detailBullets: [
        'Exquisite hand embroidery with zari, sequin and thread work.',
        'Silk blend fabric with soft inner lining.',
        'Semi-stitched lehenga with unstitched blouse.',
        'Matching embroidered dupatta with border.',
        'Perfect for weddings, receptions and grand celebrations.',
      ],
      fabricCare: [
        'Professional dry clean only.',
        'Handle embellishment areas with extra care while steaming or folding.',
        'Store flat or hang with padded support to preserve the flare.',
      ],
      shipping: [
        'Dispatches within 2 to 3 business days.',
        'Priority bridal packaging included for ceremonial wear.',
        'Express delivery available in major cities at checkout.',
      ],
      returns: [
        '7-day return on unworn ready-size pieces.',
        'Size exchanges supported subject to availability.',
        'Customized measurements are exchange-only after confirmation.',
      ],
      assuranceItems: [
        { icon: 'shield', title: '100% Original Products', detail: '' },
        { icon: 'lock', title: 'Secure Payments', detail: '' },
        { icon: 'refresh', title: 'Easy Returns Exchange', detail: '' },
        { icon: 'truck', title: 'Free Delivery Across India', detail: '' },
      ],
      highlightItems: [
        { icon: 'sparkles', title: 'Handcrafted', detail: 'By Skilled Artisans' },
        { icon: 'shield', title: 'Premium Quality', detail: 'Finest Materials' },
        { icon: 'lock', title: 'Made in India', detail: 'Proudly Indian' },
      ],
    }
  }

  return defaultStory
}

function buildGallery(product) {
  const baseImage = product.imageUrl || heroVisual

  if (product.imageUrl || product.media === 'photo') {
    return [
      { id: 'front', kind: 'image', src: baseImage, position: product.imagePosition, label: 'Front View' },
      { id: 'detail', kind: 'image', src: baseImage, position: '54% center', label: 'Detail View' },
      { id: 'look', kind: 'image', src: baseImage, position: '50% center', label: 'Full Look' },
      { id: 'close', kind: 'image', src: baseImage, position: '58% center', label: 'Close Texture' },
      { id: 'more', kind: 'image', src: baseImage, position: '84% center', label: 'More Looks', overlayText: '+3' },
    ]
  }

  return [
    { id: 'scene-1', kind: 'scene', label: 'Main View' },
    { id: 'scene-2', kind: 'scene', label: 'Alternate' },
    { id: 'scene-3', kind: 'scene', label: 'Detail' },
    { id: 'scene-4', kind: 'scene', label: 'Styling' },
    { id: 'scene-5', kind: 'scene', label: 'More Looks', overlayText: '+2' },
  ]
}

function getFallbackBundle(slug) {
  const fallbackProduct = normalizeProduct(
    fallbackProducts.find((item) => item.slug === slug) ?? fallbackProducts[0],
  )

  return {
    product: fallbackProduct,
    relatedProducts: fallbackProducts
      .filter((item) => item.slug !== fallbackProduct.slug)
      .slice(0, 5)
      .map(normalizeProduct),
    story: getStory(fallbackProduct),
  }
}

function DetailIcon({ name, className }) {
  let icon

  switch (name) {
    case 'chevronRight':
      icon = <path d="m9 6 6 6-6 6" />
      break
    case 'chevronLeft':
      icon = <path d="m15 6-6 6 6 6" />
      break
    case 'chevronUp':
      icon = <path d="m6 15 6-6 6 6" />
      break
    case 'chevronDown':
      icon = <path d="m6 9 6 6 6-6" />
      break
    case 'heart':
      icon = (
        <path d="M12 20s-6.2-4.2-8.4-8C1.7 8.8 3.2 5 6.9 5c2.1 0 3.3 1.2 4.1 2.5C11.8 6.2 13 5 15.1 5 18.8 5 20.3 8.8 20.4 12c-2.2 3.8-8.4 8-8.4 8Z" />
      )
      break
    case 'star':
      icon = <path d="m12 3.6 2.5 5.1 5.6.8-4 3.9 1 5.5-5.1-2.7-5.1 2.7 1-5.5-4-3.9 5.6-.8L12 3.6Z" />
      break
    case 'share':
      icon = (
        <>
          <circle cx="18" cy="5.5" r="2.2" />
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="18" cy="18.5" r="2.2" />
          <path d="M8 11 16 6.6M8 13l8 4.4" />
        </>
      )
      break
    case 'search':
      icon = (
        <>
          <circle cx="11" cy="11" r="5.8" />
          <path d="m16 16 4.5 4.5" />
        </>
      )
      break
    case 'menu':
      icon = (
        <>
          <path d="M4 7.5h16" />
          <path d="M4 12h16" />
          <path d="M4 16.5h16" />
        </>
      )
      break
    case 'user':
      icon = (
        <>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.8 18.4a6.7 6.7 0 0 1 12.4 0" />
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
    case 'bolt':
      icon = <path d="M13.5 3.8 6.9 13h4.2l-1 7.2 6.8-9.2h-4.1l.7-7.2Z" />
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
    case 'shield':
      icon = <path d="M12 3.8 18 6v5.3c0 4.1-2.4 7-6 8.9-3.6-1.9-6-4.8-6-8.9V6l6-2.2Z" />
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
    case 'check':
      icon = <path d="m5 12 4.2 4.2L19 6.8" />
      break
    case 'sparkles':
      icon = (
        <>
          <path d="M12 3.5 13.7 8 18.5 9.7 13.7 11.4 12 16l-1.7-4.6L5.5 9.7 10.3 8 12 3.5Z" />
          <path d="M18.5 4.5 19.2 6l1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7.7-1.5Z" />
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
    case 'arch':
      icon = (
        <>
          <path d="M4 20h16" />
          <path d="M6.5 20V11.2L12 6l5.5 5.2V20" />
          <path d="M9 20v-5h6v5" />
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
    case 'bottle':
      icon = (
        <>
          <path d="M10 4.5h4" />
          <path d="M10.8 4.5v2.2l-1.8 1.9V19h6V8.6L13.2 6.7V4.5" />
          <path d="M9 12h6" />
        </>
      )
      break
    case 'phone':
      icon = <path d="M8.7 5.5c.3-.7 1.1-1 1.8-.8l1.9.6c.7.2 1.1.9 1 1.6l-.3 1.9c-.1.4 0 .8.3 1.1l1.4 1.4c.3.3.7.4 1.1.3l1.9-.3c.7-.1 1.4.3 1.6 1l.6 1.9c.2.7-.1 1.5-.8 1.8l-1.7.8c-.9.4-2 .5-3 .2-2.5-.7-4.7-2.1-6.5-3.9-1.8-1.8-3.2-4-3.9-6.5-.3-1-.2-2.1.2-3l.8-1.7Z" />
      break
    case 'headset':
      icon = (
        <>
          <path d="M5 12.2a7 7 0 1 1 14 0" />
          <rect x="4.5" y="12" width="3" height="5.4" rx="1.2" />
          <rect x="16.5" y="12" width="3" height="5.4" rx="1.2" />
          <path d="M19.5 17.4c0 2-1.6 3.6-3.6 3.6H13" />
        </>
      )
      break
    case 'users':
      icon = (
        <>
          <circle cx="9" cy="8.5" r="2.6" />
          <circle cx="16" cy="9.5" r="2.2" />
          <path d="M4.8 18a5 5 0 0 1 8.4-2.7" />
          <path d="M13.3 18h5.9a3.8 3.8 0 0 0-3.8-3.4" />
        </>
      )
      break
    case 'wallet':
      icon = (
        <>
          <path d="M4.8 7.5h12.8a1.9 1.9 0 0 1 1.9 1.9v7.2a1.9 1.9 0 0 1-1.9 1.9H6.4a1.9 1.9 0 0 1-1.9-1.9V9.6a2.1 2.1 0 0 1 2.1-2.1Z" />
          <path d="M16 13h3.5" />
          <circle cx="15.4" cy="13" r=".8" fill="currentColor" stroke="none" />
        </>
      )
      break
    case 'tag':
      icon = (
        <>
          <path d="m11 4 7 7-7 9-7-7V4h7Z" />
          <circle cx="8.2" cy="8.2" r="1.1" />
        </>
      )
      break
    case 'cube':
      icon = (
        <>
          <path d="m12 3.8 7 4v8.4l-7 4-7-4V7.8l7-4Z" />
          <path d="m12 3.8 7 4-7 4-7-4 7-4Z" />
          <path d="M12 11.8v8.4" />
        </>
      )
      break
    case 'ruler':
      icon = (
        <>
          <path d="m5.5 14.5 9-9 4 4-9 9h-4Z" />
          <path d="m12 8 4 4" />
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

function ProductScene({ product, className = '' }) {
  return (
    <div className={`detail-scene detail-scene--${product.tone} ${className}`.trim()}>
      <div className="detail-scene__glow" />
      <div className="detail-scene__object">
        <DetailIcon className="detail-scene__icon" name={product.icon || 'sparkles'} />
      </div>
      {product.sceneNote ? <span className="detail-scene__note">{product.sceneNote}</span> : null}
    </div>
  )
}

function ProductArtwork({ product, galleryItem, className = '' }) {
  if (galleryItem.kind === 'image') {
    return (
      <img
        alt={`${product.name} ${galleryItem.label}`}
        className={`detail-artwork__image ${className}`.trim()}
        src={galleryItem.src}
        style={{ objectPosition: galleryItem.position || product.imagePosition }}
      />
    )
  }

  return <ProductScene className={className} product={product} />
}

function ColorChoicePreview({ choice, product }) {
  if (choice.usesImagePreview) {
    return (
      <img
        alt={`${choice.name} preview`}
        className={`detail-colors__image detail-colors__image--${choice.tone}`.trim()}
        src={product.imageUrl || heroVisual}
        style={{ objectPosition: product.imagePosition }}
      />
    )
  }

  return <span className={`detail-colors__swatch detail-colors__swatch--${choice.tone}`.trim()} />
}

function RelatedProductCard({ product }) {
  return (
    <article className="related-card">
      <a className="related-card__media" href={`#/products/${product.slug}`}>
        <ProductArtwork galleryItem={buildGallery(product)[0]} product={product} />
        <span aria-hidden="true" className="related-card__save">
          <DetailIcon className="related-card__save-icon" name="heart" />
        </span>
      </a>

      <div className="related-card__body">
        <h3>
          <a className="related-card__title-link" href={`#/products/${product.slug}`}>
            {product.name}
          </a>
        </h3>
        <p>{product.details}</p>

        <div className="related-card__meta">
          <span>
            <DetailIcon className="related-card__meta-icon" name="star" />
            {product.rating} ({product.reviews})
          </span>
        </div>

        <div className="related-card__pricing">
          <strong>{product.price}</strong>
          <span>{product.originalPrice}</span>
          <em>{product.discount}</em>
        </div>
      </div>
    </article>
  )
}

export default function ProductDetail({ slug }) {
  const authSession = useAuthSession()
  const { itemCount } = useCartSummary()
  const [product, setProduct] = useState(() => getFallbackBundle(slug).product)
  const [relatedProducts, setRelatedProducts] = useState(() => getFallbackBundle(slug).relatedProducts)
  const [selectedTab, setSelectedTab] = useState('details')
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(0)
  const [selectedColorIndex, setSelectedColorIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState(() => getFallbackBundle(slug).story.defaultSize)
  const [status, setStatus] = useState('loading')
  const [cartFeedback, setCartFeedback] = useState('')
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const cartFeedbackTimeoutRef = useRef(null)
  const accountName = getSessionFirstName(authSession)

  useEffect(() => {
    return () => {
      window.clearTimeout(cartFeedbackTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadProductPage = async () => {
      const fallbackBundle = getFallbackBundle(slug)

      setProduct(fallbackBundle.product)
      setRelatedProducts(fallbackBundle.relatedProducts)
      setSelectedGalleryIndex(0)
      setSelectedColorIndex(0)
      setSelectedSize(fallbackBundle.story.defaultSize)
      setSelectedTab('details')
      setStatus('loading')

      try {
        const [productResponse, collectionResponse] = await Promise.all([
          fetch(`${apiBaseUrl}/api/products/${slug}/`),
          fetch(`${apiBaseUrl}/api/collections/${collectionSlug}/products/`),
        ])

        if (!isMounted) {
          return
        }

        const productPayload = productResponse.ok ? await productResponse.json() : null
        const collectionPayload = collectionResponse.ok ? await collectionResponse.json() : null

        const normalizedProduct = productPayload ? normalizeProduct(productPayload) : fallbackBundle.product
        const normalizedCollection = Array.isArray(collectionPayload)
          ? collectionPayload.map(normalizeProduct)
          : fallbackBundle.relatedProducts
        const nextStory = getStory(normalizedProduct)

        setProduct(normalizedProduct)
        setRelatedProducts(normalizedCollection.filter((item) => item.slug !== normalizedProduct.slug).slice(0, 5))
        setSelectedGalleryIndex(0)
        setSelectedColorIndex(0)
        setSelectedSize(nextStory.defaultSize)
        setSelectedTab('details')
        setStatus(productResponse.ok ? 'ready' : 'fallback')
      } catch {
        if (!isMounted) {
          return
        }

        const fallbackBundle = getFallbackBundle(slug)

        setProduct(fallbackBundle.product)
        setRelatedProducts(fallbackBundle.relatedProducts)
        setSelectedGalleryIndex(0)
        setSelectedColorIndex(0)
        setSelectedSize(fallbackBundle.story.defaultSize)
        setSelectedTab('details')
        setStatus('fallback')
      }
    }

    loadProductPage()

    return () => {
      isMounted = false
    }
  }, [slug])

  const story = useMemo(() => (product ? getStory(product) : null), [product])
  const gallery = useMemo(() => (product ? buildGallery(product) : []), [product])
  const colorChoices = useMemo(() => (product ? createColorChoices(product) : []), [product])
  const activeGalleryItem = gallery[selectedGalleryIndex] ?? gallery[0]

  if (!product || !story) {
    return (
      <main className="product-detail-page">
        <div className="product-detail-shell">
          <section className="product-detail-empty">
            <h1>Loading product experience...</h1>
          </section>
        </div>
      </main>
    )
  }

  const detailTabs = [
    { id: 'details', label: 'Product Details', heading: 'Product Details', items: story.detailBullets },
    { id: 'care', label: 'Fabric & Care', heading: 'Fabric & Care', items: story.fabricCare },
    { id: 'shipping', label: 'Shipping Info', heading: 'Shipping Info', items: story.shipping },
    { id: 'returns', label: 'Returns & Exchange', heading: 'Returns & Exchange', items: story.returns },
    {
      id: 'reviews',
      label: `Reviews (${product.reviews})`,
      heading: 'Reviews',
      items: [
        `${product.rating} star average from ${product.reviews} verified shoppers.`,
        `${product.sold} have already chosen this style for wedding events.`,
        'Review cards and media can be connected once customer feedback is added to the admin panel.',
      ],
    },
  ]
  const activeColorChoice = colorChoices[selectedColorIndex] ?? colorChoices[0]
  const activeTab = detailTabs.find((tab) => tab.id === selectedTab) ?? detailTabs[0]
  const primaryActionLabel = product.cta || (product.listing_type === 'service' ? 'Enquire Now' : 'Add to Cart')
  const primaryActionIcon = product.listing_type === 'service' ? 'phone' : 'cart'
  const secondaryActionLabel = product.listing_type === 'service' ? 'Customize Design' : 'Buy Now'
  const secondaryActionIcon = product.listing_type === 'service' ? 'sparkles' : 'bolt'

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
    }, 2600)
  }

  const requireAuthForCart = () => {
    if (!authSession) {
      openAuthModal()
      return false
    }

    return true
  }

  const handleAddToCart = async (shouldGoToCheckout = false) => {
    if (!requireAuthForCart()) {
      return
    }

    try {
      await addProductToCart({
        product_slug: product.slug,
        quantity: 1,
        selected_size: selectedSize,
      })

      if (shouldGoToCheckout) {
        window.location.hash = '#/checkout'
        return
      }

      showCartFeedback(`${product.name} added to cart.`)
    } catch (error) {
      showCartFeedback(error.message)
    }
  }

  return (
    <main className="product-detail-page">
      <div className="product-detail-shell">
        <section className="detail-topbar">
          <div className="detail-topbar__list">
            {story.topbarItems.map((item) => (
              <span key={item.label}>
                <DetailIcon className="detail-topbar__icon" name={item.icon} />
                {item.label}
              </span>
            ))}
          </div>

          <div className="detail-topbar__links">
            {story.utilityLinks.map((link) => (
              <a href="#" key={link}>
                {link}
              </a>
            ))}
          </div>
        </section>

        <header className="detail-header">
          <div className="detail-header__main">
            <a className="detail-header__brand" href="#">
              <div className="detail-header__mark">
                <DetailIcon className="detail-header__mark-icon" name="sparkles" />
              </div>
              <div>
                <p className="detail-header__name">WEDORA</p>
                <p className="detail-header__tag">Celebrate your forever</p>
              </div>
            </a>

            <div className="detail-header__search-shell">
              <label className="detail-header__search">
                <input placeholder={story.searchPlaceholder} type="search" />
              </label>

              <button className="detail-header__category" type="button">
                {story.categoryLabel}
                <DetailIcon className="detail-header__category-icon" name="chevronDown" />
              </button>

              <button className="detail-header__search-button" type="button">
                <DetailIcon className="detail-header__search-icon" name="search" />
              </button>
            </div>

            <div className="detail-header__actions">
              <button className="detail-header__action" type="button">
                <span className="detail-header__action-icon-wrap">
                  <DetailIcon className="detail-header__action-icon" name="heart" />
                  {Number(story.actionCounts.wishlist) > 0 ? (
                    <span className="detail-header__action-badge">{story.actionCounts.wishlist}</span>
                  ) : null}
                </span>
                <span>Wishlist</span>
              </button>

              <a className="detail-header__action detail-header__action--cart" href="#/cart">
                <span className="detail-header__action-icon-wrap">
                  <DetailIcon className="detail-header__action-icon" name="cart" />
                  {Number(authSession ? itemCount : story.actionCounts.cart) > 0 ? (
                    <span className="detail-header__action-badge">{authSession ? itemCount : story.actionCounts.cart}</span>
                  ) : null}
                </span>
                <span>Cart</span>
              </a>

              {authSession ? (
                <button
                  className="detail-header__action detail-header__action--account"
                  onClick={handleLogout}
                  type="button"
                >
                  <span className="detail-header__action-icon-wrap">
                    <DetailIcon className="detail-header__action-icon" name="user" />
                  </span>
                  <span>{accountName}</span>
                  <span className="detail-header__action-subtext">Logout</span>
                </button>
              ) : (
                <button className="detail-header__action detail-header__action--login" onClick={openAuthModal} type="button">
                  <span className="detail-header__action-icon-wrap">
                    <DetailIcon className="detail-header__action-icon" name="user" />
                  </span>
                  <span>Login / Sign Up</span>
                </button>
              )}
            </div>
          </div>

          <nav className="detail-header__nav">
            <a className="detail-header__nav-primary" href="#">
              <DetailIcon className="detail-header__nav-primary-icon" name="menu" />
              Shop by Category
            </a>

            {story.navLinks.map((link) => (
              <a className="detail-header__nav-link" href="#" key={link.label}>
                {link.label}
                {link.dropdown ? <DetailIcon className="detail-header__nav-link-icon" name="chevronDown" /> : null}
              </a>
            ))}
          </nav>
        </header>

        {isAuthModalOpen ? <AuthModal onClose={() => setIsAuthModalOpen(false)} /> : null}

        <nav aria-label="Breadcrumb" className="detail-breadcrumb">
          <a href="#">Home</a>
          {story.breadcrumb.map((item, index) => (
            <span className="detail-breadcrumb__item" key={`${item}-${index}`}>
              <DetailIcon className="detail-breadcrumb__chevron" name="chevronRight" />
              {index === story.breadcrumb.length - 1 ? <strong>{item}</strong> : <span>{item}</span>}
            </span>
          ))}
        </nav>

        <section className="detail-hero">
          <div className="detail-gallery">
            <div className="detail-gallery__rail">
              <button
                aria-label="Previous gallery image"
                className="detail-gallery__scroll"
                onClick={() => setSelectedGalleryIndex((selectedGalleryIndex - 1 + gallery.length) % gallery.length)}
                type="button"
              >
                <DetailIcon className="detail-gallery__scroll-icon" name="chevronUp" />
              </button>

              <div className="detail-gallery__thumbs">
                {gallery.map((item, index) => (
                  <button
                    aria-label={`Show ${item.label}`}
                    className={`detail-gallery__thumb ${selectedGalleryIndex === index ? 'is-active' : ''}`.trim()}
                    key={item.id}
                    onClick={() => setSelectedGalleryIndex(index)}
                    type="button"
                  >
                    <ProductArtwork className="detail-gallery__thumb-art" galleryItem={item} product={product} />
                    {item.overlayText ? <span className="detail-gallery__thumb-overlay">{item.overlayText}</span> : null}
                  </button>
                ))}
              </div>

              <button
                aria-label="Next gallery image"
                className="detail-gallery__scroll"
                onClick={() => setSelectedGalleryIndex((selectedGalleryIndex + 1) % gallery.length)}
                type="button"
              >
                <DetailIcon className="detail-gallery__scroll-icon" name="chevronDown" />
              </button>
            </div>

            <div className={`detail-gallery__main detail-gallery__main--${activeColorChoice?.tone || product.tone}`}>
              <span className={`detail-gallery__badge detail-gallery__badge--${product.badgeTone}`}>
                <DetailIcon className="detail-gallery__badge-icon" name={product.badgeIcon || 'sparkles'} />
                {product.badge}
              </span>

              <button aria-label={`Save ${product.name}`} className="detail-gallery__wishlist" type="button">
                <DetailIcon className="detail-gallery__wishlist-icon" name="heart" />
              </button>

              <ProductArtwork className="detail-gallery__main-art" galleryItem={activeGalleryItem} product={product} />

              <button className="detail-gallery__view-mode" type="button">
                <DetailIcon className="detail-gallery__view-mode-icon" name="cube" />
                {story.galleryCta}
              </button>
            </div>
          </div>

          <aside className="detail-summary">
            <div className="detail-summary__head">
              <div>
                <h1>{product.name}</h1>
                <p>{product.details}</p>
              </div>

              <button className="detail-summary__share" type="button">
                <DetailIcon className="detail-summary__share-icon" name="share" />
                Share
              </button>
            </div>

            <div className="detail-summary__meta">
              <span>
                <DetailIcon className="detail-summary__meta-icon" name="star" />
                {product.rating} ({product.reviews})
              </span>
              <span className="detail-summary__meta-divider" />
              <span>{product.sold}</span>
            </div>

            <div className="detail-summary__pricing">
              <strong>{product.price}</strong>
              <span>{product.originalPrice}</span>
              <em>{product.discount}</em>
            </div>

            <p className="detail-summary__tax">Inclusive of all taxes</p>

            <div className="detail-summary__promo">
              <DetailIcon className="detail-summary__promo-icon" name="tag" />
              {story.promo}
            </div>

            <div className="detail-summary__section">
              <div className="detail-summary__section-head">
                <h2>Color: {activeColorChoice?.name || 'Main Tone'}</h2>
              </div>

              <div className="detail-colors">
                {colorChoices.map((choice, index) => (
                  <button
                    className={`detail-colors__item detail-colors__item--${choice.tone} ${selectedColorIndex === index ? 'is-active' : ''}`.trim()}
                    key={choice.name}
                    onClick={() => setSelectedColorIndex(index)}
                    type="button"
                  >
                    <span className="detail-colors__preview">
                      <ColorChoicePreview choice={choice} product={product} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-summary__section">
              <div className="detail-summary__section-head">
                <h2>Size:</h2>
                <button className="detail-summary__guide" type="button">
                  <DetailIcon className="detail-summary__guide-icon" name="ruler" />
                  {story.sizeGuideLabel}
                </button>
              </div>

              <div className="detail-sizes">
                {story.sizes.map((size) => (
                  <button
                    className={`detail-sizes__item ${selectedSize === size ? 'is-active' : ''}`.trim()}
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    type="button"
                  >
                    {size}
                  </button>
                ))}
              </div>

              <p className="detail-summary__availability">
                <DetailIcon className="detail-summary__availability-icon" name="check" />
                {story.availability}
              </p>
            </div>

            <div className="detail-summary__actions">
              <button className="detail-summary__cta" onClick={() => handleAddToCart(false)} type="button">
                <DetailIcon className="detail-summary__cta-icon" name={primaryActionIcon} />
                {primaryActionLabel}
              </button>
              <button
                className="detail-summary__cta detail-summary__cta--ghost"
                onClick={() => handleAddToCart(true)}
                type="button"
              >
                <DetailIcon className="detail-summary__cta-icon" name={secondaryActionIcon} />
                {secondaryActionLabel}
              </button>
            </div>

            {cartFeedback ? <p className="detail-summary__cart-feedback">{cartFeedback}</p> : null}

            <div className="detail-summary__service-list">
              {story.serviceRows.map((row) => (
                <article
                  className={`detail-summary__service-row ${row.action ? 'detail-summary__service-row--split' : ''}`.trim()}
                  key={row.label}
                >
                  <div className="detail-summary__service-copy">
                    <DetailIcon className="detail-summary__service-icon" name={row.icon} />
                    <span>{row.label}</span>
                  </div>

                  {row.action ? (
                    <button className="detail-summary__service-link" type="button">
                      {row.action}
                      <DetailIcon className="detail-summary__service-link-icon" name="chevronRight" />
                    </button>
                  ) : null}
                </article>
              ))}
            </div>
          </aside>
        </section>

        <section className="detail-assurance">
          {story.assuranceItems.map((item) => (
            <article key={item.title}>
              <DetailIcon className="detail-assurance__icon" name={item.icon} />
              <div>
                <strong>{item.title}</strong>
                {item.detail ? <p>{item.detail}</p> : null}
              </div>
            </article>
          ))}
        </section>

        <section className="detail-tabs">
          <div className="detail-tabs__nav">
            {detailTabs.map((tab) => (
              <button
                className={`detail-tabs__button ${selectedTab === tab.id ? 'is-active' : ''}`.trim()}
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="detail-tabs__panel">
            <div className="detail-tabs__copy">
              <h2>{activeTab.heading}</h2>
              <ul>
                {activeTab.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="detail-highlights">
              {story.highlightItems.map((item) => (
                <article key={item.title}>
                  <DetailIcon className="detail-highlights__icon" name={item.icon} />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="detail-related">
          <div className="detail-related__head">
            <div>
              <span className="detail-related__eyebrow">{status === 'fallback' ? 'Preview picks' : 'Curated picks'}</span>
              <h2>You may also like</h2>
            </div>
            <a className="detail-related__view-all" href="#">
              View All
              <DetailIcon className="detail-related__view-all-icon" name="chevronRight" />
            </a>
          </div>

          <div className="detail-related__grid">
            {relatedProducts.map((item) => (
              <RelatedProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>

        <section className="detail-support">
          {story.supportItems.map((item) => (
            <article key={item.title}>
              <DetailIcon className="detail-support__icon" name={item.icon} />
              <div>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
