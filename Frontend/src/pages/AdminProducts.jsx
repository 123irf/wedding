import { useCallback, useEffect, useMemo, useState } from 'react'

import heroVisual from '../assets/slide1-q82.jpg'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')
const adminKeyStorageKey = 'wedding-admin-access-key'

const audienceOptions = [
  { value: 'bride', label: 'Bride' },
  { value: 'groom', label: 'Groom' },
  { value: 'couple', label: 'Couple' },
]

const listingTypeOptions = [
  { value: 'product', label: 'Product' },
  { value: 'service', label: 'Service' },
]

const badgeToneOptions = [
  { value: 'warm', label: 'Warm' },
  { value: 'sage', label: 'Sage' },
  { value: 'lilac', label: 'Lilac' },
]

const mediaTypeOptions = [
  { value: 'photo', label: 'Photo card' },
  { value: 'scene', label: 'Scene card' },
]

const actionTypeOptions = [
  { value: 'cart', label: 'Cart button' },
  { value: 'single', label: 'Single CTA' },
]

function createInitialFormState() {
  return {
    name: '',
    slug: '',
    collection_name: 'Wedding Collection',
    collection_slug: 'wedding-collection',
    collection_subtitle: 'Handpicked styles for your big day',
    audience: 'bride',
    category_name: 'Bridal Wear',
    category_slug: 'bridal-wear',
    event_name: 'Wedding Day',
    event_slug: 'wedding',
    listing_type: 'product',
    is_customizable: false,
    details: '',
    price: '',
    original_price: '',
    rating: '4.8',
    reviews_count: '0',
    sold_count_label: '0 sold',
    badge: 'New Arrival',
    badge_tone: 'warm',
    badge_icon: 'sparkles',
    media_type: 'photo',
    tone: 'maroon',
    image_url: '',
    image_position: '50% center',
    scene: '',
    scene_note: '',
    icon: '',
    action_type: 'cart',
    cta_label: 'Add to Cart',
    cta_icon: '',
    sort_order: '10',
    is_active: true,
  }
}

