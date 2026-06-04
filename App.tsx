import { useState, useEffect, useCallback } from 'react'
import { negociacaoService } from './services/negociacao.service'
import { Header } from './components/Header'
import { LandingPage } from './components/LandingPage'
import { LoginScreen } from './components/LoginScreen'
import { MarketplaceScreen } from './components/MarketplaceScreen'
import { DetailScreen } from './components/DetailScreen'
import { NegotiationScreen } from './components/NegotiationScreen'
import { CheckoutModal } from './components/CheckoutModal'
import { BuyerDashboard } from './pages/buyer/BuyerDashboard'
import { SellerDashboard } from './pages/seller/SellerDashboard'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { ForgotPasswordScreen } from './pages/ForgotPasswordScreen'
import { SellerProfileScreen } from './pages/SellerProfileScreen'
import { ToastContainer } from './components/ui/Toast'
import { useAuth } from './hooks/useAuth'
import { useToast } from './hooks/useToast'
import { figurinhaService } from './services/figurinha.service'
import { favoritoService } from './services/favorito.service'
import type { Figurinha } from './types'

function App() {
  const [view, setView] = useState('landing')
  const [featuredFigurhinhas, setFeaturedFigurhinhas] = useState<Figurinha[]>([])
  const [favoritedIds, setFavoritedIds] = useState<number[]>([])
  const [checkoutData, setCheckoutData] = useState<{ figurinha: Figurinha; agreedPrice?: number } | null>(null)

  const { user, loading, error, isAuthenticated, login, register, logout, clearError } = useAuth()
  const { toasts, removeToast, success, error: toastError } = useToast()

  const addToast = useCallback((type: 'success' | 'error', msg: string) => {
    if (type === 'success') success(msg)
    else toastError(msg)
  }, [success, toastError])

  useEffect(() => {
    figurinhaService.featured().then(setFeaturedFigurhinhas).catch(() => {})
  }, [])

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'comprador' || user?.role === 'ambos')) {
      favoritoService.list()
        .then(favs => setFavoritedIds(favs.map(f => f.figurinha_id)))
        .catch(() => {})
    }
  }, [isAuthenticated, user])

  // Redireciona admin para o painel após login
  useEffect(() => {
    if (user && view === 'landing' && user.role === 'admin') setView('admin')
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = useCallback((v: string) => {
    setView(v)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('landing')
  }

  const handleFavoriteToggle = async (figurinhaId: number) => {
    if (!isAuthenticated) { navigate('login'); return }
    try {
      const { favorited } = await favoritoService.toggle(figurinhaId)
      if (favorited) {
        setFavoritedIds(ids => [...ids, figurinhaId])
        success('Adicionado aos favoritos!')
      } else {
        setFavoritedIds(ids => ids.filter(id => id !== figurinhaId))
        success('Removido dos favoritos.')
      }
    } catch {
      toastError('Erro ao atualizar favoritos.')
    }
  }

  // Abre checkout a partir de um ID de figurinha ou negociação
  const openCheckout = useCallback(async (figurinhaId: number, agreedPrice?: number) => {
    try {
      const fig = await figurinhaService.get(figurinhaId)
      setCheckoutData({ figurinha: fig, agreedPrice })
    } catch {
      toastError('Não foi possível abrir o checkout.')
    }
  }, [toastError])

  const hideHeader =
    view === 'login' ||
    view === 'register' ||
    view === 'forgot-password' ||
    view === 'admin-login' ||
    view.startsWith('register-')

  const renderView = () => {
    if (view === 'login' || view === 'register' || view === 'admin-login' || view.startsWith('register-')) {
      return (
        <LoginScreen
          onLogin={login}
          onRegister={register}
          onNavigate={navigate}
          loading={loading}
          error={error}
          onClearError={clearError}
        />
      )
    }

    if (view === 'forgot-password') {
      return <ForgotPasswordScreen onNavigate={navigate} />
    }

    if (view === 'marketplace') {
      return (
        <MarketplaceScreen
          onNavigate={navigate}
          isAuthenticated={isAuthenticated}
          favoritedIds={favoritedIds}
          onFavoriteToggle={handleFavoriteToggle}
        />
      )
    }

    if (view.startsWith('detail-')) {
      const id = parseInt(view.replace('detail-', ''))
      return (
        <DetailScreen
          figurinhaId={id}
          onNavigate={navigate}
          isAuthenticated={isAuthenticated}
          onFavoriteToggle={handleFavoriteToggle}
          isFavorited={favoritedIds.includes(id)}
          onCheckout={openCheckout}
        />
      )
    }

    if (view.startsWith('negociacao-') && user) {
      const id = parseInt(view.replace('negociacao-', ''))
      return (
        <NegotiationScreen
          negociacaoId={id}
          currentUser={user}
          onNavigate={navigate}
          onCheckout={async (negId) => {
            const neg = await negociacaoService.get(negId)
            await openCheckout(neg.figurinha_id, neg.current_offer)
          }}
          onToast={addToast}
        />
      )
    }

    if (view.startsWith('seller-')) {
      const id = parseInt(view.replace('seller-', ''))
      return <SellerProfileScreen sellerId={id} onNavigate={navigate} />
    }

    if (view.startsWith('checkout-')) {
      const id = parseInt(view.replace('checkout-', ''))
      void openCheckout(id)
      navigate(view.replace('checkout-', 'detail-'))
      return null
    }

    if (view === 'comprador' && user) {
      return <BuyerDashboard user={user} onNavigate={navigate} onToast={addToast} />
    }

    if (view === 'vendedor' && user) {
      return <SellerDashboard user={user} onNavigate={navigate} onToast={addToast} />
    }

    if (view === 'admin' && user) {
      return <AdminDashboard user={user} onNavigate={navigate} onToast={addToast} />
    }

    return (
      <LandingPage
        onNavigate={navigate}
        featuredFigures={featuredFigurhinhas}
      />
    )
  }

  return (
    <div className="min-h-screen font-sans">
      {!hideHeader && (
        <Header
          user={user}
          currentView={view}
          onNavigate={navigate}
          onLogout={handleLogout}
        />
      )}

      {renderView()}

      {checkoutData && (
        <CheckoutModal
          figurinha={checkoutData.figurinha}
          agreedPrice={checkoutData.agreedPrice}
          onClose={() => setCheckoutData(null)}
          onSuccess={() => {
            setCheckoutData(null)
            navigate('comprador')
          }}
          onToast={addToast}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  )
}

export default App
