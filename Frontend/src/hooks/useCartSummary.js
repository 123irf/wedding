import { useEffect, useState } from 'react'

import useAuthSession from './useAuthSession'
import { cartChangeEvent, fetchCart } from '../lib/cart'

const emptyCart = {
  item_count: 0,
  subtotal: 'Rs 0',
  subtotal_amount: '0.00',
  items: [],
}

export default function useCartSummary() {
  const authSession = useAuthSession()
  const [cart, setCart] = useState(emptyCart)
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    let isMounted = true

    const loadCart = async () => {
      if (!authSession) {
        if (!isMounted) {
          return
        }

        setCart(emptyCart)
        setStatus('idle')
        return
      }

      setStatus('loading')

      try {
        const payload = await fetchCart()

        if (!isMounted) {
          return
        }

        setCart(payload)
        setStatus('ready')
      } catch (error) {
        if (!isMounted) {
          return
        }

        setCart(emptyCart)
        setStatus(error.message === 'AUTH_REQUIRED' ? 'idle' : 'error')
      }
    }

    loadCart()
    window.addEventListener(cartChangeEvent, loadCart)

    return () => {
      isMounted = false
      window.removeEventListener(cartChangeEvent, loadCart)
    }
  }, [authSession])

  return {
    cart,
    itemCount: cart.item_count ?? 0,
    status,
  }
}
