import { useEffect, useState } from 'react'

import heroVisual from '../assets/slide1-q82.jpg'
import useAuthSession from '../hooks/useAuthSession'
import useCartSummary from '../hooks/useCartSummary'
import { buildAuthHref, resolveHashHref } from '../lib/auth'
import { removeCartItem, updateCartItemQuantity } from '../lib/cart'

export default function CartPage() {
  const authSession = useAuthSession()
  const { cart, status } = useCartSummary()
  const [errorMessage, setErrorMessage] = useState('')
  const [pendingItemId, setPendingItemId] = useState(null)

  useEffect(() => {
    if (!authSession) {
      window.location.hash = buildAuthHref('login', '/cart')
    }
  }, [authSession])

  const handleQuantityChange = async (itemId, quantity) => {
    setPendingItemId(itemId)
    setErrorMessage('')

    try {
      await updateCartItemQuantity(itemId, quantity)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setPendingItemId(null)
    }
  }

  const handleRemove = async (itemId) => {
    setPendingItemId(itemId)
    setErrorMessage('')

    try {
      await removeCartItem(itemId)
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setPendingItemId(null)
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
            <small>Your cart</small>
          </a>

          <nav className="commerce-header__links">
            <a href="#/">Continue shopping</a>
            <a href="#/orders">My orders</a>
          </nav>
        </header>

        <section className="commerce-intro">
          <div>
            <p className="commerce-intro__eyebrow">Protected cart</p>
            <h1>Review your wedding selections before checkout.</h1>
            <p>
              Every cart item is now tied to the signed-in account, so bride and groom picks stay available across pages and sessions.
            </p>
          </div>
        </section>

        {errorMessage ? <p className="commerce-feedback commerce-feedback--error">{errorMessage}</p> : null}

        {status === 'loading' ? (
          <section className="commerce-empty">
            <h2>Loading your cart...</h2>
          </section>
        ) : cart.items.length === 0 ? (
          <section className="commerce-empty">
            <h2>Your cart is empty</h2>
            <p>Add bridal wear, groom wear, jewellery, or decor from the product pages to continue.</p>
            <a className="commerce-button" href="#/">
              Explore products
            </a>
          </section>
        ) : (
          <section className="cart-layout">
            <div className="cart-list">
              {cart.items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <a className="cart-item__media" href={resolveHashHref(`/products/${item.product.slug}`)}>
                    <img
                      alt={item.product.name}
                      src={item.product.image_url || heroVisual}
                      style={{ objectPosition: item.product.image_position || 'center center' }}
                    />
                  </a>

                  <div className="cart-item__body">
                    <div className="cart-item__copy">
                      <h2>
                        <a href={resolveHashHref(`/products/${item.product.slug}`)}>{item.product.name}</a>
                      </h2>
                      <p>{item.product.details}</p>
                      {item.selected_size ? <span className="cart-item__size">Size {item.selected_size}</span> : null}
                    </div>

                    <div className="cart-item__controls">
                      <div className="cart-quantity">
                        <button
                          disabled={pendingItemId === item.id || item.quantity <= 1}
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          type="button"
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          disabled={pendingItemId === item.id || item.quantity >= 10}
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          type="button"
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="cart-item__remove"
                        disabled={pendingItemId === item.id}
                        onClick={() => handleRemove(item.id)}
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="cart-item__pricing">
                    <strong>{item.line_total}</strong>
                    <span>{item.product.price}</span>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <h2>Order summary</h2>
              <div className="cart-summary__row">
                <span>Items</span>
                <strong>{cart.item_count}</strong>
              </div>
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

              <a className="commerce-button" href="#/checkout">
                Proceed to checkout
              </a>
            </aside>
          </section>
        )}
      </div>
    </main>
  )
}
