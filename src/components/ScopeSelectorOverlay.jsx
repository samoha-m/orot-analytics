import React, { useState, useEffect } from 'react';
import { booksList, numberToHebrew } from '../data/constants';

function ScopeSelectorOverlay({
  isOpen,
  onClose,
  ranges,
  setRanges,
  searchTerm = '',
  onRunSearch,
  t,
  lang
}) {
  const isRTL = lang === 'he' || lang === 'fa';
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [focusedBookId, setFocusedBookId] = useState(
    () => ranges[0]?.bookId || booksList[0]?.id || '01'
  );

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      if (ranges.length > 0 && !ranges.some((r) => r.bookId === focusedBookId)) {
        setFocusedBookId(ranges[0].bookId);
      }
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const timer = setTimeout(() => setShouldRender(false), 220);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  const getBookTitle = (book) => {
    if (lang === 'he') return book.he;
    if (lang === 'fa') return book.fa;
    return book.name.replace('_', ' ');
  };

  const sortRangesCanonical = (list) => {
    const orderMap = new Map(booksList.map((b, idx) => [b.id, idx]));
    return [...list].sort(
      (a, b) => (orderMap.get(a.bookId) ?? 0) - (orderMap.get(b.bookId) ?? 0)
    );
  };

  const handleSelectAllBooks = () => {
    const allRanges = booksList.map((b, idx) => ({
      id: `${b.id}-${idx}`,
      bookId: b.id,
      selectedChapters: Array.from({ length: b.maxCh }, (_, i) => i + 1),
      isExpanded: false
    }));
    setRanges(allRanges);
  };

  const handleClearAllBooks = () => {
    setRanges([]);
  };

  const toggleWholeBook = (book) => {
    setFocusedBookId(book.id);
    const existing = ranges.find((r) => r.bookId === book.id);
    if (existing && existing.selectedChapters.length === book.maxCh) {
      setRanges(ranges.filter((r) => r.bookId !== book.id));
    } else {
      const fullChapters = Array.from({ length: book.maxCh }, (_, i) => i + 1);
      if (existing) {
        setRanges(
          ranges.map((r) =>
            r.bookId === book.id ? { ...r, selectedChapters: fullChapters } : r
          )
        );
      } else {
        setRanges(
          sortRangesCanonical([
            ...ranges,
            {
              id: `${book.id}-${Date.now()}`,
              bookId: book.id,
              selectedChapters: fullChapters,
              isExpanded: false
            }
          ])
        );
      }
    }
  };

  const handleBookChaptersAction = (book, action, singleCh = null) => {
    const existing = ranges.find((r) => r.bookId === book.id);
    let nextChapters = existing ? [...existing.selectedChapters] : [];

    if (action === 'all') {
      nextChapters = Array.from({ length: book.maxCh }, (_, i) => i + 1);
    } else if (action === 'none') {
      nextChapters = [];
    } else if (action === 'toggle' && singleCh !== null) {
      if (nextChapters.includes(singleCh)) {
        nextChapters = nextChapters.filter((c) => c !== singleCh);
      } else {
        nextChapters = [...nextChapters, singleCh].sort((a, b) => a - b);
      }
    }

    if (nextChapters.length === 0) {
      setRanges(ranges.filter((r) => r.bookId !== book.id));
    } else if (existing) {
      setRanges(
        ranges.map((r) =>
          r.bookId === book.id ? { ...r, selectedChapters: nextChapters } : r
        )
      );
    } else {
      setRanges(
        sortRangesCanonical([
          ...ranges,
          {
            id: `${book.id}-${Date.now()}`,
            bookId: book.id,
            selectedChapters: nextChapters,
            isExpanded: false
          }
        ])
      );
    }
  };

  const focusedBook = booksList.find((b) => b.id === focusedBookId) || booksList[0];
  const focusedRange = ranges.find((r) => r.bookId === focusedBook.id);
  const focusedSelectedChapters = focusedRange ? focusedRange.selectedChapters : [];

  const activeRanges = ranges.filter((r) => r.selectedChapters.length > 0);
  const totalSelectedBooks = activeRanges.length;
  const totalSelectedChapters = activeRanges.reduce(
    (sum, r) => sum + r.selectedChapters.length,
    0
  );
  const hasSearchTerm = searchTerm.trim().length > 0;

  const renderBadgeSummary = () => {
    if (totalSelectedBooks === 0) {
      return lang === 'he'
        ? 'לא נבחרו ספרים'
        : lang === 'fa'
        ? 'کتابی انتخاب نشده'
        : 'No books selected';
    }
    if (totalSelectedBooks === 1) {
      const singleBook = booksList.find((b) => b.id === activeRanges[0].bookId);
      const bookName = singleBook ? getBookTitle(singleBook) : '';
      return lang === 'he'
        ? `${bookName} · ${totalSelectedChapters} פרקים`
        : lang === 'fa'
        ? `${bookName} · ${totalSelectedChapters} فصل`
        : `${bookName} · ${totalSelectedChapters} Chs`;
    }
    if (totalSelectedBooks === booksList.length) {
      const fn = t('allBooksSummary');
      return typeof fn === 'function'
        ? fn(totalSelectedBooks, totalSelectedChapters)
        : `All Books (${totalSelectedBooks}) · ${totalSelectedChapters} Chs`;
    }
    const fn = t('multiBooksSummary');
    return typeof fn === 'function'
      ? fn(totalSelectedBooks, totalSelectedChapters)
      : `${totalSelectedBooks} Books · ${totalSelectedChapters} Chs`;
  };

  const renderFooterStatusText = () => {
    if (totalSelectedChapters === 0) {
      return lang === 'he'
        ? 'לא נבחרו פרקים לבדיקה'
        : lang === 'fa'
        ? 'هیچ فصلی انتخاب نشده است'
        : 'No chapters selected';
    }
    if (totalSelectedBooks === 1) {
      const singleBook = booksList.find((b) => b.id === activeRanges[0].bookId);
      const bookName = singleBook ? getBookTitle(singleBook) : '';
      return lang === 'he'
        ? `נבחרו ${totalSelectedChapters} פרקים · ${bookName}`
        : lang === 'fa'
        ? `${totalSelectedChapters} فصل انتخاب شد · ${bookName}`
        : `Selected ${totalSelectedChapters} chapters · ${bookName}`;
    }
    return lang === 'he'
      ? `נבחרו ${totalSelectedChapters} פרקים ב-${totalSelectedBooks} ספרים`
      : lang === 'fa'
      ? `${totalSelectedChapters} فصل در ${totalSelectedBooks} کتاب انتخاب شد`
      : `Selected ${totalSelectedChapters} chapters across ${totalSelectedBooks} books`;
  };

  const getPrimaryCtaLabel = () => {
    if (totalSelectedChapters === 0) {
      return lang === 'he'
        ? 'בחר לפחות פרק אחד'
        : lang === 'fa'
        ? 'حداقل یک فصل انتخاب کنید'
        : 'Select at least 1 chapter';
    }
    if (hasSearchTerm) {
      return lang === 'he'
        ? `התחל בדיקה (${totalSelectedChapters} פרקים)`
        : lang === 'fa'
        ? `اجرای تحلیل (${totalSelectedChapters} فصل)`
        : `Run Analysis (${totalSelectedChapters} Chs)`;
    }
    return lang === 'he'
      ? `אישור בחירה (${totalSelectedChapters} פרקים)`
      : lang === 'fa'
      ? `تأیید انتخاب (${totalSelectedChapters} فصل)`
      : `Confirm Selection (${totalSelectedChapters} Chs)`;
  };

  const handlePrimaryCta = () => {
    if (totalSelectedChapters === 0) return;
    if (hasSearchTerm && typeof onRunSearch === 'function') {
      onRunSearch();
    } else {
      onClose();
      setTimeout(() => {
        const inputEl = document.querySelector('.control-sidebar input[type="text"]');
        if (inputEl instanceof HTMLElement) {
          inputEl.focus();
        }
      }, 60);
    }
  };

  const isAllFocusedSelected =
    focusedSelectedChapters.length === focusedBook.maxCh && focusedBook.maxCh > 0;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose}
      className="scope-overlay-backdrop"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        backgroundColor: visible ? 'rgba(4, 7, 15, 0.78)' : 'rgba(4, 7, 15, 0)',
        backdropFilter: visible ? 'blur(6px)' : 'none',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'center',
        padding: '16px',
        transition: 'background-color 0.22s ease, backdrop-filter 0.22s ease'
      }}
    >
      <style>{`
        .scope-overlay-header {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(30, 41, 59, 0.95);
          background-color: #0c1220;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .scope-header-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .scope-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .scope-overlay-panes {
          display: flex;
          flex: 1;
          min-height: 0;
          overflow: hidden;
        }
        .scope-books-pane {
          width: 268px;
          flex-shrink: 0;
          overflow-y: auto;
          background: #090e1a;
        }
        .scope-chapters-pane {
          flex: 1;
          overflow-y: auto;
          padding: 18px 20px;
          background: #0d1424;
        }
        .scope-mobile-footer {
          display: none;
        }
        @media (max-width: 680px) {
          .scope-overlay-backdrop {
            padding: 8px !important;
          }
          .scope-overlay-header {
            padding: 12px 14px;
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }
          .scope-header-title-row {
            width: 100%;
          }
          .scope-header-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            width: 100%;
            gap: 8px;
          }
          .scope-header-actions .scope-bulk-btn {
            width: 100%;
            justify-content: center;
            padding: 8px 10px !important;
            font-size: 12.5px !important;
          }
          .scope-header-actions .scope-top-done-btn {
            display: none !important;
          }
          .scope-overlay-panes {
            flex-direction: column;
          }
          .scope-books-pane {
            width: 100%;
            max-height: 35%;
            border-bottom: 1px solid rgba(51, 65, 85, 0.85);
          }
          .scope-chapters-pane {
            padding: 14px 14px 20px 14px;
          }
          .scope-chapters-pane .chapter-grid {
            grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
            gap: 7px;
          }
          .scope-mobile-footer {
            display: flex;
            flex-direction: column;
            gap: 9px;
            flex-shrink: 0;
            padding: 11px 14px calc(12px + env(safe-area-inset-bottom, 0px)) 14px;
            background: linear-gradient(180deg, rgba(12, 18, 32, 0.98) 0%, #070b14 100%);
            border-top: 1px solid rgba(56, 189, 248, 0.35);
            box-shadow: 0 -10px 28px rgba(0, 0, 0, 0.65);
            z-index: 10;
          }
        }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '920px',
          backgroundColor: '#0d1424',
          borderRadius: '18px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.78)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.985)',
          transition:
            'opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Top Action Bar */}
        <div className="scope-overlay-header">
          <div className="scope-header-title-row">
            <h3 style={{ margin: 0, fontSize: '17px', color: '#f1f5f9', fontWeight: '800' }}>
              {t('comparisonScopes') || 'Comparison Scopes'}
            </h3>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: '700',
                padding: '4px 11px',
                borderRadius: '999px',
                backgroundColor:
                  totalSelectedBooks > 0 ? 'rgba(56, 189, 248, 0.14)' : '#1e293b',
                color: totalSelectedBooks > 0 ? '#7dd3fc' : '#94a3b8',
                border:
                  totalSelectedBooks > 0
                    ? '1px solid rgba(56, 189, 248, 0.45)'
                    : '1px solid transparent'
              }}
            >
              {totalSelectedBooks > 0 && (
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: '#38bdf8',
                    boxShadow: '0 0 8px #38bdf8'
                  }}
                />
              )}
              <span>{renderBadgeSummary()}</span>
            </span>
          </div>

          <div className="scope-header-actions">
            <button
              type="button"
              onClick={handleSelectAllBooks}
              className="scope-bulk-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '7px 13px',
                fontSize: '12px',
                fontWeight: '700',
                borderRadius: '10px',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                backgroundColor: '#0f172a',
                color: '#7dd3fc',
                cursor: 'pointer'
              }}
            >
              {t('selectAllBooks') || 'Select All Books'}
            </button>
            <button
              type="button"
              onClick={handleClearAllBooks}
              className="scope-bulk-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '7px 13px',
                fontSize: '12px',
                fontWeight: '700',
                borderRadius: '10px',
                border: '1px solid rgba(251, 113, 133, 0.4)',
                backgroundColor: '#0f172a',
                color: '#fda4af',
                cursor: 'pointer'
              }}
            >
              {t('clearAll') || 'Clear All'}
            </button>
            <button
              type="button"
              onClick={handlePrimaryCta}
              disabled={totalSelectedChapters === 0}
              className="scope-top-done-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '7px 18px',
                fontSize: '13px',
                fontWeight: '800',
                borderRadius: '10px',
                border: '1px solid rgba(125, 211, 252, 0.8)',
                background:
                  totalSelectedChapters === 0
                    ? '#1e293b'
                    : 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
                color: totalSelectedChapters === 0 ? '#64748b' : '#ffffff',
                boxShadow:
                  totalSelectedChapters === 0
                    ? 'none'
                    : '0 0 16px rgba(56, 189, 248, 0.4)',
                cursor: totalSelectedChapters === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{getPrimaryCtaLabel()}</span>
            </button>
          </div>
        </div>

        {/* Two-Pane Master-Detail Body */}
        <div className="scope-overlay-panes">
          {/* Books Master List */}
          <div
            className="scope-books-pane"
            style={{
              borderInlineEnd: '1px solid rgba(30, 41, 59, 0.95)'
            }}
          >
            {booksList.map((book) => {
              const rangeEntry = ranges.find((r) => r.bookId === book.id);
              const selCount = rangeEntry ? rangeEntry.selectedChapters.length : 0;
              const isAll = selCount === book.maxCh;
              const isPartial = selCount > 0 && selCount < book.maxCh;
              const isFocused = focusedBook.id === book.id;

              return (
                <div
                  key={book.id}
                  onClick={() => setFocusedBookId(book.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    cursor: 'pointer',
                    backgroundColor: isFocused
                      ? 'rgba(56, 189, 248, 0.14)'
                      : 'transparent',
                    borderBottom: '1px solid rgba(30, 41, 59, 0.7)',
                    transition: 'background-color 0.12s'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      minWidth: 0
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isAll}
                      ref={(el) => {
                        if (el) el.indeterminate = isPartial;
                      }}
                      onChange={() => toggleWholeBook(book)}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        cursor: 'pointer',
                        width: '16px',
                        height: '16px',
                        accentColor: '#2563eb',
                        flexShrink: 0
                      }}
                    />
                    <span
                      style={{
                        fontSize: '13.5px',
                        fontWeight: isFocused || selCount > 0 ? '700' : '500',
                        color: isFocused
                          ? '#7dd3fc'
                          : selCount > 0
                          ? '#f1f5f9'
                          : '#94a3b8',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {getBookTitle(book)}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      backgroundColor:
                        selCount > 0 ? 'rgba(56, 189, 248, 0.18)' : '#162033',
                      color: selCount > 0 ? '#7dd3fc' : '#64748b',
                      border:
                        selCount > 0
                          ? '1px solid rgba(56, 189, 248, 0.35)'
                          : '1px solid transparent',
                      flexShrink: 0
                    }}
                  >
                    {selCount}/{book.maxCh}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Chapters Detail Grid */}
          <div className="scope-chapters-pane">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '12px',
                marginBottom: '14px',
                borderBottom: '1px dashed rgba(51, 65, 85, 0.85)',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <div>
                <span style={{ fontSize: '16px', fontWeight: '800', color: '#7dd3fc' }}>
                  {getBookTitle(focusedBook)}
                </span>
                <span
                  style={{
                    fontSize: '13px',
                    color: '#94a3b8',
                    marginInlineStart: '8px'
                  }}
                >
                  ({focusedSelectedChapters.length}/{focusedBook.maxCh} {t('chapters')})
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleBookChaptersAction(focusedBook, 'all')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    borderRadius: '8px',
                    border: isAllFocusedSelected
                      ? '1px solid #38bdf8'
                      : '1px solid rgba(56, 189, 248, 0.45)',
                    background: isAllFocusedSelected
                      ? 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)'
                      : '#0f172a',
                    color: isAllFocusedSelected ? '#ffffff' : '#7dd3fc',
                    cursor: 'pointer'
                  }}
                >
                  {t('all') || 'All'}
                </button>
                <button
                  type="button"
                  onClick={() => handleBookChaptersAction(focusedBook, 'none')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    borderRadius: '8px',
                    border: '1px solid rgba(51, 65, 85, 0.85)',
                    backgroundColor: '#0f172a',
                    color: '#94a3b8',
                    cursor: 'pointer'
                  }}
                >
                  {t('none') || 'None'}
                </button>
              </div>
            </div>

            <div className="chapter-grid">
              {Array.from({ length: focusedBook.maxCh }, (_, i) => i + 1).map((ch) => {
                const isSelected = focusedSelectedChapters.includes(ch);
                return (
                  <button
                    type="button"
                    key={ch}
                    className={`chapter-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleBookChaptersAction(focusedBook, 'toggle', ch)}
                  >
                    {numberToHebrew(ch)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stitch-Inspired Sticky Mobile Bottom CTA Bar */}
        <div className="scope-mobile-footer">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              fontSize: '12.5px',
              fontWeight: '600',
              color: totalSelectedChapters > 0 ? '#cbd5e1' : '#64748b'
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: totalSelectedChapters > 0 ? '#34d399' : '#475569',
                boxShadow: totalSelectedChapters > 0 ? '0 0 8px #34d399' : 'none',
                flexShrink: 0
              }}
            />
            <span>{renderFooterStatusText()}</span>
          </div>

          <button
            type="button"
            onClick={handlePrimaryCta}
            disabled={totalSelectedChapters === 0}
            style={{
              width: '100%',
              height: '50px',
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              borderRadius: '14px',
              border:
                totalSelectedChapters === 0
                  ? '1px solid rgba(51, 65, 85, 0.8)'
                  : '1.5px solid rgba(125, 211, 252, 0.9)',
              background:
                totalSelectedChapters === 0
                  ? '#1e293b'
                  : 'linear-gradient(90deg, #2563eb 0%, #3b82f6 50%, #0ea5e9 100%)',
              color: totalSelectedChapters === 0 ? '#64748b' : '#ffffff',
              fontSize: '15px',
              fontWeight: '800',
              letterSpacing: '0.01em',
              boxShadow:
                totalSelectedChapters === 0
                  ? 'none'
                  : '0 0 26px rgba(56, 189, 248, 0.48), 0 6px 18px rgba(0, 0, 0, 0.45)',
              cursor: totalSelectedChapters === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.16s ease'
            }}
          >
            {/* Start Checkmark Badge */}
            <span
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '999px',
                backgroundColor:
                  totalSelectedChapters === 0
                    ? 'rgba(15, 23, 42, 0.5)'
                    : 'rgba(255, 255, 255, 0.18)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>

            {/* Centered Action Text */}
            <span style={{ flex: 1, textAlign: 'center' }}>{getPrimaryCtaLabel()}</span>

            {/* End Directional Chevron */}
            <span
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '999px',
                backgroundColor:
                  totalSelectedChapters === 0
                    ? 'rgba(15, 23, 42, 0.5)'
                    : 'rgba(255, 255, 255, 0.18)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transform: isRTL ? 'rotate(180deg)' : 'none' }}
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ScopeSelectorOverlay;