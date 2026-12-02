// ===================================================================
// ONE CALL SERVICE BANGLADESH — INSTANT SEARCH OVERLAY & ENGINE MODAL
// High performance, keyboard navigable, bilingual, mobile & desktop optimized
// ===================================================================
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import {
  searchServices,
  TRENDING_SEARCHES,
  getSearchHistory,
  saveSearchHistory,
  removeSearchHistory,
  clearSearchHistory,
  getHighlightedTextParts,
} from '../utils/searchEngine';
import {
  Search,
  X,
  Flame,
  History,
  Sparkles,
  ArrowRight,
  Clock,
  Star,
  Tag,
  ChevronRight,
  Trash2,
  Filter,
  CheckCircle2,
} from 'lucide-react';

export default function InstantSearchModal({ isOpen, onClose }) {
  const {
    lang,
    t,
    getServiceName,
    getCategoryName,
    getBadgeLabel,
    getServiceDesc,
    getUnitLabel,
    services,
    categories,
    openBookingModal,
    openCustomModal,
  } = useService();
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Load history on mount or open
  useEffect(() => {
    if (isOpen) {
      setHistory(getSearchHistory());
      setSelectedIndex(0);
      document.body.style.overflow = 'hidden';
      // Auto focus after mount
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Scored and ranked results
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    let results = searchServices(services, query, categories);
    if (selectedCategory !== 'all') {
      results = results.filter((s) => s.categoryId === selectedCategory);
    }
    return results;
  }, [services, query, categories, selectedCategory]);

  // Keyboard navigation (ArrowDown, ArrowUp, Enter, Escape)
  useEffect(() => {
    function handleKeyDown(e) {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
      } else if (e.key === 'Enter') {
        if (searchResults.length > 0 && searchResults[selectedIndex]) {
          e.preventDefault();
          handleSelectService(searchResults[selectedIndex]);
        } else if (query.trim()) {
          e.preventDefault();
          handleFullSearch(query.trim());
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, searchResults, selectedIndex, query]);

  if (!isOpen) return null;

  const handleSelectService = (service) => {
    saveSearchHistory(service.nameBn);
    onClose();
    openBookingModal(service);
  };

  const handleFullSearch = (searchTerm) => {
    saveSearchHistory(searchTerm);
    onClose();
    navigate(`/?q=${encodeURIComponent(searchTerm)}`);
  };

  const handleSelectTrending = (trendingQuery) => {
    setQuery(trendingQuery);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleRemoveHistoryItem = (e, item) => {
    e.stopPropagation();
    const updated = removeSearchHistory(item);
    setHistory(updated);
  };

  const handleClearAllHistory = (e) => {
    e.stopPropagation();
    clearSearchHistory();
    setHistory([]);
  };

  const handleCustomRequestClick = () => {
    onClose();
    openCustomModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch sm:items-start justify-center p-0 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-hidden sm:overflow-y-auto">
      <div className="relative w-full sm:max-w-3xl bg-white rounded-none sm:rounded-3xl shadow-2xl border-0 sm:border border-slate-200 overflow-hidden my-0 sm:my-6 flex flex-col h-full sm:h-auto max-h-full sm:max-h-[88vh] animate-slide-up">
        {/* Search Input Header Bar */}
        <div className="px-3.5 py-3 sm:p-5 border-b border-slate-100 flex items-center gap-2.5 sm:gap-3 bg-slate-50/90 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-brand-ice flex items-center justify-center text-brand-blue shrink-0 shadow-xs">
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div className="flex-1 min-w-0 relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder={
                isEn
                  ? 'Search services (AC, Bike, Medicine)...'
                  : 'সার্ভিস খুঁজুন (এসি, বাইক, ওষুধ)...'
              }
              className="w-full bg-transparent text-slate-900 font-bold text-sm sm:text-base focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
            />
          </div>

          {query && (
            <button
              onClick={() => {
                setQuery('');
                if (inputRef.current) inputRef.current.focus();
              }}
              className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors shrink-0"
              title={isEn ? 'Clear' : 'মুছুন'}
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors shrink-0"
          >
            {isEn ? 'Close' : 'বন্ধ'}
          </button>
        </div>

        {/* Category Filter Pills (When Query is Present) */}
        {query.trim() && (
          <div className="px-4 py-2 bg-slate-100/60 border-b border-slate-200/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <span className="text-[11px] font-bold text-slate-400 shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              {t('searchModal.filterLabel')}
            </span>
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              {t('searchModal.allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                }`}
              >
                {getCategoryName(cat)}
              </button>
            ))}
          </div>
        )}

        {/* Content Body: Scrollable Results or Suggestions */}
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-5 sm:space-y-6">
          {query.trim() ? (
            /* ACTIVE SEARCH RESULTS */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                  {t('searchModal.resultsCount')}{' '}
                  <span className="text-brand-blue">{searchResults.length}</span>{' '}
                  {t('searchModal.itemsFound')}
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  {t('searchModal.shortcutHint')}
                </span>
              </div>

              {searchResults.length === 0 ? (
                /* Empty state with instant custom request CTA */
                <div className="bg-slate-50 rounded-3xl p-8 text-center border border-dashed border-slate-200 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <h4 className="font-bold text-slate-800 text-base">
                      "{query}" {t('searchModal.zeroMatchTitle')}
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {t('searchModal.zeroMatchDesc')}
                    </p>
                  </div>
                  <button
                    onClick={handleCustomRequestClick}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs shadow-md glow-emerald hover:scale-[1.02] active:scale-95 transition-all inline-flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>{t('searchModal.customRequestCta')}</span>
                  </button>
                </div>
              ) : (
                /* Results List */
                <div className="space-y-2">
                  {searchResults.map((srv, idx) => {
                    const isSelected = idx === selectedIndex;
                    const displayName = isEn ? (srv.name || srv.nameBn) : (srv.nameBn || srv.name);
                    const highlightedName = getHighlightedTextParts(displayName, query);

                    return (
                      <div
                        key={srv.id}
                        onClick={() => handleSelectService(srv)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-sky-50/80 border-brand-blue shadow-md'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50/80'
                        }`}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                              style={{
                                backgroundColor: `${srv.categoryColor}15`,
                                color: srv.categoryColor,
                              }}
                            >
                              {isEn ? srv.categoryName : srv.categoryNameBn}
                            </span>
                            {srv.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {getBadgeLabel(srv.badge)}
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                            {highlightedName.map((part, pIdx) =>
                              part.match ? (
                                <mark
                                  key={pIdx}
                                  className="bg-amber-200 text-slate-900 px-0.5 rounded font-black"
                                >
                                  {part.text}
                                </mark>
                              ) : (
                                <span key={pIdx}>{part.text}</span>
                              )
                            )}
                          </h4>

                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-0.5">{getServiceDesc(srv)}</p>
                        </div>

                        {/* Price & Book Action */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <div className="text-left sm:text-right">
                            <span className="text-[11px] text-slate-400 block sm:inline">
                              {isEn ? 'Price: ' : 'মূল্য: '}
                            </span>
                            <span className="font-black text-brand-darkBlue text-base sm:text-lg">
                              {srv.priceType === 'quote' ? t('brand.quote') : `৳${srv.price}`}
                            </span>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectService(srv);
                            }}
                            className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow transition-all active:scale-95 flex items-center gap-1"
                          >
                            <span>{t('services.bookNow')}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* EMPTY QUERY: RECENT SEARCHES & TRENDING SECTIONS */
            <div className="space-y-6">
              {/* Recent Searches */}
              {history.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-slate-400" />
                      {t('searchModal.recentTitle')}
                    </span>
                    <button
                      onClick={handleClearAllHistory}
                      className="text-[11px] text-rose-500 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      {t('searchModal.clearHistory')}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {history.map((term, i) => (
                      <span
                        key={i}
                        onClick={() => handleSelectTrending(term)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-brand-blue text-xs font-medium cursor-pointer transition-colors group border border-slate-200/60"
                      >
                        <span>{term}</span>
                        <button
                          onClick={(e) => handleRemoveHistoryItem(e, term)}
                          className="text-slate-400 hover:text-rose-500 p-0.5 rounded-full"
                          title={isEn ? 'Remove' : 'মুছুন'}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Popular Searches */}
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    {t('searchModal.trendingTitle')}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TRENDING_SEARCHES.map((tItem, idx) => {
                    const label = isEn ? (tItem.labelEn || tItem.label) : tItem.label;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectTrending(tItem.query)}
                        className="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50/80 border border-slate-200/70 hover:border-brand-blue/50 text-left transition-all group flex flex-col justify-between space-y-2 active:scale-95"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: tItem.color }}
                          ></span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-blue group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <span className="font-bold text-xs text-slate-800 group-hover:text-brand-blue">
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fast Custom Request Banner */}
              <div
                onClick={handleCustomRequestClick}
                className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 text-white shadow-md glow-emerald cursor-pointer hover:scale-[1.01] transition-transform flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm">
                      {isEn ? "Can't find your desired service in the catalog?" : 'তালিকায় পছন্দের সেবা খুঁজে পাচ্ছেন না?'}
                    </h5>
                    <p className="text-[11px] text-emerald-100">
                      {isEn
                        ? 'Any item purchase, transport or personal task—submit a custom request'
                        : 'যেকোনো মালামাল ক্রয়, পরিবহন বা ব্যক্তিগত কাজ—কাস্টম রিকুয়েস্ট জমা দিন'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-white shrink-0" />
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts info (Desktop only so mobile keyboard gets full room) */}
        <div className="hidden sm:flex px-5 py-3 bg-slate-50 border-t border-slate-100 items-center justify-between text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center gap-3">
            <span>{isEn ? 'Esc = Close' : 'Esc = বন্ধ'}</span>
            <span>•</span>
            <span>{isEn ? 'Enter = Confirm' : 'Enter = নিশ্চিতকরণ'}</span>
          </div>
          <span className="font-bold text-brand-blue">One Call Service Bangladesh</span>
        </div>
      </div>
    </div>
  );
}
