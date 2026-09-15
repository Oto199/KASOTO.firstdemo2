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
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-xs font-mono transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-neon-cyan" />
          <span>{t('სტატიებში დაბრუნება', 'Back to Journal')}</span>
        </button>

        <article className="bg-cyber-card border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span className="px-2.5 py-1 bg-neon-magenta/20 text-neon-magenta border border-neon-magenta/30 rounded-lg">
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

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {title}
          </h1>

          <div className="h-72 sm:h-96 w-full rounded-2xl overflow-hidden border border-slate-800">
            <img src={activeArticle.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>

          <div className="prose prose-invert max-w-none text-slate-300 text-sm sm:text-base leading-relaxed whitespace-pre-line font-sans">
            {content}
          </div>

          <div className="pt-6 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>{t('ავტორი:', 'Author:')} {activeArticle.author}</span>
            <span className="text-neon-cyan font-bold">KASOTO Tbilisi Journal</span>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="text-xs font-mono text-neon-cyan uppercase tracking-wider mb-1">
          KASOTO JOURNAL & GUIDES
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          {t('ანიმეს გიდი & კოლექციონერის სიახლეები', 'Collector Guides & Anime Articles')}
        </h1>
        <p className="text-xs font-mono text-slate-400 mt-1">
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
              className="bg-cyber-card border border-slate-800 hover:border-cyber-cyan/50 rounded-2xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between"
            >
              <div className="h-56 w-full bg-slate-950 overflow-hidden">
                <img src={article.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
                    <span className="px-2 py-0.5 bg-slate-900 text-neon-cyan rounded">
                      {lang === 'ka' ? article.categoryKa : article.categoryEn}
                    </span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h3 className="text-xl font-bold text-white hover:text-neon-cyan transition-colors line-clamp-2">
                    {title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mt-2">
                    {excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>{article.date}</span>
                  <span className="text-neon-magenta font-bold">{t('სრულად წაკითხვა →', 'Read Full Article →')}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
