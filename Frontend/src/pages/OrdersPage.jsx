import { useEffect, useMemo, useState } from 'react'

import useAuthSession from '../hooks/useAuthSession'
import { buildAuthHref } from '../lib/auth'
import { fetchOrders } from '../lib/cart'

function getPlacedOrderNumber() {
  const rawHash = window.location.hash || ''
  const queryIndex = rawHash.indexOf('?')

  if (queryIndex === -1) {
    return ''
  }

  const params = new URLSearchParams(rawHash.slice(queryIndex + 1))
  return params.get('placed') || ''
}

export default function OrdersPage() {
  const authSession = useAuthSession()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const placedOrderNumber = useMemo(() => getPlacedOrderNumber(), [])

  useEffect(() => {
    if (!authSession) {
      window.location.hash = buildAuthHref('login', '/orders')
      return
    }

    let isMounted = true

    const loadOrders = async () => {
      setStatus('loading')
      setErrorMessage('')

      try {
        const payload = await fetchOrders()

        if (!isMounted) {
          return
        }

        setOrders(payload)
        setStatus('ready')
      } catch (error) {
        if (!isMounted) {
          return
        }

        setErrorMessage(error.message)
        setStatus('error')
      }
    }

    loadOrders()

    return () => {
      isMounted = false
    }
  }, [authSession])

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
            <small>Orders</small>
          </a>

          <nav className="commerce-header__links">
            <a href="#/cart">Cart</a>
            <a href="#/">Continue shopping</a>
          </nav>
        </header>

        <section className="commerce-intro">
          <div>
            <p className="commerce-intro__eyebrow">Order history</p>
            <h1>Track every placed wedding order in one place.</h1>
            <p>Your confirmed delivery address, line items, and order totals are now stored in the backend.</p>
          </div>
        </section>

        {placedOrderNumber ? (
          <p className="commerce-feedback commerce-feedback--success">
            Order {placedOrderNumber} was placed successfully.
          </p>
        ) : null}

        {errorMessage ? <p className="commerce-feedback commerce-feedback--error">{errorMessage}</p> : null}

        {status === 'loading' ? (
          <section className="commerce-empty">
            <h2>Loading your orders...</h2>
          </section>
        ) : orders.length === 0 ? (
          <section className="commerce-empty">
            <h2>No orders yet</h2>
            <p>When you check out from the cart, your placed orders will show up here.</p>
          </section>
        ) : (
          <section className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.order_number}>
                <div className="order-card__head">
                  <div>
                    <p className="order-card__eyebrow">{order.status_label}</p>
                    <h2>{order.order_number}</h2>
                    <p>{new Date(order.created_at).toLocaleString()}</p>
                  </div>

                  <div className="order-card__total">
                    <span>Total</span>
                    <strong>{order.total_display}</strong>
                  </div>
                </div>

                <div className="order-card__meta">
                  <p>{order.full_name}</p>
                  <p>
                    {order.address_line}, {order.city}, {order.state} {order.postal_code}
                  </p>
                  <p>{order.phone}</p>
                </div>

                <div className="order-card__items">
                  {order.items.map((item) => (
                    <div className="order-card__item" key={item.id}>
                      <div>
                        <strong>{item.product_name}</strong>
                        <p>
                          Qty {item.quantity}
                          {item.selected_size ? ` | Size ${item.selected_size}` : ''}
                        </p>
                      </div>
                      <span>{item.line_total_display}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
