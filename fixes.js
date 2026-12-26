/* Luplex fixes: cancel buttons, bigger tap targets, screen reader labels */
'use strict';
(function () {
  I18N.en['b.status.CANCELLED'] = 'Cancelled';
  I18N.ar['b.status.CANCELLED'] = 'ملغي';
  I18N.en['err.CANNOT_CANCEL'] = 'This booking can no longer be cancelled.';
  I18N.ar['err.CANNOT_CANCEL'] = 'لم يعد من الممكن إلغاء هذا الحجز.';
  I18N.en['of.label'] = 'Your price';
  I18N.en['of.same'] = 'Same price';
  I18N.en['of.mine'] = 'My offer';
  I18N.en['of.range'] = 'Listed {p}. You can offer {a} to {b}.';
  I18N.en['of.send'] = 'Send offer';
  I18N.en['of.allow'] = 'Allow offers';
  I18N.en['of.allowNote'] = 'Renters can offer down to 70% of your price.';
  I18N.en['of.saved'] = 'Saved';
  I18N.en['of.theirs'] = 'Their offer';
  I18N.en['of.yours'] = 'Your offer';
  I18N.en['of.listed'] = 'Listed {p} ({n}% less).';
  I18N.en['of.accept'] = 'Accept offer';
  I18N.en['err.OFFER_OUT_OF_RANGE'] = 'Your offer must be between 70% and 100% of the listed price.';
  I18N.en['err.OFFERS_OFF'] = 'This host is not taking offers.';
  I18N.ar['of.label'] = 'سعرك';
  I18N.ar['of.same'] = 'نفس السعر';
  I18N.ar['of.mine'] = 'عرضي';
  I18N.ar['of.range'] = 'السعر المعلن {p}. يمكنك عرض من {a} إلى {b}.';
  I18N.ar['of.send'] = 'إرسال العرض';
  I18N.ar['of.allow'] = 'السماح بالعروض';
  I18N.ar['of.allowNote'] = 'يمكن للمستأجرين عرض حتى 70% من سعرك.';
  I18N.ar['of.saved'] = 'تم الحفظ';
  I18N.ar['of.theirs'] = 'عرض المستأجر';
  I18N.ar['of.yours'] = 'عرضك';
  I18N.ar['of.listed'] = 'السعر المعلن {p} (أقل بنسبة {n}%).';
  I18N.ar['of.accept'] = 'قبول العرض';
  I18N.ar['err.OFFER_OUT_OF_RANGE'] = 'يجب أن يكون عرضك بين 70% و100% من السعر المعلن.';
  I18N.ar['err.OFFERS_OFF'] = 'هذا المضيف لا يستقبل عروضاً.';
  I18N.en['err.LINKS_NOT_ALLOWED'] = 'Links aren\'t allowed. Remove it and try again.';
  I18N.ar['err.LINKS_NOT_ALLOWED'] = 'الروابط غير مسموحة. احذف الرابط وحاول مرة أخرى.';
  I18N.en['err.DAILY_LIMIT'] = 'You reached the daily limit. Try again tomorrow.';
  I18N.ar['err.DAILY_LIMIT'] = 'وصلت إلى الحد اليومي. حاول مرة أخرى غداً.';
  I18N.en['err.TOO_FAST'] = 'You are sending messages too fast. Wait a moment.';
  I18N.ar['err.TOO_FAST'] = 'أنت ترسل الرسائل بسرعة كبيرة. انتظر لحظة.';

  var css = document.createElement('style');
  css.textContent = '.cpills{gap:8px}.cpill{min-height:36px;padding:7px 16px!important;font-size:13px!important}#rn{padding:11px!important;margin:-5px!important}';
  document.head.appendChild(css);

  var TEXT = {
    cancel: { en: ['Cancel request', 'Cancel this request?', 'Request cancelled.'], ar: ['إلغاء الطلب', 'هل تريد إلغاء هذا الطلب؟', 'تم إلغاء الطلب.'] },
    booking: { en: ['Cancel booking', 'Cancel this booking? The other person will be told.', 'Booking cancelled.'], ar: ['إلغاء الحجز', 'هل تريد إلغاء هذا الحجز؟ سيتم إبلاغ الطرف الآخر.', 'تم إلغاء الحجز.'] },
    end: { en: ['End stay', 'End this stay now? The other person will be told.', 'Stay ended.'], ar: ['إنهاء الإقامة', 'هل تريد إنهاء هذه الإقامة الآن؟ سيتم إبلاغ الطرف الآخر.', 'تم إنهاء الإقامة.'] }
  };

  function today() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  }

  async function addButtons(view, attr, redraw) {
    if (!state.view || state.view.name !== view) { return; }
    var all;
    try { all = await rpc('my_bookings_v2'); } catch (e) { return; }
    var byId = {};
    all.forEach(function (b) { byId[b.id] = b; });
    var who = {};
    if (view === 'bookings') {
      try { (await rpc('my_cancellations')).forEach(function (c) { who[c.booking_id] = c; }); } catch (e) { /* optional */ }
    }
    $$('[' + attr + '="chat"]').forEach(function (chat) {
      var b = byId[chat.getAttribute('data-id')];
      var row = chat.parentNode;
      if (!b || row.querySelector('.lxcancel')) { return; }
      var c = b && who[b.id];
      if (c && !row.parentNode.querySelector('.lxwho')) {
        var ar = lang === 'ar';
        var verb = b.status === 'CANCELLED' ? (ar ? 'ألغاه' : 'Cancelled by') : (ar ? 'أنهاها' : 'Ended by');
        var line = document.createElement('div');
        line.className = 'muted lxwho';
        line.textContent = verb + ' ' + (c.by_me ? (ar ? 'أنت' : 'you') : c.by_name) + ' · ' + fmtDateTime(c.cancelled_at);
        row.parentNode.insertBefore(line, row);
      }
      var kind = null;
      if (b.status === 'REQUESTED' && b.my_role === 'RENTER') { kind = 'cancel'; }
      if (b.status === 'ACCEPTED') { kind = String(b.starts_on) > today() ? 'booking' : 'end'; }
      if (!kind) { return; }
      var words = TEXT[kind][lang === 'ar' ? 'ar' : 'en'];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn small ghost lxcancel';
      btn.textContent = words[0];
      btn.addEventListener('click', async function () {
        if (!window.confirm(words[1])) { return; }
        btn.disabled = true;
        var ok = await guard(function () { return rpc('cancel_booking', { p_booking_id: b.id }); });
        if (ok === null) { btn.disabled = false; return; }
        toast(words[2]);
        state.cache = {};
        redraw();
      });
      row.appendChild(btn);
    });
  }

  var oldBookings = window.viewBookings;
  window.viewBookings = async function () {
    await oldBookings.apply(this, arguments);
    await addButtons('bookings', 'data-a', window.viewBookings);
  };
  var oldRequests = window.viewRequests;
  window.viewRequests = async function () {
    await oldRequests.apply(this, arguments);
    await addButtons('requests', 'data-rq', window.viewRequests);
  };

  function label() {
    var ar = lang === 'ar';
    $$('#backBtn:not([aria-label])').forEach(function (b) { b.setAttribute('aria-label', ar ? 'رجوع' : 'Back'); });
    $$('.heart:not([aria-label])').forEach(function (b) { b.setAttribute('aria-label', ar ? 'حفظ الإعلان' : 'Save listing'); });
  }
  var root = document.getElementById('app');
  if (root) { new MutationObserver(label).observe(root, { childList: true, subtree: true }); label(); }
}());
