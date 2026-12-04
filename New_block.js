  /* ---------- Legal links, sign-up agreement, empty states, count labels ---------- */
  var MORE_I18N = {
    en: {
      'auth.agreeText': 'I have read and agree to the {terms}, the {privacy} and the {refund}, and I confirm that I am 18 or older.',
      'auth.terms': 'Terms of Service',
      'auth.privacy': 'Privacy Policy',
      'auth.refund': 'Refund Policy',
      'auth.guidelines': 'Community Guidelines',
      'p.legal': 'Legal',
      'rq.emptyTitle': 'No requests yet',
      'rq.emptyText': 'When someone asks to book your listing, or you ask to book one, it shows up here.',
      'b.emptyTitle': 'No bookings yet',
      'b.emptyText': 'Accepted and finished stays show up here.',
      'empty.explore': 'Explore listings'
    },
    ar: {
      'auth.agreeText': 'أقر بأنني قرأت ووافقت على {terms} و{privacy} و{refund}، وأؤكد أن عمري 18 عامًا أو أكثر.',
      'auth.terms': 'شروط الخدمة',
      'auth.privacy': 'سياسة الخصوصية',
      'auth.refund': 'سياسة الاسترداد',
      'auth.guidelines': 'إرشادات المجتمع',
      'p.legal': 'قانوني',
      'rq.emptyTitle': 'لا توجد طلبات بعد',
      'rq.emptyText': 'عندما يطلب أحد حجز إعلانك، أو تطلب أنت حجز إعلان، سيظهر هنا.',
      'b.emptyTitle': 'لا توجد حجوزات بعد',
      'b.emptyText': 'تظهر هنا الإقامات المقبولة والمنتهية.',
      'empty.explore': 'تصفح الإعلانات'
    }
  };

  function addMoreI18n() {
    if (typeof I18N === 'undefined') { return false; }
    Object.keys(MORE_I18N).forEach(function (l) {
      I18N[l] = I18N[l] || {};
      Object.keys(MORE_I18N[l]).forEach(function (k) { I18N[l][k] = MORE_I18N[l][k]; });
    });
    return true;
  }
  if (!addMoreI18n()) {
    window.addEventListener('DOMContentLoaded', addMoreI18n);
    window.addEventListener('load', addMoreI18n);
  }

  function ensureLegalStyles() {
    if (document.getElementById('legalStyles')) { return; }
    var st = document.createElement('style');
    st.id = 'legalStyles';
    st.textContent = [
      'input[type=date]{direction:ltr;text-align:left}',
      '.agree{display:flex;align-items:flex-start;gap:10px;margin:14px 0 4px;padding:10px 12px;border:1px solid rgba(128,128,128,.35);border-radius:12px;font-size:13px;line-height:1.5;cursor:pointer}',
      '.agree input{flex:0 0 20px;width:20px;min-width:20px;height:20px;margin:2px 0 0;padding:0;accent-color:#14b8a6}',
      '.agree a{color:#14b8a6;font-weight:600;text-decoration:underline}',
      '.btn:disabled{opacity:.5;cursor:not-allowed}',
      '.empty-col{display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 16px;margin:12px 6px;border:2px dashed rgba(128,128,128,.35);border-radius:16px}',
      '.empty-col svg{width:56px;height:56px;opacity:.55;margin-bottom:10px}',
      '.empty-col h3{margin:0 0 4px}',
      '.empty-col .btn{margin-top:14px}',
      '.legal-links{display:flex;flex-wrap:wrap;gap:8px 18px}',
      '.legal-links a{color:inherit;text-decoration:underline;font-size:14px}'
    ].join('');
    document.head.appendChild(st);
  }
  ensureLegalStyles();

  function legalLink(file, key) {
    return '<a href="' + file + '" target="_blank" rel="noopener">' + esc(t(key)) + '</a>';
  }

  function legalAgreeHtml() {
    return '<label class="agree"><input type="checkbox" id="agree"><span>' +
      t('auth.agreeText', { terms: legalLink('terms.html', 'auth.terms'), privacy: legalLink('privacy.html', 'auth.privacy'), refund: legalLink('refund.html', 'auth.refund') }) +
      '</span></label>';
  }

  function legalLinksHtml() {
    return '<div class="card"><b>' + esc(t('p.legal')) + '</b><div class="legal-links" style="margin-top:8px">' +
      legalLink('terms.html', 'auth.terms') + legalLink('privacy.html', 'auth.privacy') +
      legalLink('refund.html', 'auth.refund') + legalLink('guidelines.html', 'auth.guidelines') + '</div></div>';
  }

  function countLabel(v, kind) {
    var one = kind === 'rq' ? tf('rq.unit1', 'request', 'طلب') : tf('b.unit1', 'booking', 'حجز');
    var many = kind === 'rq' ? tf('rq.unit', 'requests', 'طلبات') : tf('b.unit', 'bookings', 'حجوزات');
    return v + ' ' + (v === 1 ? one : many);
  }

  var CAL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';

  function emptyStateHtml(kind) {
    var req = kind === 'requests';
    var art = req ? INBOX_SVG.replace(' width="26" height="26"', '') : CAL_SVG;
    return '<div class="empty-col">' + art + '<h3>' + esc(t(req ? 'rq.emptyTitle' : 'b.emptyTitle')) + '</h3>' +
      '<p class="muted">' + esc(t(req ? 'rq.emptyText' : 'b.emptyText')) + '</p>' +
      '<button class="btn small" data-go="explore">' + esc(t('empty.explore')) + '</button></div>';
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-go]') : null;
    if (b) { go(b.getAttribute('data-go')); }
  });

