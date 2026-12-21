import React, { useState, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ProductProvider, useProducts } from './context/ProductContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HolidaySaleBanner } from './components/HolidaySaleBanner';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { CookieBanner } from './components/CookieBanner';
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
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { FRANCHISES } from './data/initialData';
import { Product, AnimeSeries } from './types';

const VALID_TABS = new Set(['home', 'catalog', 'series', 'about', 'admin', 'privacy', 'terms']);

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

function AppContent() {
  const { lang } = useLanguage();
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

  // Sync state from URL path & hash (supports 404 for unknown routes/hashes)
  useEffect(() => {
    const syncFromLocation = () => {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      const hash = window.location.hash.replace(/^#\/?/, '').trim();

      // If user lands on an unknown path (e.g. /non-existent-route) with no valid hash
      if (pathname && pathname !== '/' && pathname !== '/index.html') {
        const cleanPath = pathname.replace(/^\//, '').toLowerCase();
        if (VALID_TABS.has(cleanPath)) {
          setCurrentTab(cleanPath);
          setTabParam(undefined);
        } else {
          setCurrentTab('notfound');
          setTabParam(undefined);
        }
        return;
      }

      if (!hash) return;

      if (hash.startsWith('product=')) {
        const prodId = hash.replace('product=', '');
        const targetProd = products.find((p) => p.id === prodId);
        if (targetProd) setQuickViewProduct(targetProd);
        return;
      }

      const [tab, param] = hash.split('/');
      if (VALID_TABS.has(tab)) {
        if (tab === 'series' && param && !(param in FRANCHISES)) {
          setCurrentTab('notfound');
          setTabParam(undefined);
        } else {
          setCurrentTab(tab);
          setTabParam(param || undefined);
        }
      } else if (tab === 'journal') {
        setCurrentTab('catalog');
        setTabParam(undefined);
      } else {
        setCurrentTab('notfound');
        setTabParam(undefined);
      }
    };

    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    return () => window.removeEventListener('hashchange', syncFromLocation);
  }, [products]);

  // Dynamic per-page meta title & description (+ OpenGraph/Twitter tags)
  useEffect(() => {
    let title =
      lang === 'ka'
        ? 'Kasoto — ანიმე ფიგურები თბილისში'
        : 'Kasoto — Anime Figures & Collectibles Tbilisi';
    let description =
      lang === 'ka'
        ? 'Kasoto თბილისი — Demon Slayer, Jujutsu Kaisen, Naruto, One Piece, Chainsaw Man და JoJo ანიმე ფიგურები 12 ₾-დან, სწრაფი მიწოდებით.'
        : 'Kasoto Tbilisi — anime figures from Demon Slayer, Jujutsu Kaisen, Naruto, One Piece, Chainsaw Man & JoJo. Holiday deals from 12 ₾ with fast Tbilisi delivery.';

    if (quickViewProduct) {
      const pTitle = lang === 'ka' ? quickViewProduct.titleKa : quickViewProduct.titleEn;
      const pPrice = quickViewProduct.price || 12;
      title = `${pTitle} (${pPrice} ₾) — Kasoto`;
      description =
        (lang === 'ka' ? quickViewProduct.descriptionKa : quickViewProduct.descriptionEn)?.slice(
          0,
          155
        ) || description;
    } else if (currentTab === 'catalog') {
      title =
        lang === 'ka'
          ? 'კატალოგი — ანიმე ფიგურები | Kasoto თბილისი'
          : 'Catalog — All Anime Figures | Kasoto Tbilisi';
      description =
        lang === 'ka'
          ? 'დაათვალიერე Kasoto-ს ანიმე ფიგურების სრული კატალოგი ფასით, ზომით და ანიმეს მიხედვით. სწრაფი მიწოდება თბილისში.'
          : 'Browse the full Kasoto anime figure catalog filtered by price, scale, and anime franchise with fast delivery in Tbilisi.';
    } else if (currentTab === 'series') {
      const franchise = FRANCHISES[(tabParam as AnimeSeries) || 'jjk'];
      if (franchise) {
        const fTitle = lang === 'ka' ? franchise.titleKa : franchise.titleEn;
        title = `${fTitle} — ${lang === 'ka' ? 'ფიგურები' : 'Figures'} | Kasoto`;
        description =
          lang === 'ka'
            ? `${fTitle} ანიმეს ფიგურები მარაგში თბილისში — აირჩიე საყვარელი პერსონაჟი Kasoto-ს კოლექციიდან.`
            : `${fTitle} anime figures in stock in Tbilisi — explore character collectibles and gift picks at Kasoto.`;
      }
    } else if (currentTab === 'about') {
      title =
        lang === 'ka'
          ? 'ჩვენს შესახებ და მიწოდება | Kasoto თბილისი'
          : 'About & Tbilisi Delivery | Kasoto';
      description =
        lang === 'ka'
          ? 'გაიგე მეტი Kasoto-ს ონლაინ მაღაზიის, თბილისში მიწოდების პირობების და Instagram შეკვეთების შესახებ.'
          : 'Learn about Kasoto online anime figure store, Tbilisi delivery coverage, payment options, and custom figure requests.';
    } else if (currentTab === 'privacy') {
      title =
        lang === 'ka'
          ? 'კონფიდენციალურობის პოლიტიკა | Kasoto'
          : 'Privacy Policy | Kasoto';
      description =
        lang === 'ka'
          ? 'Kasoto-ს კონფიდენციალურობის პოლიტიკა, ბრაუზერის მეხსიერების გამოყენება და მომხმარებლის მონაცემთა დაცვა.'
          : 'Kasoto Privacy Policy explaining how we handle contact inquiries, browser storage, and customer privacy.';
    } else if (currentTab === 'terms') {
      title =
        lang === 'ka'
          ? 'წესები და პირობები | Kasoto'
          : 'Terms & Conditions | Kasoto';
      description =
        lang === 'ka'
          ? 'Kasoto-ს ონლაინ მაღაზიის წესები, მიწოდების პირობები თბილისში, გადახდა და დაბრუნების გარანტია.'
          : 'Kasoto Terms & Conditions covering ordering via Instagram, Tbilisi delivery, payment methods, and exchanges.';
    } else if (currentTab === 'notfound') {
      title = lang === 'ka' ? '404 — გვერდი ვერ მოიძებნა | Kasoto' : '404 — Page Not Found | Kasoto';
      description =
        lang === 'ka'
          ? 'მოთხოვნილი გვერდი ვერ მოიძებნა. დაბრუნდი Kasoto-ს მთავარ გვერდზე ან კატალოგში.'
          : 'The requested page could not be found. Return to Kasoto home or browse our anime figure catalog.';
    }

    document.title = title;
    updateMetaTag('meta[name="description"]', description);
    updateMetaTag('meta[property="og:title"]', title);
    updateMetaTag('meta[property="og:description"]', description);
    updateMetaTag('meta[name="twitter:title"]', title);
    updateMetaTag('meta[name="twitter:description"]', description);
  }, [currentTab, tabParam, quickViewProduct, lang]);

  const handleNavigate = (tab: string, param?: string) => {
    const resolvedTab = tab === 'journal' ? 'catalog' : tab;
    const resolvedParam = tab === 'journal' ? undefined : param;
    setCurrentTab(resolvedTab);
    setTabParam(resolvedParam);

    // Reset pathname to '/' if recovering from a 404 path
    const basePath = window.location.pathname !== '/' ? '/' : '';

    if (resolvedTab === 'home' && resolvedParam === 'gift-finder') {
      window.history.replaceState(null, '', `${basePath}#home`);
      window.setTimeout(() => {
        const el = document.getElementById('holiday-gift-finder');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    const newHash = resolvedParam ? `#${resolvedTab}/${resolvedParam}` : `#${resolvedTab}`;
    if (basePath || window.location.hash !== newHash) {
      window.history.replaceState(null, '', `${basePath}${newHash}`);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSingleDirectOrder = (product: Product) => {
    const prodTitle = product.titleKa || product.titleEn;
    const message = `გამარჯობა, მინდა შევუკვეთო: ${prodTitle}`;

    copyOrderText(message);
    window.open('https://instagram.com/kasoto.shop/', '_blank', 'noopener,noreferrer');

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

    copyOrderText(message);
    window.open('https://instagram.com/kasoto.shop/', '_blank', 'noopener,noreferrer');

    setOrderToast({
      isOpen: true,
      productTitle:
        cartProducts.length === 1
          ? cartProducts[0].product.titleKa || cartProducts[0].product.titleEn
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

        {currentTab === 'privacy' && <LegalPage mode="privacy" onNavigate={handleNavigate} />}

        {currentTab === 'terms' && <LegalPage mode="terms" onNavigate={handleNavigate} />}

        {currentTab === 'admin' && <AdminPage />}

        {currentTab === 'notfound' && <NotFoundPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />

      <CookieBanner onOpenPrivacy={() => handleNavigate('privacy')} />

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