function slugifyValue(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buildAdminHeaders(adminKey) {
  return {
    'Content-Type': 'application/json',
    'X-Admin-Key': adminKey,
  }
}

function formatCurrency(value) {
  const amount = Number.parseFloat(value || '0')

  if (!Number.isFinite(amount)) {
    return 'Rs 0'
  }

  return `Rs ${Math.round(amount).toLocaleString('en-IN')}`
}

function getInventoryCount(products, predicate) {
  return products.reduce((count, product) => (predicate(product) ? count + 1 : count), 0)
}

function PanelIcon({ name, className }) {
  let icon

  switch (name) {
    case 'shield':
      icon = <path d="M12 3.8 18 6v5.3c0 4.1-2.4 7-6 8.9-3.6-1.9-6-4.8-6-8.9V6l6-2.2Z" />
      break
    case 'package':
      icon = (
        <>
          <path d="m12 3.8 7 3.7v9L12 20l-7-3.5v-9l7-3.7Z" />
          <path d="M12 20V11.2" />
          <path d="m5 7.4 7 3.8 7-3.8" />
        </>
      )
      break
    case 'sparkles':
      icon = (
        <>
          <path d="M12 3.5 13.7 8 18.5 9.7 13.7 11.4 12 16l-1.7-4.6L5.5 9.7 10.3 8 12 3.5Z" />
          <path d="M18.4 4.6 19 6l1.4.6-1.4.7-.6 1.4-.7-1.4-1.4-.7 1.4-.6.7-1.4ZM6 16.5l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7.7-1.5Z" />
        </>
      )
      break
    case 'users':
      icon = (
        <>
          <circle cx="9" cy="9" r="2.7" />
          <circle cx="16.3" cy="10.3" r="2.1" />
          <path d="M4.8 18a4.6 4.6 0 0 1 8.4 0" />
          <path d="M14.2 18a3.5 3.5 0 0 1 5 0" />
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
    case 'plus':
      icon = (
        <>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </>
      )
      break
    case 'arrowLeft':
      icon = <path d="m15 6-6 6 6 6" />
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
    case 'tag':
      icon = (
        <>
          <path d="M4.8 11.3 11.3 4.8H19v7.7l-6.5 6.5-7.7-7.7Z" />
          <circle cx="15.4" cy="8.6" r="1.1" />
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
    case 'image':
      icon = (
        <>
          <rect x="4.5" y="5.5" width="15" height="13" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m7 16 3.5-3.5 2.8 2.8 2.7-2.7 2 3.4" />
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

function extractErrorMessage(payload, fallbackMessage) {
  if (!payload || typeof payload !== 'object') {
    return fallbackMessage
  }

  const parts = Object.entries(payload).flatMap(([field, value]) => {
    if (Array.isArray(value)) {
      return `${field}: ${value.join(', ')}`
    }

    if (typeof value === 'string') {
      return `${field}: ${value}`
    }

    return []
  })

  return parts.length > 0 ? parts.join(' | ') : fallbackMessage
}

function mapProductToForm(product) {
  return {
    name: product.name ?? '',
    slug: product.slug ?? '',
    collection_name: product.collection_name ?? 'Wedding Collection',
    collection_slug: product.collection_slug ?? 'wedding-collection',
    collection_subtitle: product.collection_subtitle ?? '',
    audience: product.audience ?? 'bride',
    category_name: product.category_name ?? '',
    category_slug: product.category_slug ?? '',
    event_name: product.event_name ?? '',
    event_slug: product.event_slug ?? '',
    listing_type: product.listing_type ?? 'product',
    is_customizable: Boolean(product.is_customizable),
    details: product.details ?? '',
    price: product.price_amount ?? '',
    original_price: product.original_price_amount ?? '',
    rating: product.rating ?? '4.8',
    reviews_count: product.reviews ?? '0',
    sold_count_label: product.sold ?? '',
    badge: product.badge ?? '',
    badge_tone: product.badge_tone ?? 'warm',
    badge_icon: product.badge_icon ?? '',
    media_type: product.media ?? 'photo',
    tone: product.tone ?? '',
    image_url: product.image_url ?? '',
    image_position: product.image_position ?? '50% center',
    scene: product.scene ?? '',
    scene_note: product.scene_note ?? '',
    icon: product.icon ?? '',
    action_type: product.action ?? 'cart',
    cta_label: product.cta ?? 'Add to Cart',
    cta_icon: product.cta_icon ?? '',
    sort_order: product.sort_order?.toString() ?? '10',
    is_active: Boolean(product.is_active ?? true),
  }
}

function ProductPreview({ formState }) {
  const usesImage = Boolean(formState.image_url)

  return (
    <article className="admin-preview">
      <div className={`admin-preview__media admin-preview__media--${formState.tone || 'maroon'}`}>
        {usesImage ? (
          <img
            alt={formState.name ? `${formState.name} preview` : 'Product preview'}
            className="admin-preview__image"
            src={formState.image_url}
          />
        ) : (
          <img alt="" className="admin-preview__image admin-preview__image--fallback" src={heroVisual} />
        )}

        <span className={`admin-preview__badge admin-preview__badge--${formState.badge_tone}`}>
          <PanelIcon className="admin-preview__badge-icon" name="sparkles" />
          {formState.badge || 'Featured'}
        </span>
      </div>

      <div className="admin-preview__body">
        <p className="admin-preview__eyebrow">
          {formState.audience || 'bride'} · {formState.event_name || 'Wedding Day'}
        </p>
        <h3>{formState.name || 'New product title'}</h3>
        <p className="admin-preview__details">{formState.details || 'Product details will appear here.'}</p>

        <div className="admin-preview__pricing">
          <strong>{formatCurrency(formState.price)}</strong>
          <span>{formatCurrency(formState.original_price)}</span>
        </div>

        <div className="admin-preview__footer">
          <span>{formState.category_name || 'Category'}</span>
          <button className="admin-preview__cta" type="button">
            {formState.cta_label || 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

function StatCard({ icon, label, value, tone }) {
  return (
    <article className={`admin-stat admin-stat--${tone}`}>
      <div className="admin-stat__icon-wrap">
        <PanelIcon className="admin-stat__icon" name={icon} />
      </div>
      <div className="admin-stat__copy">
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  )
}

export default function AdminProducts() {
  const [adminKey, setAdminKey] = useState(() => window.sessionStorage.getItem(adminKeyStorageKey) ?? '')
  const [accessKeyDraft, setAccessKeyDraft] = useState(() => window.sessionStorage.getItem(adminKeyStorageKey) ?? '')
  const [products, setProducts] = useState([])
  const [selectedSlug, setSelectedSlug] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [formState, setFormState] = useState(createInitialFormState())
  const [loadState, setLoadState] = useState('idle')
  const [submitState, setSubmitState] = useState('idle')
  const [notice, setNotice] = useState({
    tone: 'info',
    text: 'Enter your admin access key to unlock product uploads.',
  })

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase()

    if (!normalizedQuery) {
      return products
    }

    return products.filter((product) => {
      const haystack = [
        product.name,
        product.category_name,
        product.event_name,
        product.audience_label,
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [products, searchTerm])

  const stats = useMemo(
    () => [
      { icon: 'package', label: 'Total Listings', value: products.length, tone: 'maroon' },
      {
        icon: 'sparkles',
        label: 'Bride Picks',
        value: getInventoryCount(products, (product) => product.audience === 'bride'),
        tone: 'peach',
      },
      {
        icon: 'users',
        label: 'Groom Picks',
        value: getInventoryCount(products, (product) => product.audience === 'groom'),
        tone: 'sand',
      },
      {
        icon: 'tag',
        label: 'Customizable',
        value: getInventoryCount(products, (product) => product.is_customizable),
        tone: 'sage',
      },
    ],
    [products],
  )

  const refreshProducts = useCallback(async (providedKey = adminKey, focusSlug = selectedSlug) => {
    if (!providedKey) {
      return
    }

    setLoadState('loading')

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/products/`, {
        headers: buildAdminHeaders(providedKey),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        throw new Error(extractErrorMessage(payload, 'Unable to load admin inventory.'))
      }

      const payload = await response.json()
      setProducts(payload)
      setLoadState('ready')

      if (focusSlug) {
        const activeProduct = payload.find((product) => product.slug === focusSlug)

        if (activeProduct) {
          setSelectedSlug(activeProduct.slug)
          setFormState(mapProductToForm(activeProduct))
        }
      }
    } catch (error) {
      setLoadState('error')
      setNotice({
        tone: 'error',
        text: error.message || 'Unable to load the admin panel right now.',
      })
    }
  }, [adminKey, selectedSlug])

  useEffect(() => {
    if (!adminKey) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      void refreshProducts(adminKey)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [adminKey, refreshProducts])

  const handleFieldChange = (event) => {
    const { checked, name, type, value } = event.target

    setFormState((currentState) => {
      const nextState = {
        ...currentState,
        [name]: type === 'checkbox' ? checked : value,
      }

      if (name === 'name' && !currentState.slug) {
        nextState.slug = slugifyValue(value)
      }

      if (name === 'collection_name' && !currentState.collection_slug) {
        nextState.collection_slug = slugifyValue(value)
      }

      if (name === 'category_name' && !currentState.category_slug) {
        nextState.category_slug = slugifyValue(value)
      }

      if (name === 'event_name' && !currentState.event_slug) {
        nextState.event_slug = slugifyValue(value)
      }

      return nextState
    })
  }

  const handleUnlock = (event) => {
    event.preventDefault()

    const trimmedKey = accessKeyDraft.trim()
    if (!trimmedKey) {
      setNotice({
        tone: 'error',
        text: 'Add your admin access key first.',
      })
      return
    }

    window.sessionStorage.setItem(adminKeyStorageKey, trimmedKey)
    setAdminKey(trimmedKey)
    setNotice({
      tone: 'info',
      text: 'Admin panel unlocked. Loading your catalog…',
    })
  }

  const resetForm = () => {
    setSelectedSlug('')
    setFormState(createInitialFormState())
    setNotice({
      tone: 'info',
      text: 'Ready for a new product draft.',
    })
  }

  const lockPanel = () => {
    window.sessionStorage.removeItem(adminKeyStorageKey)
    setAdminKey('')
    setAccessKeyDraft('')
    setProducts([])
    setSelectedSlug('')
    setFormState(createInitialFormState())
    setLoadState('idle')
    setNotice({
      tone: 'info',
      text: 'Admin panel locked.',
    })
  }

  const handleSelectProduct = (product) => {
    setSelectedSlug(product.slug)
    setFormState(mapProductToForm(product))
    setNotice({
      tone: 'info',
      text: `Editing ${product.name}. Update the fields and save when you're ready.`,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!adminKey) {
      setNotice({
        tone: 'error',
        text: 'Unlock the panel before saving products.',
      })
      return
    }

    setSubmitState('saving')

    const payload = {
      ...formState,
      slug: formState.slug.trim(),
      collection_slug: formState.collection_slug.trim(),
      category_slug: formState.category_slug.trim(),
      event_slug: formState.event_slug.trim(),
      price: formState.price || '0',
      original_price: formState.original_price || '0',
      rating: formState.rating || '0',
      reviews_count: Number.parseInt(formState.reviews_count || '0', 10),
      sort_order: Number.parseInt(formState.sort_order || '0', 10),
    }

    try {
      const endpoint = selectedSlug
        ? `${apiBaseUrl}/api/admin/products/${selectedSlug}/`
        : `${apiBaseUrl}/api/admin/products/`
      const method = selectedSlug ? 'PATCH' : 'POST'

      const response = await fetch(endpoint, {
        method,
        headers: buildAdminHeaders(adminKey),
        body: JSON.stringify(payload),
      })

      const responsePayload = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(extractErrorMessage(responsePayload, 'Unable to save the product.'))
      }

      const savedProduct = responsePayload
      setSelectedSlug(savedProduct.slug)
      setFormState(mapProductToForm(savedProduct))
      setNotice({
        tone: 'success',
        text: `${savedProduct.name} has been saved to the catalog.`,
      })
      await refreshProducts(adminKey, savedProduct.slug)
    } catch (error) {
      setNotice({
        tone: 'error',
        text: error.message || 'Unable to save the product.',
      })
    } finally {
      setSubmitState('idle')
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <div className="admin-header__copy">
            <span className="admin-header__eyebrow">Catalog Studio</span>
            <h1>Product Admin Panel</h1>
            <p>
              Create bride, groom, and service listings for your wedding marketplace with one curated upload flow.
            </p>
          </div>

          <div className="admin-header__actions">
            <a className="admin-header__back" href="#">
              <PanelIcon className="admin-header__back-icon" name="arrowLeft" />
              Back to Storefront
            </a>

            {adminKey ? (
              <button className="admin-header__lock" onClick={lockPanel} type="button">
                <PanelIcon className="admin-header__lock-icon" name="lock" />
                Lock Panel
              </button>
            ) : null}
          </div>
        </header>

        {!adminKey ? (
          <section className="admin-lock">
            <div className="admin-lock__intro">
              <div className="admin-lock__icon-wrap">
                <PanelIcon className="admin-lock__icon" name="shield" />
              </div>
              <div>
                <h2>Unlock Product Uploads</h2>
                <p>
                  Use the same key configured as `DJANGO_ADMIN_API_KEY` in your backend `.env` file to access the
                  product studio.
                </p>
              </div>
            </div>

            <form className="admin-lock__form" onSubmit={handleUnlock}>
              <label className="admin-field">
                <span>Admin access key</span>
                <input
                  autoComplete="current-password"
                  name="adminKey"
                  onChange={(event) => setAccessKeyDraft(event.target.value)}
                  placeholder="Enter your secure panel key"
                  type="password"
                  value={accessKeyDraft}
                />
              </label>

              <button className="admin-lock__submit" type="submit">
                Unlock panel
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="admin-stats">
              {stats.map((card) => (
                <StatCard icon={card.icon} key={card.label} label={card.label} tone={card.tone} value={card.value} />
              ))}
            </section>

            <div className={`admin-notice admin-notice--${notice.tone}`}>{notice.text}</div>

            <div className="admin-grid">
              <section className="admin-card admin-form-card">
                <div className="admin-card__head">
                  <div>
                    <p className="admin-card__eyebrow">
                      {selectedSlug ? 'Edit product' : 'New upload'}
                    </p>
                    <h2>{selectedSlug ? formState.name || 'Update listing' : 'Upload a new listing'}</h2>
                  </div>

                  <div className="admin-card__actions">
                    <button className="admin-card__action" onClick={() => refreshProducts()} type="button">
                      <PanelIcon className="admin-card__action-icon" name="refresh" />
                      Refresh
                    </button>
                    <button className="admin-card__action" onClick={resetForm} type="button">
                      <PanelIcon className="admin-card__action-icon" name="plus" />
                      New draft
                    </button>
                  </div>
                </div>

                <form className="admin-form" onSubmit={handleSubmit}>
                  <div className="admin-form__section">
                    <h3>Basic Details</h3>
                    <div className="admin-form__grid admin-form__grid--two">
                      <label className="admin-field">
                        <span>Product name</span>
                        <input name="name" onChange={handleFieldChange} required type="text" value={formState.name} />
                      </label>

                      <label className="admin-field">
                        <span>Slug</span>
                        <input name="slug" onChange={handleFieldChange} type="text" value={formState.slug} />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span>Details</span>
                        <input
                          name="details"
                          onChange={handleFieldChange}
                          placeholder="Silk Blend | Maroon"
                          required
                          type="text"
                          value={formState.details}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Image URL</span>
                        <input
                          name="image_url"
                          onChange={handleFieldChange}
                          placeholder="https://..."
                          type="url"
                          value={formState.image_url}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Image position</span>
                        <input
                          name="image_position"
                          onChange={handleFieldChange}
                          placeholder="50% center"
                          type="text"
                          value={formState.image_position}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="admin-form__section">
                    <h3>Catalog Placement</h3>
                    <div className="admin-form__grid admin-form__grid--three">
                      <label className="admin-field">
                        <span>Audience</span>
                        <select name="audience" onChange={handleFieldChange} value={formState.audience}>
                          {audienceOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="admin-field">
                        <span>Listing type</span>
                        <select name="listing_type" onChange={handleFieldChange} value={formState.listing_type}>
                          {listingTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="admin-field">
                        <span>Sort order</span>
                        <input
                          min="0"
                          name="sort_order"
                          onChange={handleFieldChange}
                          type="number"
                          value={formState.sort_order}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Category name</span>
                        <input name="category_name" onChange={handleFieldChange} required type="text" value={formState.category_name} />
                      </label>

                      <label className="admin-field">
                        <span>Category slug</span>
                        <input name="category_slug" onChange={handleFieldChange} type="text" value={formState.category_slug} />
                      </label>

                      <label className="admin-field">
                        <span>Event name</span>
                        <input name="event_name" onChange={handleFieldChange} required type="text" value={formState.event_name} />
                      </label>

                      <label className="admin-field">
                        <span>Event slug</span>
                        <input name="event_slug" onChange={handleFieldChange} type="text" value={formState.event_slug} />
                      </label>

                      <label className="admin-field">
                        <span>Collection name</span>
                        <input name="collection_name" onChange={handleFieldChange} required type="text" value={formState.collection_name} />
                      </label>

                      <label className="admin-field">
                        <span>Collection slug</span>
                        <input name="collection_slug" onChange={handleFieldChange} type="text" value={formState.collection_slug} />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span>Collection subtitle</span>
                        <input
                          name="collection_subtitle"
                          onChange={handleFieldChange}
                          required
                          type="text"
                          value={formState.collection_subtitle}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="admin-form__section">
                    <h3>Pricing & Trust Signals</h3>
                    <div className="admin-form__grid admin-form__grid--three">
                      <label className="admin-field">
                        <span>Price</span>
                        <input min="0" name="price" onChange={handleFieldChange} required step="0.01" type="number" value={formState.price} />
                      </label>

                      <label className="admin-field">
                        <span>Original price</span>
                        <input
                          min="0"
                          name="original_price"
                          onChange={handleFieldChange}
                          required
                          step="0.01"
                          type="number"
                          value={formState.original_price}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Rating</span>
                        <input
                          max="5"
                          min="0"
                          name="rating"
                          onChange={handleFieldChange}
                          required
                          step="0.1"
                          type="number"
                          value={formState.rating}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Reviews count</span>
                        <input min="0" name="reviews_count" onChange={handleFieldChange} type="number" value={formState.reviews_count} />
                      </label>

                      <label className="admin-field admin-field--full">
                        <span>Sold label</span>
                        <input
                          name="sold_count_label"
                          onChange={handleFieldChange}
                          placeholder="2K+ sold"
                          type="text"
                          value={formState.sold_count_label}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="admin-form__section">
                    <h3>Card Styling & CTA</h3>
                    <div className="admin-form__grid admin-form__grid--three">
                      <label className="admin-field">
                        <span>Badge</span>
                        <input name="badge" onChange={handleFieldChange} type="text" value={formState.badge} />
                      </label>

                      <label className="admin-field">
                        <span>Badge tone</span>
                        <select name="badge_tone" onChange={handleFieldChange} value={formState.badge_tone}>
                          {badgeToneOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="admin-field">
                        <span>Badge icon</span>
                        <input name="badge_icon" onChange={handleFieldChange} type="text" value={formState.badge_icon} />
                      </label>

                      <label className="admin-field">
                        <span>Media type</span>
                        <select name="media_type" onChange={handleFieldChange} value={formState.media_type}>
                          {mediaTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="admin-field">
                        <span>Tone</span>
                        <input name="tone" onChange={handleFieldChange} type="text" value={formState.tone} />
                      </label>

                      <label className="admin-field">
                        <span>Scene name</span>
                        <input name="scene" onChange={handleFieldChange} type="text" value={formState.scene} />
                      </label>

                      <label className="admin-field">
                        <span>Scene note</span>
                        <input name="scene_note" onChange={handleFieldChange} type="text" value={formState.scene_note} />
                      </label>

                      <label className="admin-field">
                        <span>Icon token</span>
                        <input name="icon" onChange={handleFieldChange} type="text" value={formState.icon} />
                      </label>

                      <label className="admin-field">
                        <span>Action type</span>
                        <select name="action_type" onChange={handleFieldChange} value={formState.action_type}>
                          {actionTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="admin-field">
                        <span>CTA label</span>
                        <input name="cta_label" onChange={handleFieldChange} type="text" value={formState.cta_label} />
                      </label>

                      <label className="admin-field">
                        <span>CTA icon</span>
                        <input name="cta_icon" onChange={handleFieldChange} type="text" value={formState.cta_icon} />
                      </label>

                      <label className="admin-field admin-field--toggle">
                        <span>Customizable</span>
                        <input checked={formState.is_customizable} name="is_customizable" onChange={handleFieldChange} type="checkbox" />
                      </label>

                      <label className="admin-field admin-field--toggle">
                        <span>Active</span>
                        <input checked={formState.is_active} name="is_active" onChange={handleFieldChange} type="checkbox" />
                      </label>
                    </div>
                  </div>

                  <div className="admin-form__actions">
                    <button className="admin-form__secondary" onClick={resetForm} type="button">
                      Clear form
                    </button>

                    <button className="admin-form__primary" disabled={submitState === 'saving'} type="submit">
                      {submitState === 'saving'
                        ? 'Saving…'
                        : selectedSlug
                          ? 'Update product'
                          : 'Upload product'}
                    </button>
                  </div>
                </form>
              </section>

              <aside className="admin-side">
                <section className="admin-card admin-preview-card">
                  <div className="admin-card__head admin-card__head--stacked">
                    <div>
                      <p className="admin-card__eyebrow">Live preview</p>
                      <h2>Card look and feel</h2>
                    </div>
                  </div>

                  <ProductPreview formState={formState} />
                </section>

                <section className="admin-card admin-list-card">
                  <div className="admin-card__head admin-card__head--stacked">
                    <div>
                      <p className="admin-card__eyebrow">Inventory</p>
                      <h2>Existing products</h2>
                    </div>

                    <label className="admin-field admin-field--search">
                      <span>Search inventory</span>
                      <input
                        name="search"
                        onChange={(event) => setSearchTerm(event.target.value)}
                        placeholder="Search by product, category, or event"
                        type="text"
                        value={searchTerm}
                      />
                    </label>
                  </div>

                  <div className="admin-list">
                    {loadState === 'loading' ? (
                      <p className="admin-list__empty">Loading your catalog…</p>
                    ) : filteredProducts.length === 0 ? (
                      <p className="admin-list__empty">No products match this search yet.</p>
                    ) : (
                      filteredProducts.map((product) => (
                        <button
                          className={`admin-list__item ${selectedSlug === product.slug ? 'is-active' : ''}`.trim()}
                          key={product.slug}
                          onClick={() => handleSelectProduct(product)}
                          type="button"
                        >
                          <div className="admin-list__media">
                            {product.image_url ? (
                              <img alt="" className="admin-list__thumb" src={product.image_url} />
                            ) : (
                              <div className="admin-list__thumb admin-list__thumb--placeholder">
                                <PanelIcon className="admin-list__thumb-icon" name="image" />
                              </div>
                            )}
                          </div>

                          <div className="admin-list__copy">
                            <strong>{product.name}</strong>
                            <p>
                              {product.audience_label} · {product.category_name}
                            </p>
                            <span>
                              {product.event_name} · {formatCurrency(product.price_amount)}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
