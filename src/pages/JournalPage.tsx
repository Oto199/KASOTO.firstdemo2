import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Calendar, Clock, User, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { Article } from '../types';

interface JournalPageProps {
  selectedArticleId?: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({
  selectedArticleId,
  onNavigate,
}) => {
  const { lang, t } = useLanguage();
  const { articles } = useProducts();

  const activeArticle = articles.find((a) => a.id === selectedArticleId);

  if (activeArticle) {
    const title = lang === 'ka' ? activeArticle.titleKa : activeArticle.titleEn;
    const content = lang === 'ka' ? activeArticle.contentKa : activeArticle.contentEn;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <button
          onClick={() => onNavigate('journal')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:border-slate-800 text-slate-800 rounded-xl text-xs font-mono shadow-2xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-rose-500" />
          <span>{t('სტატიებში დაბრუნება', 'Back to Journal')}</span>
        </button>

        <article className="bg-white border border-slate-300 rounded-3xl p-6 sm:p-10 space-y-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
            <span className="px-2.5 py-1 bg-rose-50 text-rose-600 border border-rose-300 rounded-lg font-bold">
              {lang === 'ka' ? activeArticle.categoryKa : activeArticle.categoryEn}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {activeArticle.date}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {activeArticle.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {title}
          </h1>

          <div className="h-72 sm:h-96 w-full rounded-2xl overflow-hidden border border-slate-300 bg-slate-100">
            <img src={activeArticle.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>

          <div className="max-w-none text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line font-sans">
            {content}
          </div>

          <div className="pt-6 border-t border-slate-300 flex items-center justify-between text-xs font-mono text-slate-500">
            <span>{t('ავტორი:', 'Author:')} {activeArticle.author}</span>
            <span className="text-rose-600 font-bold">KASOTO Tbilisi Journal</span>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="text-xs font-mono text-rose-600 uppercase tracking-wider font-bold mb-1">
          KASOTO JOURNAL & GUIDES
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {t('ანიმეს გიდი & კოლექციონერის სიახლეები', 'Collector Guides & Anime Articles')}
        </h1>
        <p className="text-xs font-mono text-slate-500 mt-1">
          {t('როგორ გავარჩიოთ ორიგინალი ფიგურა, მოვლის წესები და თბილისის ექსპრეს სერვისი', 'How to spot authentic figures, maintenance tips, and Tbilisi courier express guide')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {articles.map((article) => {
          const title = lang === 'ka' ? article.titleKa : article.titleEn;
          const excerpt = lang === 'ka' ? article.excerptKa : article.excerptEn;

          return (
            <motion.div
              key={article.id}
              whileHover={{ y: -5 }}
              onClick={() => onNavigate('journal', article.id)}
              className="bg-white border border-slate-300 hover:border-slate-900 rounded-2xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
            >
              <div className="h-56 w-full bg-slate-100 overflow-hidden">
                <img src={article.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-2">
                    <span className="px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-300 rounded font-bold">
                      {lang === 'ka' ? article.categoryKa : article.categoryEn}
                    </span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 hover:text-rose-600 transition-colors line-clamp-2">
                    {title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mt-2">
                    {excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs font-mono text-slate-500">
                  <span>{article.date}</span>
                  <span className="text-rose-600 font-bold">{t('სრულად წაკითხვა →', 'Read Full Article →')}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
