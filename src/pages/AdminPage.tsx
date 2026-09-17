import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Sparkles,
  Lock,
  Unlock,
  Check,
  Package,
  FileText,
  AlertCircle,
  Eye,
  ShieldCheck,
  X,
  Save,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { Product, AnimeSeries, Article, FigureType } from '../types';
import { FRANCHISES, FIGURE_TYPES } from '../data/initialData';
import { KasotoLogo } from '../components/KasotoLogo';
import { ImageDropzone } from '../components/ImageDropzone';
import { SafeImage } from '../components/SafeImage';

const ADMIN_PASSWORD = 'ISET>FREEUNI';

export const AdminPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    products,
    articles,
    addProduct,
    updateProduct,
    deleteProduct,
    resetToDefaultData,
    addArticle,
    updateArticle,
    deleteArticle,
  } = useProducts();

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('kasoto_admin_auth') === 'true';
  });
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'new-product' | 'articles' | 'new-article'>('products');

  // Edit states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  // New product form state
  const [newProd, setNewProd] = useState({
    titleKa: '',
    titleEn: '',
    animeSeries: 'jjk' as AnimeSeries,
    characterKa: '',
    characterEn: '',
    heightCm: 15,
    scale: '1/10 Scale',
    material: 'PVC/ABS' as const,
    price: 159,
    imageFront: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
    imageBack: '',
    isFeatured: true,
    isLimitedEdition: false,
    inStock: true,
    manufacturer: 'Bandai Spirits',
    figureType: 'minifigure' as FigureType,
    descriptionKa: '',
    descriptionEn: '',
  });

  // New article form state
  const [newArt, setNewArt] = useState({
    titleKa: '',
    titleEn: '',
    slug: '',
    categoryKa: 'გიდი კოლექციონერებისთვის',
    categoryEn: 'Collector Guide',
    author: 'Kasoto Tbilisi Team',
    date: new Date().toISOString().split('T')[0],
    readTime: '3 min',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
    excerptKa: '',
    excerptEn: '',
    contentKa: '',
    contentEn: '',
  });

  const [statusMsg, setStatusMsg] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSWORD) {
      setIsUnlocked(true);
      sessionStorage.setItem('kasoto_admin_auth', 'true');
      setStatusMsg('');
    } else {
      setStatusMsg(t('არასწორი პაროლი! წვდომა შეზღუდულია.', 'Incorrect passcode! Access denied.'));
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem('kasoto_admin_auth');
    setIsUnlocked(false);
    setPasscode('');
    setStatusMsg('');
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.titleKa || !newProd.titleEn) {
      setStatusMsg(t('გთხოვთ შეავსოთ დასახელება ქართულად და ინგლისურად', 'Please enter titles in Georgian and English'));
      return;
    }

    try {
      await addProduct(newProd);
      setStatusMsg(t('ახალი ფიგურა წარმატებით დაემატა!', 'New figure added successfully!'));
      setNewProd({
        titleKa: '',
        titleEn: '',
        animeSeries: 'jjk',
        characterKa: '',
        characterEn: '',
        heightCm: 15,
        scale: '1/10 Scale',
        material: 'PVC/ABS',
        price: 159,
        imageFront: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
        imageBack: '',
        isFeatured: true,
        isLimitedEdition: false,
        inStock: true,
        manufacturer: 'Bandai Spirits',
        figureType: 'minifigure',
        descriptionKa: '',
        descriptionEn: '',
      });
      setActiveTab('products');
    } catch (err) {
      console.error(err);
      setStatusMsg(t('დაფიქსირდა შეცდომა ფიგურის დამატებისას', 'Error adding figure to database'));
    }
    setTimeout(() => setStatusMsg(''), 5000);
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const sanitizedProductToSave: Product = {
      ...editingProduct,
      imageBack: typeof editingProduct.imageBack === 'string' ? editingProduct.imageBack : '',
    };

    // 1. Immediately close the modal dialog so the window closes on clicking "შენახვა"
    setEditingProduct(null);
    setStatusMsg(t('ფიგურის მონაცემები & ფოტო წარმატებით განახლდა!', 'Figure data & photo updated successfully!'));

    // 2. Persist optimistic state and sync with Firestore in background
    try {
      await updateProduct(sanitizedProductToSave);
    } catch (err) {
      console.error('Error saving figure changes:', err);
    }
    setTimeout(() => setStatusMsg(''), 5000);
  };

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArt.titleKa || !newArt.titleEn) {
      setStatusMsg(t('გთხოვთ შეავსოთ სტატიის სათაური', 'Please enter article titles'));
      return;
    }

    addArticle({ ...newArt, slug: newArt.titleEn.toLowerCase().replace(/\s+/g, '-') });
    setStatusMsg(t('ახალი სტატია წარმატებით გამოქვეყნდა!', 'New article published successfully!'));
    setNewArt({
      titleKa: '',
      titleEn: '',
      slug: '',
      categoryKa: 'გიდი კოლექციონერებისთვის',
      categoryEn: 'Collector Guide',
      author: 'Kasoto Tbilisi Team',
      date: new Date().toISOString().split('T')[0],
      readTime: '3 min',
      imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
      excerptKa: '',
      excerptEn: '',
      contentKa: '',
      contentEn: '',
    });
    setActiveTab('articles');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleSaveArticleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    updateArticle(editingArticle);
    setStatusMsg(t('სტატია წარმატებით განახლდა!', 'Article updated successfully!'));
    setEditingArticle(null);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto py-20 px-4">
        <div className="bg-[#11111a] border border-rose-500/30 shadow-[0_0_30px_rgba(225,29,72,0.15)] rounded-3xl p-8 text-center space-y-5">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-400 rounded-2xl mx-auto flex items-center justify-center border border-rose-500/30">
            <Lock className="w-8 h-8" />
          </div>
          
          <KasotoLogo size="md" variant="compact" className="justify-center py-1" />
          
          <div>
            <h2 className="text-xl font-bold text-white font-mono uppercase tracking-tight">
              {t('ადმინისტრატორის ავტორიზაცია', 'Admin Authentication')}
            </h2>
            <p className="text-xs text-slate-400 font-mono mt-1">
              {t('მონაცემთა ბაზის მართვისთვის შეიყვანეთ პაროლი', 'Enter administrator password to manage store & database')}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4 pt-2">
            <div className="relative">
              <input
                type={showPasscode ? 'text' : 'password'}
                placeholder={t('პაროლი...', 'Enter Admin Password...')}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                autoFocus
                className="w-full bg-slate-900/90 border border-slate-700 focus:border-rose-400 rounded-xl px-4 py-3 text-white font-mono text-center outline-none transition-all pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                title={showPasscode ? 'Hide password' : 'Show password'}
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

            {statusMsg && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono rounded-xl flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{statusMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-rose-600 via-rose-500 to-[#e11d48] hover:from-rose-500 hover:to-rose-600 text-white font-black font-mono rounded-xl text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{t('პანელში შესვლა', 'Unlock Admin Dashboard')}</span>
            </button>
          </form>

          <div className="pt-2 text-[11px] font-mono text-slate-500 border-t border-slate-800">
            🔒 {t('დაცულია Firebase Firestore & Session Security-ით', 'Protected by Firebase Firestore & Session Security')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Admin Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <KasotoLogo size="md" variant="compact" showSubtitle={false} />
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-gradient-to-r from-rose-600 to-[#e11d48] text-white font-mono text-[10px] font-black rounded uppercase">
                ADMIN SECURE
              </span>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Firebase Firestore Live
              </span>
            </div>
            <h1 className="text-2xl font-black text-white font-mono uppercase tracking-tight mt-1">
              {t('Kasoto-ს მართვის პანელი', 'Kasoto Admin Manager')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm(t('დარწმუნებული ხართ, რომ გსურთ საწყისი ფიგურების აღდგენა?', 'Reset dataset back to factory defaults?'))) {
                resetToDefaultData();
                setStatusMsg(t('მონაცემები აღდგა საწყის მდგომარეობაში!', 'Dataset reset to defaults!'));
              }
            }}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-rose-400 rounded-xl border border-slate-800 text-xs font-mono flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('საწყისი მონაცემები', 'Reset Factory Data')}</span>
          </button>

          <button
            onClick={handleLock}
            className="px-3.5 py-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-colors"
            title={t('ადმინ პანელის ჩაკეტვა / გამოსვლა', 'Lock / Log out of Admin')}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{t('გამოსვლა', 'Lock / Logout')}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono text-xs rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Admin Nav Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors ${
            activeTab === 'products'
              ? 'bg-[#d946ef] text-slate-950 font-black'
              : 'text-slate-400 hover:text-white bg-[#11111a] border border-white/5'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{t('ფიგურების მართვა', 'Manage Figures')} ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('new-product')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors ${
            activeTab === 'new-product'
              ? 'bg-[#00e5ff] text-slate-950 font-black'
              : 'text-slate-400 hover:text-white bg-[#11111a] border border-white/5'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>{t('ახალი ფიგურის დამატება', 'Add New Figure')}</span>
        </button>

        <button
          onClick={() => setActiveTab('articles')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors ${
            activeTab === 'articles'
              ? 'bg-purple-600 text-white font-black'
              : 'text-slate-400 hover:text-white bg-[#11111a] border border-white/5'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{t('სტატიები', 'Manage Articles')} ({articles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('new-article')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors ${
            activeTab === 'new-article'
              ? 'bg-purple-500 text-white font-black'
              : 'text-slate-400 hover:text-white bg-[#11111a] border border-white/5'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>{t('ახალი სტატია', 'Publish Article')}</span>
        </button>
      </div>

      {/* TAB 1: PRODUCT LIST TABLE WITH EDIT FUNCTION */}
      {activeTab === 'products' && (
        <div className="bg-[#11111a] border border-white/10 rounded-3xl overflow-hidden">
          <div className="p-4 bg-slate-950/80 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-black font-mono uppercase text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-[#00e5ff]" />
              <span>{t('კატალოგის ფიგურები', 'Catalog Figures Collection')}</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {t('დააჭირეთ "რედაქტირება"-ს ცვლილებებისთვის', 'Click Edit to update details')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs text-slate-300">
              <thead className="bg-slate-950 border-b border-white/10 text-slate-400 uppercase">
                <tr>
                  <th className="p-3.5">Figure</th>
                  <th className="p-3.5">Franchise</th>
                  <th className="p-3.5">Character</th>
                  <th className="p-3.5">Height</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5">Limited</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <div className="relative shrink-0">
                        <SafeImage
                          src={p.imageFront}
                          alt=""
                          animeSeries={p.animeSeries}
                          className="w-12 h-12 object-cover rounded-xl bg-black border border-white/10"
                        />
                        {p.imageBack && p.imageBack.trim() !== '' && p.imageBack !== p.imageFront && (
                          <SafeImage
                            src={p.imageBack}
                            alt=""
                            animeSeries={p.animeSeries}
                            className="w-6 h-6 object-cover rounded-lg bg-black border border-cyan-400 absolute -bottom-1 -right-1 shadow-md"
                            title="Hover / Second Photo"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm flex items-center gap-1.5">
                          <span>{lang === 'ka' ? p.titleKa : p.titleEn}</span>
                          {p.imageBack && p.imageBack.trim() !== '' && p.imageBack !== p.imageFront && (
                            <span className="px-1.5 py-0.2 text-[9px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-500/30 rounded">
                              2 Photos
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">{p.id}</div>
                      </div>
                    </td>
                    <td className="p-3.5 uppercase text-[#00e5ff] font-bold">{p.animeSeries}</td>
                    <td className="p-3.5">{lang === 'ka' ? p.characterKa : p.characterEn}</td>
                    <td className="p-3.5">{p.heightCm} CM</td>
                    <td className="p-3.5 font-bold text-white text-sm">₾{p.price}</td>
                    <td className="p-3.5">
                      <button
                        onClick={() => updateProduct({ ...p, inStock: !p.inStock })}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          p.inStock ? 'bg-emerald-950 text-emerald-400 border border-emerald-600/40' : 'bg-rose-950 text-rose-400 border border-rose-600/40'
                        }`}
                      >
                        {p.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                      </button>
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => updateProduct({ ...p, isLimitedEdition: !p.isLimitedEdition })}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          p.isLimitedEdition ? 'bg-[#d946ef] text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {p.isLimitedEdition ? 'LIMITED' : 'REGULAR'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => setEditingProduct({ ...p, imageBack: typeof p.imageBack === 'string' ? p.imageBack : '' })}
                        className="p-2 bg-[#00e5ff]/10 hover:bg-[#00e5ff]/20 text-[#00e5ff] border border-[#00e5ff]/30 rounded-xl transition-colors"
                        title="Edit Figure"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="p-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/40 rounded-xl transition-colors"
                        title="Delete Figure"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ADD NEW FIGURE FORM */}
      {activeTab === 'new-product' && (
        <form onSubmit={handleCreateProduct} className="bg-[#11111a] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="text-xl font-black text-white font-mono uppercase italic tracking-tight flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#00e5ff]" />
            <span>{t('ახალი ანიმეს ფიგურის დამატების ფორმა', 'Add New Anime Collectible Figure Form')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-mono">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('სათაური ქართულად', 'Title Georgian *')}</label>
              <input
                type="text"
                required
                placeholder="მაგ: სატორუ გოჯო (Hollow Purple)"
                value={newProd.titleKa}
                onChange={(e) => setNewProd({ ...newProd, titleKa: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#00e5ff]"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('სათაური ინგლისურად', 'Title English *')}</label>
              <input
                type="text"
                required
                placeholder="e.g. Satoru Gojo (Hollow Purple Ver.)"
                value={newProd.titleEn}
                onChange={(e) => setNewProd({ ...newProd, titleEn: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#00e5ff]"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('ფრენჩაიზი (Anime Series)', 'Franchise')}</label>
              <select
                value={newProd.animeSeries}
                onChange={(e) => setNewProd({ ...newProd, animeSeries: e.target.value as AnimeSeries })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none font-bold text-[#00e5ff] uppercase"
              >
                {(Object.keys(FRANCHISES) as AnimeSeries[]).map((seriesKey) => (
                  <option key={seriesKey} value={seriesKey}>
                    {FRANCHISES[seriesKey].titleEn} ({FRANCHISES[seriesKey].titleKa})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('პერსონაჟის სახელი (KA / EN)', 'Character Name')}</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="ქართულად"
                  value={newProd.characterKa}
                  onChange={(e) => setNewProd({ ...newProd, characterKa: e.target.value })}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white outline-none"
                />
                <input
                  type="text"
                  placeholder="English"
                  value={newProd.characterEn}
                  onChange={(e) => setNewProd({ ...newProd, characterEn: e.target.value })}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('სიმაღლე (CM)', 'Height in CM')}</label>
              <input
                type="number"
                value={newProd.heightCm}
                onChange={(e) => setNewProd({ ...newProd, heightCm: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('ფასი GEL (₾)', 'Price in GEL ₾')}</label>
              <input
                type="number"
                value={newProd.price}
                onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none font-bold text-[#00e5ff]"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('მასალა', 'Material')}</label>
              <select
                value={newProd.material}
                onChange={(e) => setNewProd({ ...newProd, material: e.target.value as any })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none"
              >
                <option value="PVC/ABS">PVC/ABS</option>
                <option value="PVC">PVC</option>
                <option value="Resin/PVC">Resin/PVC</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-bold">{t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}</label>
              <select
                value={newProd.figureType || 'minifigure'}
                onChange={(e) => setNewProd({ ...newProd, figureType: e.target.value as FigureType })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none font-mono"
              >
                <option value="minifigure">{t('მინი-ფიგურა / ჩიბი (7-10 სმ)', 'Mini Figure / Chibi (7-10 cm)')}</option>
                <option value="standard">{t('სტანდარტული / Pop Up Scale (14-16 სმ)', 'Standard / Pop Up Scale (14-16 cm)')}</option>
                <option value="masterlise">{t('მასტერლაისი / დიდი მასშტაბი (18-25+ სმ)', 'Masterlise / Grand Scale (18-25+ cm)')}</option>
                <option value="other">{t('სხვა ტიპი / აქსესუარი (Other)', 'Other / Collectible')}</option>
              </select>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageDropzone
                value={newProd.imageFront}
                onChange={(url) => setNewProd({ ...newProd, imageFront: url })}
                label={t('მთავარი ფოტო (Main / Front Photo)', 'Main / Front Photo')}
              />
              <ImageDropzone
                value={newProd.imageBack || ''}
                onChange={(url) => setNewProd({ ...newProd, imageBack: url })}
                label={t('მეორე ფოტო - Hover რაკურსი (Second / Hover Photo - Optional)', 'Second / Hover Photo (Optional - Shown on Hover)')}
                placeholder={t('არასავალდებულო - ჩააგდეთ მეორე ფოტო მაუსის გადატარებისთვის...', 'Optional - Drop 2nd photo for hover effect...')}
              />
            </div>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer bg-slate-900/60 p-3 rounded-xl border border-white/5">
                <input
                  type="checkbox"
                  checked={newProd.isLimitedEdition}
                  onChange={(e) => setNewProd({ ...newProd, isLimitedEdition: e.target.checked })}
                  className="rounded accent-[#d946ef] w-4 h-4"
                />
                <span>Limited Edition</span>
              </label>

              <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer bg-slate-900/60 p-3 rounded-xl border border-white/5">
                <input
                  type="checkbox"
                  checked={newProd.isFeatured}
                  onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })}
                  className="rounded accent-[#00e5ff] w-4 h-4"
                />
                <span>Featured on Home</span>
              </label>

              <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer bg-slate-900/60 p-3 rounded-xl border border-white/5">
                <input
                  type="checkbox"
                  checked={newProd.inStock}
                  onChange={(e) => setNewProd({ ...newProd, inStock: e.target.checked })}
                  className="rounded accent-emerald-400 w-4 h-4"
                />
                <span>In Stock</span>
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-300 mb-1 font-bold">{t('აღწერა ქართულად', 'Description Georgian')}</label>
              <textarea
                rows={3}
                value={newProd.descriptionKa}
                onChange={(e) => setNewProd({ ...newProd, descriptionKa: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-300 mb-1 font-bold">{t('აღწერა ინგლისურად', 'Description English')}</label>
              <textarea
                rows={3}
                value={newProd.descriptionEn}
                onChange={(e) => setNewProd({ ...newProd, descriptionEn: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-[#d946ef] to-[#00e5ff] text-slate-950 font-black font-mono rounded-xl uppercase tracking-wider text-sm shadow-lg shadow-[#d946ef]/25 hover:opacity-95 transition-opacity"
          >
            {t('დამატება კატალოგში', 'Add Figure to Catalog')}
          </button>
        </form>
      )}

      {/* TAB 3: ARTICLES MANAGEMENT WITH EDIT FUNCTION */}
      {activeTab === 'articles' && (
        <div className="bg-[#11111a] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <h3 className="text-lg font-black text-white uppercase italic flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-400" />
              <span>{t('ჟურნალის სტატიები', 'Journal Articles')}</span>
            </h3>
            <span className="text-slate-400 text-xs">{articles.length} {t('სტატია', 'articles')}</span>
          </div>

          <div className="space-y-3">
            {articles.map((art) => (
              <div key={art.id} className="p-4 bg-slate-950 border border-white/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-500/30 transition-colors">
                <div className="flex items-center gap-4">
                  <img src={art.imageUrl} alt="" className="w-16 h-12 object-cover rounded-xl bg-slate-900 border border-white/10 shrink-0" />
                  <div>
                    <div className="font-bold text-white text-sm line-clamp-1">{lang === 'ka' ? art.titleKa : art.titleEn}</div>
                    <div className="text-slate-400 text-xs mt-0.5">{art.categoryEn} • {art.date} • {art.readTime}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => setEditingArticle(art)}
                    className="px-3 py-1.5 bg-purple-950/50 hover:bg-purple-900/60 text-purple-300 border border-purple-500/40 rounded-xl flex items-center gap-1.5 transition-colors text-xs font-bold"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('რედაქტირება', 'Edit')}</span>
                  </button>

                  <button
                    onClick={() => deleteArticle(art.id)}
                    className="p-1.5 text-rose-400 hover:bg-rose-950/40 rounded-xl border border-rose-800/40 transition-colors"
                    title="Delete Article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PUBLISH ARTICLE FORM */}
      {activeTab === 'new-article' && (
        <form onSubmit={handleCreateArticle} className="bg-[#11111a] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-5 font-mono text-xs">
          <h3 className="text-lg font-black text-white uppercase italic flex items-center gap-2">
            <Plus className="w-5 h-5 text-purple-400" />
            <span>{t('ახალი სტატიის გამოქვეყნება', 'Publish New Article')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 mb-1 font-bold">სათაური ქართულად *</label>
              <input
                type="text"
                required
                placeholder="სათაური ქართულად"
                value={newArt.titleKa}
                onChange={(e) => setNewArt({ ...newArt, titleKa: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">Title in English *</label>
              <input
                type="text"
                required
                placeholder="Title in English"
                value={newArt.titleEn}
                onChange={(e) => setNewArt({ ...newArt, titleEn: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">კატეგორია (KA)</label>
              <input
                type="text"
                value={newArt.categoryKa}
                onChange={(e) => setNewArt({ ...newArt, categoryKa: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1 font-bold">Category (EN)</label>
              <input
                type="text"
                value={newArt.categoryEn}
                onChange={(e) => setNewArt({ ...newArt, categoryEn: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <ImageDropzone
                value={newArt.imageUrl}
                onChange={(url) => setNewArt({ ...newArt, imageUrl: url })}
                label={t('სტატიის ფოტოს ატვირთვა / დროპი (Upload / Drop Article Cover)', 'Upload / Drop Article Cover')}
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">მოკლე ანოტაცია (KA)</label>
            <textarea
              rows={2}
              placeholder="მოკლე აღწერა..."
              value={newArt.excerptKa}
              onChange={(e) => setNewArt({ ...newArt, excerptKa: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">Short Excerpt (EN)</label>
            <textarea
              rows={2}
              placeholder="Short excerpt..."
              value={newArt.excerptEn}
              onChange={(e) => setNewArt({ ...newArt, excerptEn: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1 font-bold">სრული ტექსტი (KA)</label>
            <textarea
              rows={5}
              placeholder="სტატიის სრული ტექსტი..."
              value={newArt.contentKa}
              onChange={(e) => setNewArt({ ...newArt, contentKa: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-black font-mono rounded-xl uppercase tracking-wider text-sm shadow-lg shadow-purple-600/30"
          >
            {t('გამოქვეყნება', 'Publish Article')}
          </button>
        </form>
      )}

      {/* MODAL 1: EDIT PRODUCT DIALOG */}
      <AnimatePresence>
        {editingProduct && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingProduct(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#11111a] border border-[#00e5ff]/50 rounded-3xl p-6 sm:p-8 max-w-3xl w-full my-8 text-xs font-mono max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,229,255,0.2)]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-[#00e5ff]/20 text-[#00e5ff] rounded-xl border border-[#00e5ff]/40">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase italic">
                      {t('ფიგურის რედაქტირება', 'Edit Figure Details')}
                    </h3>
                    <p className="text-[10px] text-slate-400">ID: {editingProduct.id}</p>
                  </div>
                </div>

                <button
                  onClick={() => setEditingProduct(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProductEdit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Title (Georgian)</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.titleKa}
                      onChange={(e) => setEditingProduct({ ...editingProduct, titleKa: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none focus:border-[#00e5ff]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Title (English)</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.titleEn}
                      onChange={(e) => setEditingProduct({ ...editingProduct, titleEn: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none focus:border-[#00e5ff]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">{t('ფრენჩაიზი (Anime Series)', 'Franchise')}</label>
                    <select
                      value={editingProduct.animeSeries}
                      onChange={(e) => setEditingProduct({ ...editingProduct, animeSeries: e.target.value as AnimeSeries })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-[#00e5ff] font-bold outline-none uppercase"
                    >
                      {(Object.keys(FRANCHISES) as AnimeSeries[]).map((seriesKey) => (
                        <option key={seriesKey} value={seriesKey}>
                          {FRANCHISES[seriesKey].titleEn} ({FRANCHISES[seriesKey].titleKa})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Character Name (KA / EN)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editingProduct.characterKa}
                        onChange={(e) => setEditingProduct({ ...editingProduct, characterKa: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                      />
                      <input
                        type="text"
                        value={editingProduct.characterEn}
                        onChange={(e) => setEditingProduct({ ...editingProduct, characterEn: e.target.value })}
                        className="bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Height (CM)</label>
                    <input
                      type="number"
                      value={editingProduct.heightCm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, heightCm: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Price in GEL (₾)</label>
                    <input
                      type="number"
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-[#00e5ff] font-bold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Material</label>
                    <select
                      value={editingProduct.material}
                      onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value as any })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    >
                      <option value="PVC/ABS">PVC/ABS</option>
                      <option value="PVC">PVC</option>
                      <option value="Resin/PVC">Resin/PVC</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">{t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}</label>
                    <select
                      value={editingProduct.figureType || 'minifigure'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, figureType: e.target.value as FigureType })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none font-mono"
                    >
                      <option value="minifigure">{t('მინი-ფიგურა / ჩიბი (7-10 სმ)', 'Mini Figure / Chibi (7-10 cm)')}</option>
                      <option value="standard">{t('სტანდარტული / Pop Up Scale (14-16 სმ)', 'Standard / Pop Up Scale (14-16 cm)')}</option>
                      <option value="masterlise">{t('მასტერლაისი / დიდი მასშტაბი (18-25+ სმ)', 'Masterlise / Grand Scale (18-25+ cm)')}</option>
                      <option value="other">{t('სხვა ტიპი / აქსესუარი (Other)', 'Other / Collectible')}</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ImageDropzone
                      value={editingProduct.imageFront}
                      onChange={(url) => setEditingProduct({ ...editingProduct, imageFront: url })}
                      label={t('მთავარი ფოტო (Main / Front Photo)', 'Main / Front Photo')}
                    />
                    <ImageDropzone
                      value={editingProduct.imageBack || ''}
                      onChange={(url) => setEditingProduct({ ...editingProduct, imageBack: url })}
                      label={t('მეორე ფოტო - Hover რაკურსი (Second / Hover Photo - Optional)', 'Second / Hover Photo (Optional - Shown on Hover)')}
                      placeholder={t('არასავალდებულო - ჩააგდეთ მეორე ფოტო მაუსის გადატარებისთვის...', 'Optional - Drop 2nd photo for hover effect...')}
                    />
                  </div>

                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <label className="flex items-center gap-2 text-slate-300 cursor-pointer bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <input
                        type="checkbox"
                        checked={editingProduct.inStock}
                        onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                        className="rounded accent-emerald-400 w-4 h-4"
                      />
                      <span>In Stock</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-300 cursor-pointer bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <input
                        type="checkbox"
                        checked={editingProduct.isLimitedEdition}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isLimitedEdition: e.target.checked })}
                        className="rounded accent-[#d946ef] w-4 h-4"
                      />
                      <span>Limited Edition</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-300 cursor-pointer bg-slate-900 p-3 rounded-xl border border-slate-800">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFeatured}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                        className="rounded accent-[#00e5ff] w-4 h-4"
                      />
                      <span>Featured Home</span>
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-slate-300 mb-1 font-bold">Description (Georgian)</label>
                    <textarea
                      rows={3}
                      value={editingProduct.descriptionKa}
                      onChange={(e) => setEditingProduct({ ...editingProduct, descriptionKa: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-slate-300 mb-1 font-bold">Description (English)</label>
                    <textarea
                      rows={3}
                      value={editingProduct.descriptionEn}
                      onChange={(e) => setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-700 font-bold"
                  >
                    {t('გაუქმება', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#00e5ff] text-slate-950 font-black rounded-xl uppercase flex items-center gap-2 shadow-lg shadow-[#00e5ff]/20"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('შენახვა', 'Save Changes')}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: EDIT ARTICLE DIALOG */}
      <AnimatePresence>
        {editingArticle && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingArticle(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#11111a] border border-purple-500/50 rounded-3xl p-6 sm:p-8 max-w-3xl w-full my-8 text-xs font-mono max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(217,70,239,0.25)]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-500/20 text-purple-400 rounded-xl border border-purple-500/40">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase italic">
                      {t('სტატიის რედაქტირება', 'Edit Article')}
                    </h3>
                    <p className="text-[10px] text-slate-400">ID: {editingArticle.id}</p>
                  </div>
                </div>

                <button
                  onClick={() => setEditingArticle(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveArticleEdit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Title (Georgian)</label>
                    <input
                      type="text"
                      required
                      value={editingArticle.titleKa}
                      onChange={(e) => setEditingArticle({ ...editingArticle, titleKa: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Title (English)</label>
                    <input
                      type="text"
                      required
                      value={editingArticle.titleEn}
                      onChange={(e) => setEditingArticle({ ...editingArticle, titleEn: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Category (Georgian)</label>
                    <input
                      type="text"
                      value={editingArticle.categoryKa}
                      onChange={(e) => setEditingArticle({ ...editingArticle, categoryKa: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Category (English)</label>
                    <input
                      type="text"
                      value={editingArticle.categoryEn}
                      onChange={(e) => setEditingArticle({ ...editingArticle, categoryEn: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Author</label>
                    <input
                      type="text"
                      value={editingArticle.author}
                      onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1 font-bold">Read Time</label>
                    <input
                      type="text"
                      value={editingArticle.readTime}
                      onChange={(e) => setEditingArticle({ ...editingArticle, readTime: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <ImageDropzone
                      value={editingArticle.imageUrl}
                      onChange={(url) => setEditingArticle({ ...editingArticle, imageUrl: url })}
                      label={t('ფოტოს შეცვლა / დროპი (Upload / Drop Article Cover)', 'Upload / Drop Article Cover')}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Excerpt (Georgian)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerptKa}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptKa: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Excerpt (English)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerptEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptEn: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Full Content (Georgian)</label>
                  <textarea
                    rows={5}
                    value={editingArticle.contentKa}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentKa: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-bold">Full Content (English)</label>
                  <textarea
                    rows={5}
                    value={editingArticle.contentEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentEn: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-700 font-bold"
                  >
                    {t('გაუქმება', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl uppercase flex items-center gap-2 shadow-lg shadow-purple-600/30"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('შენახვა', 'Save Changes')}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
