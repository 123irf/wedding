import { useEffect, useState } from 'react'

import AdminProducts from './pages/AdminProducts'
import AuthPage from './pages/AuthPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import Home from './pages/Home'
import OrdersPage from './pages/OrdersPage'
import ProductDetail from './pages/ProductDetail'
import './App.css'

function getActiveView() {
  const { hash } = window.location
  const [hashPath] = hash.split('?')

  if (hashPath.startsWith('#/admin/products')) {
    return { name: 'admin-products' }
  }

  if (hashPath.startsWith('#/login')) {
    return { name: 'login' }
  }

  if (hashPath.startsWith('#/register')) {
    return { name: 'register' }
  }

  if (hashPath.startsWith('#/products/')) {
    const slug = hashPath.slice('#/products/'.length)

    return {
      name: 'product-detail',
      slug: decodeURIComponent(slug || ''),
    }
  }

  if (hashPath.startsWith('#/cart')) {
    return { name: 'cart' }
  }

  if (hashPath.startsWith('#/checkout')) {
    return { name: 'checkout' }
  }

  if (hashPath.startsWith('#/orders')) {
    return { name: 'orders' }
  }

  return { name: 'home' }
}

function App() {
  const [activeView, setActiveView] = useState(() => getActiveView())

  useEffect(() => {
    const syncView = () => {
      setActiveView(getActiveView())
    }

    window.addEventListener('hashchange', syncView)

    return () => window.removeEventListener('hashchange', syncView)
  }, [])

  if (activeView.name === 'admin-products') {
    return <AdminProducts />
  }

  if (activeView.name === 'product-detail') {
    return <ProductDetail slug={activeView.slug} />
  }

  if (activeView.name === 'cart') {
    return <CartPage />
  }

  if (activeView.name === 'checkout') {
    return <CheckoutPage />
  }

  if (activeView.name === 'orders') {
    return <OrdersPage />
  }

  if (activeView.name === 'login') {
    return <AuthPage mode="login" />
  }

  if (activeView.name === 'register') {
    return <AuthPage mode="register" />
  }

  return <Home />
}

export default App
