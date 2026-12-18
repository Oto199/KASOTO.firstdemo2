import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { ProductProvider, useProducts } from './context/ProductContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HolidaySaleBanner } from './components/HolidaySaleBanner';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { SearchModal } from './components/SearchModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderRedirectToast } from './components/OrderRedirectToast';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ScaleGuideModal } from './components/ScaleGuideModal';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { FranchisePage } from './pages/FranchisePage';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { Product, AnimeSeries } from './types';

function AppContent() {
  const { products } = useProducts();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [tabParam, setTabParam] = useState<string | undefined>(undefined);

  // Modals state
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [scaleGuideOpen, setScaleGuideOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Order notification toast state
  const [orderToast, setOrderToast] = useState<{
    isOpen: boolean;
    productTitle: string;
    orderMessage: string;
    imageUrl?: string;
  }>({
    isOpen: false,
    productTitle: '',
    orderMessage: '',
  });

  const copyOrderText = (text: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
    } catch {
      // ignore
    }
  };

  // Sync state from URL hash for link-only sharing (e.g. #catalog, #series/jjk, #product/p1)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!hash) return;

      const [tab, param] = hash.split('/');
      if (['home', 'catalog', 'series', 'about', 'admin'].includes(tab)) {
        setCurrentTab(tab);
        setTabParam(param || undefined);
      } else if (tab === 'journal') {
        setCurrentTab('catalog');
        setTabParam(undefined);
      } else if (hash.startsWith('product=')) {
        const prodId = hash.replace('product=', '');
        const targetProd = products.find((p) => p.id === prodId);
        if (targetProd) setQuickViewProduct(targetProd);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [products]);

  const handleNavigate = (tab: string, param?: string) => {
    const resolvedTab = tab === 'journal' ? 'catalog' : tab;
    const resolvedParam = tab === 'journal' ? undefined : param;
    setCurrentTab(resolvedTab);
    setTabParam(resolvedParam);

    if (resolvedTab === 'home' && resolvedParam === 'gift-finder') {
      window.history.replaceState(null, '', '#home');
      window.setTimeout(() => {
        const el = document.getElementById('holiday-gift-finder');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    // Update hash for shareable links
    const newHash = resolvedParam ? `#${resolvedTab}/${resolvedParam}` : `#${resolvedTab}`;
    if (window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSingleDirectOrder = (product: Product) => {
    const prodTitle = product.titleKa || product.titleEn;
    const message = `გამარჯობა, მინდა შევუკვეთო: ${prodTitle}`;

    // 1. Copy message to clipboard
    copyOrderText(message);

    // 2. Open Instagram directly
    window.open('https://instagram.com/kasoto.shop/', '_blank', 'noopener,noreferrer');

    // 3. Keep product name clearly visible before and after redirect
    setOrderToast({
      isOpen: true,
      productTitle: prodTitle,
      orderMessage: message,
      imageUrl: product.imageFront,
    });
  };

  const handleOpenCartDirectOrder = (
    cartProducts: { product: Product; quantity: number }[],
    _total: number
  ) => {
    const itemsSummary = cartProducts
      .map((item) => `${item.product.titleKa || item.product.titleEn} (x${item.quantity})`)
      .join(', ');
    const message = `გამარჯობა, მინდა შევუკვეთო: ${itemsSummary}`;

    // 1. Copy message to clipboard
    copyOrderText(message);

    // 2. Open Instagram directly
    window.open('https://instagram.com/kasoto.shop/', '_blank', 'noopener,noreferrer');

    // 3. Keep product name clearly visible
    setOrderToast({
      isOpen: true,
      productTitle:
        cartProducts.length === 1
          ? (cartProducts[0].product.titleKa || cartProducts[0].product.titleEn)
          : `${cartProducts.length} ფიგურა (კალათა)`,
      orderMessage: message,
      imageUrl: cartProducts[0]?.product?.imageFront,
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between selection:bg-[#b91c34] selection:text-white font-sans relative">
      <SnowfallOverlay />

      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <HolidaySaleBanner onExploreSale={() => handleNavigate('catalog')} />

      <main className="flex-1">
        {currentTab === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onQuickView={(p) => setQuickViewProduct(p)}
            onDirectOrder={handleOpenSingleDirectOrder}
            onOpenScaleGuide={() => setScaleGuideOpen(true)}
          />
        )}

        {currentTab === 'catalog' && (
          <CatalogPage
            initialSeries={tabParam}
            onQuickView={(p) => setQuickViewProduct(p)}
            onDirectOrder={handleOpenSingleDirectOrder}
          />
        )}

        {currentTab === 'series' && (
          <FranchisePage
            seriesId={(tabParam as AnimeSeries) || 'jjk'}
            onNavigate={handleNavigate}
            onQuickView={(p) => setQuickViewProduct(p)}
            onDirectOrder={handleOpenSingleDirectOrder}
          />
        )}

        {currentTab === 'about' && <AboutPage />}

        {currentTab === 'admin' && <AdminPage />}
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* MODALS */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
        onSelectSeries={(s) => handleNavigate('series', s)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onOpenDirectOrder={handleOpenCartDirectOrder}
      />

      <ProductDetailModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onOpenDirectOrder={handleOpenSingleDirectOrder}
        onOpenScaleGuide={() => setScaleGuideOpen(true)}
        onSelectProduct={(p) => setQuickViewProduct(p)}
      />

      <ScaleGuideModal
        isOpen={scaleGuideOpen}
        onClose={() => setScaleGuideOpen(false)}
      />

      <OrderRedirectToast
        isOpen={orderToast.isOpen}
        onClose={() => setOrderToast((prev) => ({ ...prev, isOpen: false }))}
        productTitle={orderToast.productTitle}
        orderMessage={orderToast.orderMessage}
        imageUrl={orderToast.imageUrl}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ProductProvider>
        <AppContent />
      </ProductProvider>
    </LanguageProvider>
  );
}
