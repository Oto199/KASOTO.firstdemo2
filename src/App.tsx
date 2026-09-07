import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { ProductProvider, useProducts } from './context/ProductContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackToSchoolBanner } from './components/BackToSchoolBanner';
import { SearchModal } from './components/SearchModal';
import { CartDrawer } from './components/CartDrawer';
import { DirectOrderModal } from './components/DirectOrderModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ScaleGuideModal } from './components/ScaleGuideModal';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { FranchisePage } from './pages/FranchisePage';
import { JournalPage } from './pages/JournalPage';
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

  // Direct order state
  const [directOrderModalOpen, setDirectOrderModalOpen] = useState(false);
  const [directOrderItems, setDirectOrderItems] = useState<{ product: Product; quantity: number }[]>([]);
  const [directOrderTotal, setDirectOrderTotal] = useState<number>(0);

  // Sync state from URL hash for link-only sharing (e.g. #catalog, #series/jjk, #product/p1)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!hash) return;

      const [tab, param] = hash.split('/');
      if (['home', 'catalog', 'series', 'journal', 'about', 'admin'].includes(tab)) {
        setCurrentTab(tab);
        setTabParam(param || undefined);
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
    setCurrentTab(tab);
    setTabParam(param);
    
    // Update hash for shareable links
    const newHash = param ? `#${tab}/${param}` : `#${tab}`;
    if (window.location.hash !== newHash) {
      window.history.replaceState(null, '', newHash);
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSingleDirectOrder = (product: Product) => {
    setDirectOrderItems([{ product, quantity: 1 }]);
    setDirectOrderTotal(product.price);
    setDirectOrderModalOpen(true);
  };

  const handleOpenCartDirectOrder = (
    products: { product: Product; quantity: number }[],
    total: number
  ) => {
    setDirectOrderItems(products);
    setDirectOrderTotal(total);
    setDirectOrderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-cyber-obsidian text-slate-100 flex flex-col justify-between selection:bg-amber-400 selection:text-slate-950 font-sans">
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <BackToSchoolBanner onExploreSale={() => handleNavigate('catalog')} />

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

        {currentTab === 'journal' && (
          <JournalPage
            selectedArticleId={tabParam}
            onNavigate={handleNavigate}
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

      <DirectOrderModal
        isOpen={directOrderModalOpen}
        onClose={() => setDirectOrderModalOpen(false)}
        products={directOrderItems}
        totalPrice={directOrderTotal}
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
