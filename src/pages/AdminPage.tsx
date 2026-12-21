import React, { useState, useEffect } from 'react';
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
  MessageSquare,
  Instagram,
  Clock,
  User,
  ExternalLink,
  Database,
  Download,
  UploadCloud,
  RefreshCw,
  HardDrive,
  Search,
  FileUp,
} from 'lucide-react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { Product, AnimeSeries, Article, FigureType, AdminMessage } from '../types';
import { FRANCHISES, FIGURE_TYPES } from '../data/initialData';
import { KasotoLogo } from '../components/KasotoLogo';
import { ImageDropzone } from '../components/ImageDropzone';
import { SafeImage } from '../components/SafeImage';
import {
  scanDeviceForRecoverableProducts,
  exportProductsBackupFile,
  parseBackupFile,
} from '../lib/storageCache';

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
    restoreBackup,
    syncRecoveredProducts,
    addArticle,
    updateArticle,
    deleteArticle,
  } = useProducts();

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('kasoto_admin_auth') === 'true';
  });
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'new-product' | 'articles' | 'new-article' | 'messages' | 'backup-recovery'>('products');

  // Recovery & Backup states
  const [isScanningDevice, setIsScanningDevice] = useState(false);
  const [recoveredScanResults, setRecoveredScanResults] = useState<{
    recoveredProducts: Product[];
    sourcesFound: string[];
  } | null>(null);
  const [isSyncingRecovered, setIsSyncingRecovered] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [backupFileSelected, setBackupFileSelected] = useState<File | null>(null);
  const [parsedBackupCount, setParsedBackupCount] = useState<number | null>(null);
  const [parsedBackupProducts, setParsedBackupProducts] = useState<Product[] | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [saveProductError, setSaveProductError] = useState<string | null>(null);

  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!isUnlocked) return;
    setLoadingMessages(true);
    try {
      const unsub = onSnapshot(
        collection(db, 'messages'),
        (snap) => {
          const list: AdminMessage[] = [];
          snap.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...(docSnap.data() as Omit<AdminMessage, 'id'>) });
          });
          const local: AdminMessage[] = JSON.parse(localStorage.getItem('kasoto_saved_messages') || '[]');
          const combined = [...list];
          for (const loc of local) {
            if (!combined.some((m) => m.id === loc.id)) {
              combined.push(loc);
            }
          }
          combined.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
          setMessages(combined);
          setLoadingMessages(false);
        },
        (err) => {
          console.warn('Firestore messages listener notice:', err);
          const local: AdminMessage[] = JSON.parse(localStorage.getItem('kasoto_saved_messages') || '[]');
          setMessages(local);
          setLoadingMessages(false);
        }
      );
      return () => unsub();
    } catch (err) {
      console.warn('Firestore listener fallback:', err);
      const local: AdminMessage[] = JSON.parse(localStorage.getItem('kasoto_saved_messages') || '[]');
      setMessages(local);
      setLoadingMessages(false);
    }
  }, [isUnlocked]);

  const handleToggleMessageStatus = async (msgId: string, currentStatus?: string) => {
    const nextStatus = currentStatus === 'read' ? 'unread' : 'read';
    try {
      await updateDoc(doc(db, 'messages', msgId), { status: nextStatus });
    } catch {
      // Local fallback
    }
    const updated = messages.map((m) => (m.id === msgId ? { ...m, status: nextStatus as 'read' | 'unread' } : m));
    setMessages(updated);
    localStorage.setItem('kasoto_saved_messages', JSON.stringify(updated));
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!confirm(t('დარწმუნებული ხართ, რომ გსურთ ამ შეტყობინების წაშლა?', 'Delete this inquiry message?'))) return;
    try {
      await deleteDoc(doc(db, 'messages', msgId));
    } catch {
      // Local fallback
    }
    const updated = messages.filter((m) => m.id !== msgId);
    setMessages(updated);
    localStorage.setItem('kasoto_saved_messages', JSON.stringify(updated));
    setStatusMsg(t('შეტყობინება წარმატებით წაიშალა', 'Message deleted successfully'));
    setTimeout(() => setStatusMsg(''), 3000);
  };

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
    originalPrice: 159,
    onSale: false,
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
    if (newProd.onSale && (!newProd.price || newProd.price >= newProd.originalPrice)) {
      setStatusMsg(t('გასაყიდი ფასი უნდა იყოს ჩვეულებრივ ფასზე ნაკლები', 'Sale price must be lower than the regular price'));
      return;
    }

    try {
      await addProduct({
        ...newProd,
        price: newProd.onSale ? newProd.price : newProd.originalPrice,
        originalPrice: newProd.originalPrice,
      });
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
        originalPrice: 159,
        onSale: false,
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
    setIsSavingProduct(true);
    setSaveProductError(null);

    const sanitizedProductToSave: Product = {
      ...editingProduct,
      price: editingProduct.onSale ? editingProduct.price : (editingProduct.originalPrice || editingProduct.price),
      originalPrice: editingProduct.originalPrice || editingProduct.price,
      imageBack: typeof editingProduct.imageBack === 'string' ? editingProduct.imageBack : '',
    };
    if (sanitizedProductToSave.onSale && (!sanitizedProductToSave.price || sanitizedProductToSave.price >= (sanitizedProductToSave.originalPrice || 0))) {
      setSaveProductError(t('გასაყიდი ფასი უნდა იყოს ჩვეულებრივ ფასზე ნაკლები', 'Sale price must be lower than the regular price'));
      setIsSavingProduct(false);
      return;
    }

    try {
      await updateProduct(sanitizedProductToSave);
      setIsSavingProduct(false);
      setEditingProduct(null);
      setStatusMsg(t('ფიგურის მონაცემები & ფოტო წარმატებით შეინახა ღრუბელში (Firestore Live)!', 'Figure data & photo successfully saved to Cloud Firestore!'));
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err: any) {
      console.error('Error saving figure changes:', err);
      setIsSavingProduct(false);
      setSaveProductError(t('შეცდომა ღრუბელში შენახვისას: ' + (err?.message || 'გადაამოწმეთ ინტერნეტი ან ფოტოს ზომა'), 'Cloud save error: ' + (err?.message || 'Check network or image size')));
    }
  };

  const handleScanDevice = async () => {
    setIsScanningDevice(true);
    try {
      const results = await scanDeviceForRecoverableProducts();
      setRecoveredScanResults(results);
    } catch (err) {
      console.error('Error scanning device for lost photos:', err);
    } finally {
      setIsScanningDevice(false);
    }
  };

  const handleSyncRecoveredToCloud = async () => {
    if (!recoveredScanResults || recoveredScanResults.recoveredProducts.length === 0) return;
    setIsSyncingRecovered(true);
    try {
      const res = await syncRecoveredProducts(recoveredScanResults.recoveredProducts);
      setStatusMsg(
        t(
          `წარმატებით აღდგა და აიტვირთა ${res.success} ფიგურა ღრუბელში!`,
          `Successfully recovered and synced ${res.success} products to Cloud!`
        )
      );
      setTimeout(() => setStatusMsg(''), 6000);
    } catch (err: any) {
      console.error('Error syncing recovered products to cloud:', err);
      alert(t('შეცდომა ღრუბელში ატვირთვისას: ', 'Error syncing to cloud: ') + (err?.message || ''));
    } finally {
      setIsSyncingRecovered(false);
    }
  };

  const handleBackupFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupFileSelected(file);
    try {
      const parsed = await parseBackupFile(file);
      setParsedBackupProducts(parsed);
      setParsedBackupCount(parsed.length);
    } catch (err: any) {
      alert(t('არასწორი ფაილი: ', 'Invalid backup file: ') + (err?.message || ''));
      setBackupFileSelected(null);
      setParsedBackupProducts(null);
      setParsedBackupCount(null);
    }
  };

  const handleApplyRestoreBackup = async () => {
    if (!parsedBackupProducts || parsedBackupProducts.length === 0) return;
    if (!confirm(t(`ნამდვილად გსურთ ${parsedBackupProducts.length} ფიგურის აღდგენა სარეზერვო ასლიდან?`, `Are you sure you want to restore ${parsedBackupProducts.length} products from backup?`))) {
      return;
    }
    setIsRestoringBackup(true);
    try {
      await restoreBackup(parsedBackupProducts);
      setStatusMsg(t('სარეზერვო ასლი წარმატებით აღდგა და სინქრონიზდა ღრუბელთან!', 'Backup successfully restored and synced to cloud!'));
      setBackupFileSelected(null);
      setParsedBackupProducts(null);
      setParsedBackupCount(null);
      setTimeout(() => setStatusMsg(''), 6000);
    } catch (err: any) {
      console.error('Error restoring backup:', err);
      alert(t('აღდგენის შეცდომა: ', 'Restore error: ') + (err?.message || ''));
    } finally {
      setIsRestoringBackup(false);
    }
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
        <div className="bg-white border border-slate-300 shadow-xl rounded-3xl p-8 text-center space-y-5">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl mx-auto flex items-center justify-center border border-rose-300">
            <Lock className="w-8 h-8" />
          </div>
          
          <KasotoLogo size="md" variant="compact" className="justify-center py-1" />
          
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-mono uppercase tracking-tight">
              {t('ადმინისტრატორის ავტორიზაცია', 'Admin Authentication')}
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-1">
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
                className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 focus:bg-white rounded-xl px-4 py-3 text-slate-900 font-mono text-center outline-none transition-all pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                title={showPasscode ? 'Hide password' : 'Show password'}
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

            {statusMsg && (
              <div className="p-2.5 bg-rose-50 border border-rose-300 text-rose-600 text-xs font-mono rounded-xl flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{statusMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black font-mono rounded-xl text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{t('პანელში შესვლა', 'Unlock Admin Dashboard')}</span>
            </button>
          </form>

          <div className="pt-2 text-[11px] font-mono text-slate-500 border-t border-slate-200">
            🔒 {t('დაცულია Firebase Firestore & Session Security-ით', 'Protected by Firebase Firestore & Session Security')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Admin Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-300">
        <div className="flex items-center gap-4">
          <KasotoLogo size="md" variant="compact" showSubtitle={false} />
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-rose-600 text-white font-mono text-[10px] font-black rounded uppercase">
                ADMIN SECURE
              </span>
              <span className="text-xs font-mono text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Firebase Firestore Live
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 font-mono uppercase tracking-tight mt-1">
              {t('Kasoto-ს მართვის პანელი', 'Kasoto Admin Manager')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportProductsBackupFile(products);
              setStatusMsg(t('სრული სარეზერვო ასლი (JSON) წარმატებით ჩამოიტვირთა!', 'Full backup JSON file downloaded successfully!'));
              setTimeout(() => setStatusMsg(''), 5000);
            }}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl border border-emerald-300 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title={t('ყველა ფიგურისა და ფოტოს შენახვა JSON ფაილად', 'Export all products & photos as backup file')}
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t('სარეზერვო ასლი (JSON)', 'Export Backup')}</span>
          </button>

          <button
            onClick={() => {
              if (
                confirm(
                  t(
                    'გაფრთხილება: საწყის მონაცემებზე დაბრუნება წაშლის ყველა ატვირთულ ფოტოს. გსურთ ჯერ ჩამოტვირთოთ სარეზერვო ასლი?',
                    'Warning: Resetting to defaults will overwrite all custom uploaded photos. Download a backup first?'
                  )
                )
              ) {
                exportProductsBackupFile(products);
              }
              if (
                confirm(
                  t(
                    'ნამდვილად გსურთ ქარხნულ მონაცემებზე გადატვირთვა?',
                    'Are you sure you want to reset Firestore database back to factory defaults?'
                  )
                )
              ) {
                resetToDefaultData();
                setStatusMsg(t('მონაცემები აღდგა საწყის მდგომარეობაში!', 'Dataset reset to defaults!'));
                setTimeout(() => setStatusMsg(''), 5000);
              }
            }}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-300 hover:border-slate-800 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title={t('მონაცემების გადატვირთვა საწყის მდგომარეობაში', 'Reset dataset back to factory defaults')}
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>{t('საწყისი მონაცემები', 'Reset Defaults')}</span>
          </button>

          <button
            onClick={handleLock}
            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-300 hover:border-rose-400 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            title={t('ადმინ პანელის ჩაკეტვა / გამოსვლა', 'Lock / Log out of Admin')}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{t('გამოსვლა', 'Lock / Logout')}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs rounded-xl flex items-center gap-2 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Admin Nav Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'products'
              ? 'bg-slate-900 text-white font-black shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:border-slate-800 bg-white border border-slate-300 shadow-2xs'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{t('ფიგურების მართვა', 'Manage Figures')} ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('new-product')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'new-product'
              ? 'bg-cyan-600 text-white font-black shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:border-slate-800 bg-white border border-slate-300 shadow-2xs'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>{t('ახალი ფიგურის დამატება', 'Add New Figure')}</span>
        </button>

        <button
          onClick={() => setActiveTab('backup-recovery')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'backup-recovery'
              ? 'bg-amber-500 text-white font-black shadow-sm'
              : 'text-amber-800 hover:text-amber-950 hover:border-amber-400 bg-amber-50/60 border border-amber-300 shadow-2xs'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>{t('სარეზერვო ასლი & აღდგენა', 'Backup & Recovery')}</span>
        </button>

        <button
          onClick={() => setActiveTab('articles')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'articles'
              ? 'bg-purple-600 text-white font-black shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:border-slate-800 bg-white border border-slate-300 shadow-2xs'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{t('სტატიები', 'Manage Articles')} ({articles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('new-article')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'new-article'
              ? 'bg-purple-500 text-white font-black shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:border-slate-800 bg-white border border-slate-300 shadow-2xs'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>{t('ახალი სტატია', 'Publish Article')}</span>
        </button>

        <button
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors cursor-pointer relative ${
            activeTab === 'messages'
              ? 'bg-rose-600 text-white font-black shadow-sm'
              : 'text-slate-700 hover:text-slate-900 hover:border-slate-800 bg-white border border-slate-300 shadow-2xs'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>{t('შეტყობინებები', 'Inquiries')} ({messages.length})</span>
          {messages.filter((m) => m.status !== 'read').length > 0 && (
            <span className="px-1.5 py-0.5 bg-rose-500 text-white font-bold text-[10px] rounded-full leading-none">
              {messages.filter((m) => m.status !== 'read').length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: PRODUCT LIST TABLE WITH EDIT FUNCTION */}
      {activeTab === 'products' && (
        <div className="bg-white border border-slate-300 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-50 border-b border-slate-300 flex items-center justify-between">
            <h3 className="text-sm font-black font-mono uppercase text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-cyan-600" />
              <span>{t('კატალოგის ფიგურები', 'Catalog Figures Collection')}</span>
            </h3>
            <span className="text-xs font-mono text-slate-500">
              {t('დააჭირეთ "რედაქტირება"-ს ცვლილებებისთვის', 'Click Edit to update details')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs text-slate-700">
              <thead className="bg-slate-50/80 border-b border-slate-300 text-slate-700 uppercase font-bold">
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
              <tbody className="divide-y divide-slate-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <div className="relative shrink-0">
                        <SafeImage
                          src={p.imageFront}
                          alt={lang === 'ka' ? p.titleKa : p.titleEn}
                          animeSeries={p.animeSeries}
                          className="w-12 h-12 object-cover rounded-xl bg-slate-100 border border-slate-300"
                        />
                        {p.imageBack && p.imageBack.trim() !== '' && p.imageBack !== p.imageFront && (
                          <SafeImage
                            src={p.imageBack}
                            alt={`${lang === 'ka' ? p.titleKa : p.titleEn} — back`}
                            animeSeries={p.animeSeries}
                            className="w-6 h-6 object-cover rounded-lg bg-slate-100 border border-cyan-400 absolute -bottom-1 -right-1 shadow-md"
                            title="Hover / Second Photo"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{lang === 'ka' ? p.titleKa : p.titleEn}</span>
                          {p.imageBack && p.imageBack.trim() !== '' && p.imageBack !== p.imageFront && (
                            <span className="px-1.5 py-0.2 text-[9px] font-mono bg-cyan-50 text-cyan-700 border border-cyan-200 rounded">
                              2 Photos
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">{p.id}</div>
                      </div>
                    </td>
                    <td className="p-3.5 uppercase text-cyan-600 font-bold">{p.animeSeries}</td>
                    <td className="p-3.5">{lang === 'ka' ? p.characterKa : p.characterEn}</td>
                    <td className="p-3.5">{p.heightCm} CM</td>
                    <td className="p-3.5 font-bold text-slate-900 text-sm">₾{p.price}</td>
                    <td className="p-3.5">
                      <button
                        onClick={() => updateProduct({ ...p, inStock: !p.inStock })}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                          p.inStock ? 'bg-emerald-50 text-emerald-700 border border-emerald-300' : 'bg-rose-50 text-rose-600 border border-rose-200'
                        }`}
                      >
                        {p.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                      </button>
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => updateProduct({ ...p, isLimitedEdition: !p.isLimitedEdition })}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                          p.isLimitedEdition ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {p.isLimitedEdition ? 'LIMITED' : 'REGULAR'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => setEditingProduct({ ...p, imageBack: typeof p.imageBack === 'string' ? p.imageBack : '' })}
                        className="p-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border border-cyan-200 rounded-xl transition-colors cursor-pointer"
                        title="Edit Figure"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl transition-colors cursor-pointer"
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
        <form onSubmit={handleCreateProduct} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 font-mono uppercase italic tracking-tight flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-600" />
            <span>{t('ახალი ანიმეს ფიგურის დამატების ფორმა', 'Add New Anime Collectible Figure Form')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-mono">
            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('სათაური ქართულად', 'Title Georgian *')}</label>
              <input
                type="text"
                required
                placeholder="მაგ: სატორუ გოჯო (Hollow Purple)"
                value={newProd.titleKa}
                onChange={(e) => setNewProd({ ...newProd, titleKa: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('სათაური ინგლისურად', 'Title English *')}</label>
              <input
                type="text"
                required
                placeholder="e.g. Satoru Gojo (Hollow Purple Ver.)"
                value={newProd.titleEn}
                onChange={(e) => setNewProd({ ...newProd, titleEn: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('ფრენჩაიზი (Anime Series)', 'Franchise')}</label>
              <select
                value={newProd.animeSeries}
                onChange={(e) => setNewProd({ ...newProd, animeSeries: e.target.value as AnimeSeries })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-cyan-600 outline-none font-bold uppercase"
              >
                {(Object.keys(FRANCHISES) as AnimeSeries[]).map((seriesKey) => (
                  <option key={seriesKey} value={seriesKey}>
                    {FRANCHISES[seriesKey].titleEn} ({FRANCHISES[seriesKey].titleKa})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('პერსონაჟის სახელი (KA / EN)', 'Character Name')}</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="ქართულად"
                  value={newProd.characterKa}
                  onChange={(e) => setNewProd({ ...newProd, characterKa: e.target.value })}
                  className="bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3 py-2.5 text-slate-900 outline-none"
                />
                <input
                  type="text"
                  placeholder="English"
                  value={newProd.characterEn}
                  onChange={(e) => setNewProd({ ...newProd, characterEn: e.target.value })}
                  className="bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-3 py-2.5 text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('სიმაღლე (CM)', 'Height in CM')}</label>
              <input
                type="number"
                value={newProd.heightCm}
                onChange={(e) => setNewProd({ ...newProd, heightCm: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('ჩვეულებრივი ფასი GEL (₾)', 'Regular price in GEL ₾')}</label>
              <input
                type="number"
                min="0"
                value={newProd.originalPrice}
                onChange={(e) => {
                  const originalPrice = Number(e.target.value);
                  setNewProd({
                    ...newProd,
                    originalPrice,
                    price: newProd.onSale ? newProd.price : originalPrice,
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none font-bold text-cyan-600"
              />
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
              <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={newProd.onSale}
                  onChange={(e) => setNewProd({
                    ...newProd,
                    onSale: e.target.checked,
                    price: e.target.checked ? newProd.price : newProd.originalPrice,
                  })}
                  className="rounded accent-rose-600 w-4 h-4"
                />
                <span>{t('აქციაშია', 'On sale')}</span>
              </label>
              {newProd.onSale && (
                <div className="mt-3">
                  <label className="block text-slate-700 mb-1 font-bold">{t('აქციის ფასი GEL (₾)', 'Sale price in GEL ₾')}</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
                    className="w-full bg-white border border-rose-300 focus:border-rose-500 rounded-xl px-4 py-2.5 text-slate-900 outline-none font-bold text-rose-600"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('მასალა', 'Material')}</label>
              <select
                value={newProd.material}
                onChange={(e) => setNewProd({ ...newProd, material: e.target.value as any })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none"
              >
                <option value="PVC/ABS">PVC/ABS</option>
                <option value="PVC">PVC</option>
                <option value="Resin/PVC">Resin/PVC</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-bold">{t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}</label>
              <select
                value={newProd.figureType || 'minifigure'}
                onChange={(e) => setNewProd({ ...newProd, figureType: e.target.value as FigureType })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl px-4 py-2.5 text-slate-900 outline-none font-mono"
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
              <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  checked={newProd.isLimitedEdition}
                  onChange={(e) => setNewProd({ ...newProd, isLimitedEdition: e.target.checked })}
                  className="rounded accent-purple-600 w-4 h-4"
                />
                <span className="font-bold">Limited Edition</span>
              </label>

              <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  checked={newProd.isFeatured}
                  onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })}
                  className="rounded accent-cyan-600 w-4 h-4"
                />
                <span className="font-bold">Featured on Home</span>
              </label>

              <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  checked={newProd.inStock}
                  onChange={(e) => setNewProd({ ...newProd, inStock: e.target.checked })}
                  className="rounded accent-emerald-600 w-4 h-4"
                />
                <span className="font-bold">In Stock</span>
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 mb-1 font-bold">{t('აღწერა ქართულად', 'Description Georgian')}</label>
              <textarea
                rows={3}
                value={newProd.descriptionKa}
                onChange={(e) => setNewProd({ ...newProd, descriptionKa: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-700 mb-1 font-bold">{t('აღწერა ინგლისურად', 'Description English')}</label>
              <textarea
                rows={3}
                value={newProd.descriptionEn}
                onChange={(e) => setNewProd({ ...newProd, descriptionEn: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-black font-mono rounded-xl uppercase tracking-wider text-sm shadow-md transition-opacity cursor-pointer"
          >
            {t('დამატება კატალოგში', 'Add Figure to Catalog')}
          </button>
        </form>
      )}

      {/* TAB 3: ARTICLES MANAGEMENT WITH EDIT FUNCTION */}
      {activeTab === 'articles' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4 font-mono text-xs shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <h3 className="text-lg font-black text-slate-900 uppercase italic flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              <span>{t('ჟურნალის სტატიები', 'Journal Articles')}</span>
            </h3>
            <span className="text-slate-500 text-xs">{articles.length} {t('სტატია', 'articles')}</span>
          </div>

          <div className="space-y-3">
            {articles.map((art) => (
              <div key={art.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-300 transition-colors">
                <div className="flex items-center gap-4">
                  <img src={art.imageUrl} alt={lang === 'ka' ? art.titleKa : art.titleEn} className="w-16 h-12 object-cover rounded-xl bg-slate-100 border border-slate-200 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 text-sm line-clamp-1">{lang === 'ka' ? art.titleKa : art.titleEn}</div>
                    <div className="text-slate-500 text-xs mt-0.5">{art.categoryEn} • {art.date} • {art.readTime}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => setEditingArticle(art)}
                    className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl flex items-center gap-1.5 transition-colors text-xs font-bold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('რედაქტირება', 'Edit')}</span>
                  </button>

                  <button
                    onClick={() => deleteArticle(art.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors cursor-pointer"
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
        <form onSubmit={handleCreateArticle} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5 font-mono text-xs shadow-sm">
          <h3 className="text-lg font-black text-slate-900 uppercase italic flex items-center gap-2">
            <Plus className="w-5 h-5 text-purple-600" />
            <span>{t('ახალი სტატიის გამოქვეყნება', 'Publish New Article')}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 mb-1 font-bold">სათაური ქართულად *</label>
              <input
                type="text"
                required
                placeholder="სათაური ქართულად"
                value={newArt.titleKa}
                onChange={(e) => setNewArt({ ...newArt, titleKa: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-1 font-bold">Title in English *</label>
              <input
                type="text"
                required
                placeholder="Title in English"
                value={newArt.titleEn}
                onChange={(e) => setNewArt({ ...newArt, titleEn: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-1 font-bold">კატეგორია (KA)</label>
              <input
                type="text"
                value={newArt.categoryKa}
                onChange={(e) => setNewArt({ ...newArt, categoryKa: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-1 font-bold">Category (EN)</label>
              <input
                type="text"
                value={newArt.categoryEn}
                onChange={(e) => setNewArt({ ...newArt, categoryEn: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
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
            <label className="block text-slate-700 mb-1 font-bold">მოკლე ანოტაცია (KA)</label>
            <textarea
              rows={2}
              placeholder="მოკლე აღწერა..."
              value={newArt.excerptKa}
              onChange={(e) => setNewArt({ ...newArt, excerptKa: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1 font-bold">Short Excerpt (EN)</label>
            <textarea
              rows={2}
              placeholder="Short excerpt..."
              value={newArt.excerptEn}
              onChange={(e) => setNewArt({ ...newArt, excerptEn: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1 font-bold">სრული ტექსტი (KA)</label>
            <textarea
              rows={5}
              placeholder="სტატიის სრული ტექსტი..."
              value={newArt.contentKa}
              onChange={(e) => setNewArt({ ...newArt, contentKa: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-black font-mono rounded-xl uppercase tracking-wider text-sm shadow-md cursor-pointer"
          >
            {t('გამოქვეყნება', 'Publish Article')}
          </button>
        </form>
      )}

      {/* TAB 5: MESSAGES / INQUIRIES FROM ABOUT US FORM */}
      {activeTab === 'messages' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden space-y-4 shadow-sm">
          <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-black font-mono uppercase text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-rose-600" />
                <span>{t('ადმინისტრაციასთან შემოსული შეტყობინებები', 'Direct Messages to Administration')}</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold font-mono">
                  {messages.length}
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-sans mt-0.5">
                {t(
                  'About Us გვერდის ფორმიდან გაგზავნილი შეტყობინებები და სასურველი ფიგურების მოთხოვნები.',
                  'Inquiries and figure requests submitted by customers via About Us form.'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {messages.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 mx-auto flex items-center justify-center">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-slate-700 font-mono">
                  {t('შეტყობინებები ჯერ არ არის', 'No messages yet')}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto font-sans">
                  {t(
                    'მომხმარებლის მიერ About Us გვერდზე შევსებული ფორმები ავტომატურად შეინახება და გამოჩნდება აქ.',
                    'When customers fill out the inquiry form on About Us, messages will appear here.'
                  )}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isUnread = msg.status !== 'read';
                  return (
                    <div
                      key={msg.id}
                      className={`p-5 rounded-2xl border transition-all ${
                        isUnread
                          ? 'bg-rose-50/50 border-rose-200 shadow-xs'
                          : 'bg-slate-50/80 border-slate-200 opacity-90'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                              isUnread
                                ? 'bg-rose-100 text-rose-600 border border-rose-200'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm font-sans">{msg.name}</span>
                              {isUnread && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-mono font-bold uppercase">
                                  {t('ახალი', 'NEW')}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-rose-600 font-mono mt-0.5">
                              <Instagram className="w-3.5 h-3.5" />
                              <span>{msg.contact}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleString() : ''}</span>
                        </div>
                      </div>

                      {/* Message Content */}
                      <div className="py-3">
                        <div className="text-[11px] font-mono font-bold text-slate-500 uppercase mb-1">
                          {t('შეტყობინება / მოთხოვნილი ფიგურა:', 'Inquiry / Desired Figure:')}
                        </div>
                        <p className="bg-white border border-slate-200 rounded-xl p-3.5 text-sm text-slate-800 font-sans whitespace-pre-wrap leading-relaxed">
                          {msg.message}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleMessageStatus(msg.id, msg.status)}
                            className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isUnread
                                ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {isUnread ? t('წაკითხულად მონიშვნა', 'Mark as Read') : t('წაუკითხავად მონიშვნა', 'Mark as Unread')}
                          </button>

                          <a
                            href="https://instagram.com/kasoto.shop/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white border border-rose-500/30 transition-colors shadow-2xs"
                          >
                            <Instagram className="w-3.5 h-3.5" />
                            <span>{t('Instagram DM', 'Instagram DM')}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t('წაშლა', 'Delete')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: BACKUP & RECOVERY CENTER */}
      {activeTab === 'backup-recovery' && (
        <div className="space-y-6">
          {/* Header & Architecture Card */}
          <div className="bg-white border border-amber-200 rounded-3xl p-6 sm:p-8 font-mono text-xs space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-200">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black font-mono uppercase text-slate-900 tracking-wide">
                    {t('სარეზერვო ასლი & მონაცემთა აღდგენა', 'Backup & Data Recovery Center')}
                  </h3>
                  <p className="text-slate-500 text-xs font-sans mt-0.5">
                    {t(
                      'გაიგეთ სად ინახება ფაილები, აღადგინეთ დაკარგული ფოტოები და შეინახეთ კატალოგის ასლი.',
                      'Learn where files are stored, scan your device for overwritten photos, and manage backups.'
                    )}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  exportProductsBackupFile(products);
                  setStatusMsg(t('სარეზერვო ასლი წარმატებით ჩამოიტვირთა!', 'Backup file downloaded!'));
                  setTimeout(() => setStatusMsg(''), 5000);
                }}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-xl text-xs uppercase flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{t('სრული ასლის ჩამოტვირთვა (JSON)', 'Download Full Backup')}</span>
              </button>
            </div>

            {/* Educational / Explanatory Blocks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-700 font-bold">
                  <HardDrive className="w-4 h-4 text-cyan-600" />
                  <span>{t('1. სად ინახება ფაილები?', '1. Where files are stored?')}</span>
                </div>
                <p className="text-slate-700 font-sans text-xs leading-relaxed">
                  {t(
                    'როდესაც Drag & Drop-ით აგდებთ ფოტოს, ის გარდაიქმნება ოპტიმიზებულ WebP ფორმატში და ინახება Google Cloud Firestore-ის ცენტრალურ ბაზაში (products კოლექციაში). ამიტომ მონაცემები ხელმისაწვდომია ნებისმიერი მოწყობილობიდან.',
                    'When you drag & drop photos, they are optimized into WebP format and saved directly to the central Google Cloud Firestore database (products collection), making them accessible from any device.'
                  )}
                </p>
              </div>

              <div className="bg-rose-50/50 border border-rose-200/60 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-rose-700 font-bold">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span>{t('2. რატომ მოხდა გადაწერა?', '2. Why did overwrites happen?')}</span>
                </div>
                <p className="text-slate-700 font-sans text-xs leading-relaxed">
                  {t(
                    'თუ ერთ მოწყობილობაზე ატვირთეთ ფოტო, ხოლო მეორე მოწყობილობაზე საიტი ადრე იყო გახსნილი და იქიდან დააჭირეთ რედაქტირებას, მეორე მოწყობილობის ძველმა მონაცემებმა გადააწერა ღრუბელი. ასევე "საწყისი მონაცემები"-ს დაჭერისას.',
                    'If you uploaded photos on Device A, but Device B had the page open from before and saved an edit, Device B sent older data to the cloud. Also, clicking Reset Factory Data resets the database.'
                  )}
                </p>
              </div>

              <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{t('3. როგორ დავიცვათ?', '3. Protection active')}</span>
                </div>
                <p className="text-slate-700 font-sans text-xs leading-relaxed">
                  {t(
                    'დამატებულია დაცვა: ატვირთული ფოტოები აღარასდროს გადაიწერება ავტომატური სინქრონიზაციით. რეგულარულად ჩამოტვირთეთ სარეზერვო JSON ასლი, ხოლო დაკარგვის შემთხვევაში გამოიყენეთ ქვემოთ მოცემული სკანერი!',
                    'Protection active: custom uploaded photos will never be overwritten by automatic fallbacks. Regularly download a JSON backup, and use the device scanner below to recover any lost images.'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* TOOL 1: DEVICE SCANNER & LOST FILE RECOVERY */}
          <div className="bg-white border border-cyan-200 rounded-3xl p-6 sm:p-8 font-mono text-xs space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-cyan-700 font-bold">
                  <Search className="w-5 h-5" />
                  <h4 className="text-sm font-black uppercase tracking-wide">
                    {t('დაკარგული ფოტოების ძიება ამ მოწყობილობაზე', 'Scan This Device for Lost Uploaded Photos')}
                  </h4>
                </div>
                <p className="text-slate-500 text-xs font-sans mt-1">
                  {t(
                    'თუ ფაილები ატვირთეთ სწორედ ამ ტელეფონიდან ან კომპიუტერიდან, ბრაუზერის მეხსიერებაში (IndexedDB / LocalStorage) ისინი შესაძლოა ისევ ინახება!',
                    'If you dragged/uploaded photos using this specific phone or computer, browser storage (IndexedDB/LocalStorage) likely still contains them!'
                  )}
                </p>
              </div>

              <button
                onClick={handleScanDevice}
                disabled={isScanningDevice}
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl uppercase flex items-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className={`w-4 h-4 ${isScanningDevice ? 'animate-spin' : ''}`} />
                <span>{isScanningDevice ? t('მიმდინარეობს სკანირება...', 'Scanning Device...') : t('ამ მოწყობილობის სკანირება', 'Scan This Device')}</span>
              </button>
            </div>

            {recoveredScanResults && (
              <div className="space-y-4 pt-2">
                <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-cyan-800 font-bold text-sm">
                      {t(
                        `ამ მოწყობილობაზე ნაპოვნია ${recoveredScanResults.recoveredProducts.length} ფიგურა და ფოტო!`,
                        `Found ${recoveredScanResults.recoveredProducts.length} products & photos in this device's storage!`
                      )}
                    </div>
                    <div className="text-slate-500 text-xs mt-0.5">
                      {t('წყაროები: ', 'Sources: ')} {recoveredScanResults.sourcesFound.join(', ')}
                    </div>
                  </div>

                  {recoveredScanResults.recoveredProducts.length > 0 && (
                    <button
                      onClick={handleSyncRecoveredToCloud}
                      disabled={isSyncingRecovered}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl uppercase flex items-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      <UploadCloud className={`w-4 h-4 ${isSyncingRecovered ? 'animate-bounce' : ''}`} />
                      <span>
                        {isSyncingRecovered
                          ? t('იტვირთება ღრუბელში...', 'Syncing to Cloud...')
                          : t('ღრუბელში ატვირთვა & აღდგენა (Sync to Cloud)', 'Sync Recovered Photos to Cloud')}
                      </span>
                    </button>
                  )}
                </div>

                {/* Recovered Items Preview Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto p-1">
                  {recoveredScanResults.recoveredProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200 relative">
                        {p.imageFront ? (
                          <img
                            src={p.imageFront}
                            alt={p.characterKa}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Package className="w-6 h-6" />
                          </div>
                        )}
                        {p.imageFront?.startsWith('data:image/') && (
                          <span className="absolute bottom-0 inset-x-0 bg-emerald-600 text-white text-[8px] font-black text-center leading-tight">
                            CUSTOM
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 text-xs truncate">
                          {p.characterKa || p.titleKa || p.id}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {p.animeSeries} • {p.price} ₾
                        </div>
                        <div className="text-[9px] text-cyan-600 font-mono mt-0.5">
                          {p.imageFront?.startsWith('data:image/') ? 'Custom Photo' : 'Default Asset'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TOOL 2: IMPORT / RESTORE BACKUP */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 font-mono text-xs space-y-6 shadow-sm">
            <div className="pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2 text-amber-600 font-bold">
                <FileUp className="w-5 h-5" />
                <h4 className="text-sm font-black uppercase tracking-wide">
                  {t('სარეზერვო ასლის იმპორტი / აღდგენა (Restore Backup File)', 'Restore Backup from JSON File')}
                </h4>
              </div>
              <p className="text-slate-500 text-xs font-sans mt-1">
                {t(
                  'თუ ადრე ჩამოტვირთული გაქვთ სარეზერვო JSON ასლი, ატვირთეთ ის აქ და მთელი კატალოგი ყველა ფოტოთი აღდგება.',
                  'If you downloaded a JSON backup earlier, upload it here to restore all figures and photos to the cloud.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <label className="block border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50">
                  <FileUp className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <span className="font-bold text-slate-800 block text-xs">
                    {backupFileSelected
                      ? backupFileSelected.name
                      : t('დააჭირეთ ან ჩააგდეთ სარეზერვო .json ფაილი', 'Click or drop backup .json file here')}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {t('მხარდაჭერილია kasoto-catalog-backup-*.json', 'Supported: kasoto-catalog-backup-*.json')}
                  </span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    onChange={handleBackupFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-4">
                {parsedBackupCount !== null ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                    <div className="text-amber-800 font-bold">
                      {t(
                        `ფაილში აღმოჩენილია ${parsedBackupCount} ფიგურა და ფოტო.`,
                        `Backup file verified: contains ${parsedBackupCount} figures.`
                      )}
                    </div>
                    <p className="text-slate-700 font-sans text-xs">
                      {t(
                        'დააჭირეთ ქვემოთ მოცემულ ღილაკს, რათა მონაცემები აღდგეს და აიტვირთოს Google Cloud Firestore-ში.',
                        'Click below to restore this data and push it live to Google Cloud Firestore.'
                      )}
                    </p>
                    <button
                      onClick={handleApplyRestoreBackup}
                      disabled={isRestoringBackup}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-white font-black rounded-xl uppercase flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <UploadCloud className={`w-4 h-4 ${isRestoringBackup ? 'animate-bounce' : ''}`} />
                      <span>
                        {isRestoringBackup
                          ? t('აღდგენა მიმდინარეობს...', 'Restoring Catalog...')
                          : t('სარეზერვო ასლის აღდგენა & შენახვა', 'Apply Backup & Sync to Cloud')}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-600 text-xs font-sans leading-relaxed">
                    💡{' '}
                    {t(
                      'რჩევა: სარეზერვო JSON ფაილის ჩამოტვირთვა შეგიძლიათ ზედა მარჯვენა ღილაკიდან ("სარეზერვო ასლი (JSON)") ნებისმიერ დროს, როცა ახალ ფოტოებს ატვირთავთ.',
                      'Tip: You can download a backup JSON file anytime using the top-bar button ("Export Backup") whenever you add or edit photos.'
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: EDIT PRODUCT DIALOG */}
      <AnimatePresence>
        {editingProduct && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingProduct(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-3xl w-full my-8 text-xs font-mono max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-cyan-50 text-cyan-700 rounded-xl border border-cyan-200">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase italic">
                      {t('ფიგურის რედაქტირება', 'Edit Figure Details')}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">ID: {editingProduct.id}</p>
                  </div>
                </div>

                <button
                  onClick={() => setEditingProduct(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProductEdit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Title (Georgian)</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.titleKa}
                      onChange={(e) => setEditingProduct({ ...editingProduct, titleKa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Title (English)</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.titleEn}
                      onChange={(e) => setEditingProduct({ ...editingProduct, titleEn: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">{t('ფრენჩაიზი (Anime Series)', 'Franchise')}</label>
                    <select
                      value={editingProduct.animeSeries}
                      onChange={(e) => setEditingProduct({ ...editingProduct, animeSeries: e.target.value as AnimeSeries })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-cyan-700 font-bold outline-none uppercase"
                    >
                      {(Object.keys(FRANCHISES) as AnimeSeries[]).map((seriesKey) => (
                        <option key={seriesKey} value={seriesKey}>
                          {FRANCHISES[seriesKey].titleEn} ({FRANCHISES[seriesKey].titleKa})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Character Name (KA / EN)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editingProduct.characterKa}
                        onChange={(e) => setEditingProduct({ ...editingProduct, characterKa: e.target.value })}
                        className="bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                      />
                      <input
                        type="text"
                        value={editingProduct.characterEn}
                        onChange={(e) => setEditingProduct({ ...editingProduct, characterEn: e.target.value })}
                        className="bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Height (CM)</label>
                    <input
                      type="number"
                      value={editingProduct.heightCm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, heightCm: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Regular price in GEL (₾)</label>
                    <input
                      type="number"
                      min="0"
                      value={editingProduct.originalPrice || editingProduct.price}
                      onChange={(e) => {
                        const originalPrice = Number(e.target.value);
                        setEditingProduct({
                          ...editingProduct,
                          originalPrice,
                          price: editingProduct.onSale ? editingProduct.price : originalPrice,
                        });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-cyan-700 font-bold outline-none"
                    />
                  </div>

                  <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                    <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={!!editingProduct.onSale}
                      onChange={(e) => setEditingProduct({
                        ...editingProduct,
                        onSale: e.target.checked,
                        price: e.target.checked ? editingProduct.price : (editingProduct.originalPrice || editingProduct.price),
                      })}
                      className="rounded accent-rose-600 w-4 h-4"
                    />
                    <span>On sale</span>
                    </label>
                    {editingProduct.onSale && (
                    <div className="mt-3">
                      <label className="block text-slate-700 mb-1 font-bold">Sale price in GEL (₾)</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={editingProduct.price}
                        onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                        className="w-full bg-white border border-rose-300 focus:border-rose-500 rounded-xl p-2.5 text-rose-700 font-bold outline-none"
                      />
                    </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Material</label>
                    <select
                      value={editingProduct.material}
                      onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                    >
                      <option value="PVC/ABS">PVC/ABS</option>
                      <option value="PVC">PVC</option>
                      <option value="Resin/PVC">Resin/PVC</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">{t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}</label>
                    <select
                      value={editingProduct.figureType || 'minifigure'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, figureType: e.target.value as FigureType })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none font-mono"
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
                    <label className="flex items-center gap-2 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <input
                        type="checkbox"
                        checked={editingProduct.inStock}
                        onChange={(e) => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                        className="rounded accent-emerald-600 w-4 h-4"
                      />
                      <span>In Stock</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <input
                        type="checkbox"
                        checked={editingProduct.isLimitedEdition}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isLimitedEdition: e.target.checked })}
                        className="rounded accent-purple-600 w-4 h-4"
                      />
                      <span>Limited Edition</span>
                    </label>

                    <label className="flex items-center gap-2 text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFeatured}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                        className="rounded accent-cyan-600 w-4 h-4"
                      />
                      <span>Featured Home</span>
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-slate-700 mb-1 font-bold">Description (Georgian)</label>
                    <textarea
                      rows={3}
                      value={editingProduct.descriptionKa}
                      onChange={(e) => setEditingProduct({ ...editingProduct, descriptionKa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-slate-700 mb-1 font-bold">Description (English)</label>
                    <textarea
                      rows={3}
                      value={editingProduct.descriptionEn}
                      onChange={(e) => setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                    />
                  </div>
                </div>

                {saveProductError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span>{saveProductError}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={isSavingProduct}
                    onClick={() => {
                      setSaveProductError(null);
                      setEditingProduct(null);
                    }}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-300 font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {t('გაუქმება', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProduct}
                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl uppercase flex items-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
                  >
                    {isSavingProduct ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{t('ინახება ღრუბელში...', 'Syncing to Cloud...')}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>{t('შენახვა & ღრუბელში გაშვება', 'Save & Sync Live')}</span>
                      </>
                    )}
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-3xl w-full my-8 text-xs font-mono max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-50 text-purple-700 rounded-xl border border-purple-200">
                    <Edit3 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase italic">
                      {t('სტატიის რედაქტირება', 'Edit Article')}
                    </h3>
                    <p className="text-[10px] text-slate-500">ID: {editingArticle.id}</p>
                  </div>
                </div>

                <button
                  onClick={() => setEditingArticle(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveArticleEdit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Title (Georgian)</label>
                    <input
                      type="text"
                      required
                      value={editingArticle.titleKa}
                      onChange={(e) => setEditingArticle({ ...editingArticle, titleKa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Title (English)</label>
                    <input
                      type="text"
                      required
                      value={editingArticle.titleEn}
                      onChange={(e) => setEditingArticle({ ...editingArticle, titleEn: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Category (Georgian)</label>
                    <input
                      type="text"
                      value={editingArticle.categoryKa}
                      onChange={(e) => setEditingArticle({ ...editingArticle, categoryKa: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Category (English)</label>
                    <input
                      type="text"
                      value={editingArticle.categoryEn}
                      onChange={(e) => setEditingArticle({ ...editingArticle, categoryEn: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Author</label>
                    <input
                      type="text"
                      value={editingArticle.author}
                      onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Read Time</label>
                    <input
                      type="text"
                      value={editingArticle.readTime}
                      onChange={(e) => setEditingArticle({ ...editingArticle, readTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-2.5 text-slate-900 outline-none"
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
                  <label className="block text-slate-700 mb-1 font-bold">Excerpt (Georgian)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerptKa}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptKa: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Excerpt (English)</label>
                  <textarea
                    rows={2}
                    value={editingArticle.excerptEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptEn: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Full Content (Georgian)</label>
                  <textarea
                    rows={5}
                    value={editingArticle.contentKa}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentKa: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-bold">Full Content (English)</label>
                  <textarea
                    rows={5}
                    value={editingArticle.contentEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentEn: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl p-3 text-slate-900 outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-300 font-bold cursor-pointer"
                  >
                    {t('გაუქმება', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl uppercase flex items-center gap-2 shadow-md cursor-pointer"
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
