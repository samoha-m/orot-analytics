import React, { useState } from 'react';

const CONTACT_EMAIL = 'OrotBibleAnalyticsEngine@gmail.com';

function InfoModal({ isOpen, onClose, t, lang }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isRTL = lang === 'he' || lang === 'fa';
  const isHe = lang === 'he';

  const modes = [
    { title: t('exact'), desc: t('infoExactDesc'), badgeColor: '#7dd3fc', badgeBg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)' },
    { title: t('root'), desc: t('infoRootDesc'), badgeColor: '#7dd3fc', badgeBg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.35)' },
    { title: t('letter'), desc: t('infoLetterDesc'), badgeColor: '#6ee7b7', badgeBg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.35)' },
    { title: t('acronym'), desc: t('infoAcronymDesc'), badgeColor: '#fde68a', badgeBg: 'rgba(251, 191, 36, 0.14)', border: 'rgba(251, 191, 36, 0.35)' },
    { title: t('gematria'), desc: t('infoGematriaDesc'), badgeColor: '#fde68a', badgeBg: 'rgba(251, 191, 36, 0.14)', border: 'rgba(251, 191, 36, 0.35)' },
    { title: t('els'), desc: t('infoElsDesc'), badgeColor: '#c4b5fd', badgeBg: 'rgba(167, 139, 250, 0.14)', border: 'rgba(167, 139, 250, 0.35)' }
  ];

  const contactTitle = isHe
    ? 'הערות ורעיונות חדשים'
    : lang === 'fa'
    ? 'نظرات و ایده‌های جدید'
    : 'Comments & New Ideas';

  const contactDesc = isHe
    ? 'נשמח לשמוע הערות, הצעות לשיפור ורעיונות חדשים:'
    : lang === 'fa'
    ? 'خوشحال می‌شویم نظرات، پیشنهادها و ایده‌های جدید شما را دریافت کنیم:'
    : 'Have comments, feedback, or new ideas? Reach out to us:';

  const copyLabel = copied
    ? isHe
      ? 'הועתק'
      : lang === 'fa'
      ? 'کپی شد'
      : 'Copied'
    : isHe
    ? 'העתק'
    : lang === 'fa'
    ? 'کپی'
    : 'Copy';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      onClick={onClose}
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        backgroundColor: 'rgba(4, 7, 15, 0.72)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        fontFamily: 'inherit'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '540px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          textAlign: isRTL ? 'right' : 'left',
          backgroundColor: '#0d1424',
          borderRadius: '16px',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
          fontFamily: 'inherit'
        }}
      >
        {/* Pinned Header */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px 13px 20px',
            borderBottom: '1px solid rgba(30, 41, 59, 0.95)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(56, 189, 248, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#38bdf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <h3
              style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: '700',
                lineHeight: 1.2,
                color: '#e2e8f0',
                fontFamily: 'inherit'
              }}
            >
              {isHe ? (
                <>
                  אודות <span style={{ color: '#ffffff' }}>אורות</span>
                </>
              ) : (
                t('infoTitle')
              )}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid rgba(51, 65, 85, 0.85)',
              backgroundColor: '#0f172a',
              color: '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '14px 20px'
          }}
        >
          {/* Intro */}
          <p style={{ margin: '0 0 14px 0', fontSize: '13.5px', lineHeight: '1.6', color: '#cbd5e1' }}>
            {isHe ? (
              <>
                <strong style={{ fontWeight: '700', color: '#ffffff' }}>אורות</strong> הוא מנוע מחקר וניתוח לטקסט המקראי, המשלב השוואת מונחים, חקר שורשים, ראשי וסופי תיבות, גימטריה ודילוגי אותיות.
              </>
            ) : (
              t('infoIntro')
            )}
          </p>

          {/* Search Modes */}
          <div
            style={{
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: '#94a3b8',
              marginBottom: '8px'
            }}
          >
            {t('infoModesTitle')}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '12px' }}>
            {modes.map((m) => (
              <div
                key={m.title}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '8px 11px',
                  borderRadius: '10px',
                  backgroundColor: '#090e1a',
                  border: '1px solid rgba(30, 41, 59, 0.95)'
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: m.badgeBg,
                    color: m.badgeColor,
                    border: `1px solid ${m.border}`,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    marginTop: '1px'
                  }}
                >
                  {m.title}
                </span>
                <span style={{ fontSize: '12.5px', lineHeight: '1.5', color: '#cbd5e1' }}>
                  {m.desc}
                </span>
              </div>
            ))}
          </div>

          {/* Tip Banner */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(251, 191, 36, 0.12)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              color: '#fde68a',
              fontSize: '12.5px',
              lineHeight: '1.5',
              fontWeight: '500'
            }}
          >
            {isHe ? (
              <>
                טיפ: לחצו על כל עמודה בגרף לצפייה בפסוקים המלאים למטה, או על סמל <strong style={{ fontWeight: '700', color: '#ffffff' }}>אורות</strong> לחזרה למסך הפתיחה.
              </>
            ) : (
              t('infoTip')
            )}
          </div>
        </div>

        {/* Always-Visible Pinned Contact Footer */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 20px 15px 20px',
            backgroundColor: '#090e1a',
            borderTop: '1px solid rgba(56, 189, 248, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: '7px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '6px',
                backgroundColor: 'rgba(56, 189, 248, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#38bdf8',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9' }}>
              {contactTitle}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: '12px', lineHeight: '1.45', color: '#94a3b8' }}>
            {contactDesc}
          </p>

          <div
            dir="ltr"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '7px 10px',
              borderRadius: '8px',
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(51, 65, 85, 0.8)'
            }}
          >
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              style={{
                color: '#7dd3fc',
                fontSize: '12.5px',
                fontWeight: '600',
                textDecoration: 'none',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {CONTACT_EMAIL}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: copied
                  ? '1px solid rgba(52, 211, 153, 0.5)'
                  : '1px solid rgba(56, 189, 248, 0.4)',
                backgroundColor: copied
                  ? 'rgba(52, 211, 153, 0.14)'
                  : 'rgba(56, 189, 248, 0.12)',
                color: copied ? '#6ee7b7' : '#7dd3fc',
                fontSize: '11.5px',
                fontWeight: '700',
                fontFamily: 'inherit',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              {copyLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InfoModal;