import { getApiErrorMessage, requestAuthJson } from './api'

export const cartChangeEvent = 'wedding-cart-change'

function emitCartChange() {
  window.dispatchEvent(new Event(cartChangeEvent))
}

export async function fetchCart() {
  const { response, data } = await requestAuthJson('/api/cart/')

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to load your cart.'))
  }

  return data
}

export async function addProductToCart(payload) {
  const { response, data } = await requestAuthJson('/api/cart/items/', {
    method: 'POST',
    body: payload,
  })

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to add this item to your cart.'))
  }

  emitCartChange()
  return data
}

export async function updateCartItemQuantity(itemId, quantity) {
  const { response, data } = await requestAuthJson(`/api/cart/items/${itemId}/`, {
    method: 'PATCH',
    body: { quantity },
  })

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to update the cart item.'))
  }

  emitCartChange()
  return data
}

export async function removeCartItem(itemId) {
  const { response, data } = await requestAuthJson(`/api/cart/items/${itemId}/`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to remove the cart item.'))
  }

  emitCartChange()
  return data
}

export async function createOrder(payload) {
  const { response, data } = await requestAuthJson('/api/orders/', {
    method: 'POST',
    body: payload,
  })

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to place your order right now.'))
  }

  emitCartChange()
  return data
}

export async function fetchOrders() {
  const { response, data } = await requestAuthJson('/api/orders/')

  if (!response.ok) {
    throw new Error(getApiErrorMessage(data, 'Unable to load your orders.'))
  }

  return data
}
