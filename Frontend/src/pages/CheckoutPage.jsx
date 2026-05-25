import { useEffect, useMemo, useState } from 'react'

import useAuthSession from '../hooks/useAuthSession'
import useCartSummary from '../hooks/useCartSummary'
import { buildAuthHref, getSessionFirstName } from '../lib/auth'
import { createOrder } from '../lib/cart'

function getInitialFormState(session) {
  return {
    full_name: session?.user?.full_name || getSessionFirstName(session),
    email: session?.user?.email || '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    postal_code: '',
    notes: '',
  }
}

export default function CheckoutPage() {
  const authSession = useAuthSession()
  const { cart, status } = useCartSummary()
  const [formState, setFormState] = useState(() => getInitialFormState(authSession))
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!authSession) {
      window.location.hash = buildAuthHref('login', '/checkout')
    }
  }, [authSession])

  const isCartEmpty = useMemo(() => cart.items.length === 0, [cart.items.length])

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setFormState((currentState) => ({
      ...currentState,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const order = await createOrder(formState)
      window.location.hash = `#/orders?placed=${encodeURIComponent(order.order_number)}`
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!authSession) {
    return (
      <main className="commerce-page">
        <div className="commerce-shell">
          <section className="commerce-empty">
            <h1>Redirecting to login...</h1>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="commerce-page">
      <div className="commerce-shell">
        <header className="commerce-header">
          <a className="commerce-header__brand" href="#/">
            <span>WEDORA</span>
            <small>Checkout</small>
          </a>

          <nav className="commerce-header__links">
            <a href="#/cart">Back to cart</a>
            <a href="#/orders">My orders</a>
          </nav>
        </header>

        <section className="commerce-intro">
          <div>
            <p className="commerce-intro__eyebrow">Checkout</p>
            <h1>Complete the shipping details for this order.</h1>
            <p>The order will be created from your signed-in cart and saved in your account history.</p>
          </div>
        </section>

        {errorMessage ? <p className="commerce-feedback commerce-feedback--error">{errorMessage}</p> : null}

        {status === 'loading' ? (
          <section className="commerce-empty">
            <h2>Loading checkout...</h2>
          </section>
        ) : isCartEmpty ? (
          <section className="commerce-empty">
            <h2>Your cart is empty</h2>
            <p>Add a few products before trying to check out.</p>
            <a className="commerce-button" href="#/">
              Go shopping
            </a>
          </section>
        ) : (
          <section className="checkout-layout">
            <form className="checkout-form" onSubmit={handleSubmit}>
              <div className="checkout-form__grid">
                <label>
                  <span>Full name</span>
                  <input name="full_name" onChange={handleFieldChange} required type="text" value={formState.full_name} />
                </label>
                <label>
                  <span>Email</span>
                  <input name="email" onChange={handleFieldChange} required type="email" value={formState.email} />
                </label>
                <label>
                  <span>Phone</span>
                  <input name="phone" onChange={handleFieldChange} required type="tel" value={formState.phone} />
                </label>
                <label>
                  <span>Postal code</span>
                  <input name="postal_code" onChange={handleFieldChange} required type="text" value={formState.postal_code} />
                </label>
                <label className="checkout-form__field checkout-form__field--wide">
                  <span>Address line</span>
                  <input
                    name="address_line"
                    onChange={handleFieldChange}
                    required
                    type="text"
                    value={formState.address_line}
                  />
                </label>
                <label>
                  <span>City</span>
                  <input name="city" onChange={handleFieldChange} required type="text" value={formState.city} />
                </label>
                <label>
                  <span>State</span>
                  <input name="state" onChange={handleFieldChange} required type="text" value={formState.state} />
                </label>
                <label className="checkout-form__field checkout-form__field--wide">
                  <span>Order notes</span>
                  <textarea name="notes" onChange={handleFieldChange} rows="4" value={formState.notes} />
                </label>
              </div>

              <button className="commerce-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Placing order...' : 'Place order'}
              </button>
            </form>

            <aside className="cart-summary">
              <h2>Checkout summary</h2>
              {cart.items.map((item) => (
                <div className="cart-summary__mini-item" key={item.id}>
                  <div>
                    <strong>{item.product.name}</strong>
                    <p>
                      Qty {item.quantity}
                      {item.selected_size ? ` | Size ${item.selected_size}` : ''}
                    </p>
                  </div>
                  <span>{item.line_total}</span>
                </div>
              ))}

              <div className="cart-summary__row">
                <span>Subtotal</span>
                <strong>{cart.subtotal}</strong>
              </div>
              <div className="cart-summary__row">
                <span>Shipping</span>
                <strong>Free</strong>
              </div>
              <div className="cart-summary__row cart-summary__row--total">
                <span>Total</span>
                <strong>{cart.subtotal}</strong>
              </div>
            </aside>
          </section>
        )}
      </div>
    </main>
  )
}
