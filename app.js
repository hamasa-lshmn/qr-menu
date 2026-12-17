/* ---------------------------------------------------------
   منيو — demo QR menu
   Customer menu  (#/)
   Owner panel    (#/admin)
   QR page        (#/qr)
   --------------------------------------------------------- */
(function () {
  'use strict';

  var STORE_KEY = 'matam-menu-v1';
  var ADMIN_KEY = 'matam-admin-ok';

  var view = document.getElementById('view');
  var toastEl = document.getElementById('toast');
  var sheetRoot = document.getElementById('sheet-root');

  var data = loadData();
  var cart = {};
  var adminOk = sessionStorage.getItem(ADMIN_KEY) === '1';
  var mode = 'menu';
  var spy = null;
  var toastTimer = null;
  var saveTimer = null;

  /* ---------------- helpers ---------------- */

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return clone(window.DEMO_MENU);
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.restaurant || !Array.isArray(parsed.categories)) return clone(window.DEMO_MENU);
      return parsed;
    } catch (e) {
      return clone(window.DEMO_MENU);
    }
  }

  function saveData() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    var v = Number(n) || 0;
    return v.toLocaleString('en-US');
  }

  function currency() { return data.restaurant.currency || 'ج.م'; }

  function arIndex(i) {
    var digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    var s = String(i);
    return s.split('').map(function (d) { return digits[Number(d)]; }).join('');
  }

  function countLabel(n) {
    if (n === 1) return 'صنف واحد';
    if (n === 2) return 'صنفين';
    if (n <= 10) return n + ' أصناف';
    return n + ' صنف';
  }

  function findItem(id) {
    for (var i = 0; i < data.categories.length; i++) {
      var items = data.categories[i].items;
      for (var j = 0; j < items.length; j++) {
        if (items[j].id === id) return { cat: data.categories[i], item: items[j] };
      }
    }
    return null;
  }

  function findItemIn(d, id) {
    for (var i = 0; i < d.categories.length; i++) {
      for (var j = 0; j < d.categories[i].items.length; j++) {
        if (d.categories[i].items[j].id === id) return { cat: d.categories[i], item: d.categories[i].items[j] };
      }
    }
    return null;
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function cartEntries() {
    var out = [];
    Object.keys(cart).forEach(function (id) {
      var found = findItem(id);
      if (found && cart[id] > 0) out.push({ item: found.item, qty: cart[id] });
    });
    return out;
  }

  function cartCount() {
    return Object.keys(cart).reduce(function (n, id) { return n + (cart[id] > 0 ? cart[id] : 0); }, 0);
  }

  function cartTotal() {
    return cartEntries().reduce(function (sum, e) { return sum + e.item.price * e.qty; }, 0);
  }

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  /* ---------------- order message ---------------- */

  function buildOrderMessage(d, c, info) {
    var cur = d.restaurant.currency || 'ج.م';
    var lines = [];
    lines.push('أوردر جديد من ' + d.restaurant.name);
    if (info.name) lines.push('الاسم: ' + info.name);
    if (info.place) lines.push('المكان: ' + info.place);
    lines.push('————————————');
    var total = 0;
    Object.keys(c).forEach(function (id) {
      var qty = c[id];
      if (!qty) return;
      var found = findItemIn(d, id);
      if (!found) return;
      var sum = found.item.price * qty;
      total += sum;
      lines.push(qty + ' × ' + found.item.name + ' = ' + sum + ' ' + cur);
    });
    lines.push('————————————');
    lines.push('الإجمالي: ' + total + ' ' + cur);
    if (info.notes) lines.push('ملاحظات: ' + info.notes);
    return lines.join('\n');
  }

  function waLink(d, msg) {
    var digits = String(d.restaurant.whatsapp || '').replace(/[^0-9]/g, '');
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msg);
  }

  window.__menu = { buildOrderMessage: buildOrderMessage, waLink: waLink, getData: function () { return data; } };

  /* ---------------- shared chrome ---------------- */

  function topbar(active) {
    var name = data.restaurant.name || 'المنيو';
    return '' +
      '<header class="topbar">' +
        '<div class="brand"><span class="dot"></span>' + esc(name) + '</div>' +
        '<div class="top-actions">' +
          '<a class="ghost-link" href="#/qr"' + (active === 'qr' ? ' aria-current="page"' : '') + '>QR</a>' +
          '<a class="ghost-link" href="#/admin"' + (active === 'admin' ? ' aria-current="page"' : '') + '>إدارة</a>' +
        '</div>' +
      '</header>';
  }

  function footer() {
    return '' +
      '<footer class="foot">' +
        '<div class="demo-note">' + esc(data.restaurant.note || '') + '</div>' +
        '<div>المنيو بيتحدّث لحظياً من لوحة صاحب المطعم، والأوردر بيوصل على واتساب المطعم.</div>' +
        '<div class="foot-links"><a href="#/qr">كود QR</a><a href="#/admin">لوحة صاحب المطعم</a></div>' +
      '</footer>';
  }

  /* ---------------- customer menu ---------------- */

  function itemHtml(it) {
    var qty = cart[it.id] || 0;
    return '' +
      '<li class="item' + (it.available ? '' : ' is-off') + '" data-id="' + esc(it.id) + '">' +
        '<div class="item-main">' +
          '<div class="item-title"><h3>' + esc(it.name) + '</h3>' +
            (it.available ? '' : '<span class="badge-off">خلصان النهاردة</span>') +
          '</div>' +
          (it.desc ? '<p class="item-desc">' + esc(it.desc) + '</p>' : '') +
          '<div class="item-price"><span class="num">' + money(it.price) + '</span><span class="cur">' + esc(currency()) + '</span></div>' +
        '</div>' +
        '<div class="item-side">' + sideHtml(it, qty) + '</div>' +
      '</li>';
  }

  function sideHtml(it, qty) {
    if (!it.available) return '';
    if (qty > 0) {
      return '<div class="stepper">' +
        '<button type="button" data-act="dec" data-id="' + esc(it.id) + '" aria-label="قلل ' + esc(it.name) + '">−</button>' +
        '<span class="qty">' + qty + '</span>' +
        '<button type="button" data-act="inc" data-id="' + esc(it.id) + '" aria-label="زود ' + esc(it.name) + '">+</button>' +
      '</div>';
    }
    return '<button type="button" class="add-btn" data-act="inc" data-id="' + esc(it.id) + '" aria-label="ضيف ' + esc(it.name) + '">+</button>';
  }

  function renderMenu() {
    mode = 'menu';
    var r = data.restaurant;

    var chips = data.categories.map(function (c, i) {
      return '<button type="button" class="chip" data-act="jump" data-target="' + esc(c.id) + '" aria-current="' + (i === 0) + '">' + esc(c.name) + '</button>';
    }).join('');

    var sections = data.categories.map(function (c, i) {
      return '' +
        '<section class="cat" id="cat-' + esc(c.id) + '" data-cat="' + esc(c.id) + '">' +
          '<header class="cat-head">' +
            '<span class="cat-num">' + arIndex(i + 1) + '</span>' +
            '<h2>' + esc(c.name) + '</h2>' +
            '<span class="cat-count">' + countLabel(c.items.length) + '</span>' +
          '</header>' +
          '<ul class="items">' + c.items.map(itemHtml).join('') + '</ul>' +
        '</section>';
    }).join('');

    view.innerHTML = '' +
      topbar('menu') +
      '<header class="hero">' +
        '<div class="stamp">نسخة تجريبية</div>' +
        '<h1>' + esc(r.name) + '</h1>' +
        '<p class="tagline">' + esc(r.tagline || '') + '</p>' +
        (r.hours ? '<p class="hours">' + esc(r.hours) + '</p>' : '') +
      '</header>' +
      '<nav class="catnav" aria-label="أقسام المنيو">' + chips + '</nav>' +
      '<main class="menu">' + sections + '</main>' +
      footer() +
      '<div class="cartbar">' +
        '<div class="cartbar-inner">' +
          '<div class="cart-info"><span class="cart-count"></span><span class="cart-total"></span></div>' +
          '<button type="button" class="cart-go" data-act="open-order">كمّل الأوردر</button>' +
        '</div>' +
      '</div>';

    syncCart();
    observeSections();
  }

  function syncCart() {
    var nodes = view.querySelectorAll('.item');
    for (var i = 0; i < nodes.length; i++) {
      var li = nodes[i];
      var id = li.getAttribute('data-id');
      var found = findItem(id);
      if (!found) continue;
      var side = li.querySelector('.item-side');
      if (side) side.innerHTML = sideHtml(found.item, cart[id] || 0);
    }
    var bar = view.querySelector('.cartbar');
    if (!bar) return;
    var n = cartCount();
    bar.classList.toggle('is-visible', n > 0);
    var c = bar.querySelector('.cart-count');
    var t = bar.querySelector('.cart-total');
    if (c) c.textContent = countLabel(n);
    if (t) t.textContent = money(cartTotal()) + ' ' + currency();
  }

  function observeSections() {
    if (spy) spy.disconnect();
    if (!('IntersectionObserver' in window)) return;
    var chips = {};
    var chipNodes = view.querySelectorAll('.chip');
    for (var i = 0; i < chipNodes.length; i++) chips[chipNodes[i].getAttribute('data-target')] = chipNodes[i];
    spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.getAttribute('data-cat');
        Object.keys(chips).forEach(function (k) { chips[k].setAttribute('aria-current', String(k === id)); });
      });
    }, { rootMargin: '-120px 0px -70% 0px', threshold: 0 });
    var sections = view.querySelectorAll('.cat');
    for (var j = 0; j < sections.length; j++) spy.observe(sections[j]);
  }

  /* ---------------- order sheet ---------------- */

  function openSheet() {
    var entries = cartEntries();
    if (!entries.length) return;

    var lines = entries.map(function (e) {
      return '<li><span>' + e.qty + ' × ' + esc(e.item.name) + '</span><span>' + money(e.item.price * e.qty) + ' ' + esc(currency()) + '</span></li>';
    }).join('');

    var phone = String(data.restaurant.whatsapp || '').replace(/[^0-9]/g, '');

    sheetRoot.innerHTML = '' +
      '<div class="backdrop" data-act="close-sheet"></div>' +
      '<aside class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
        '<div class="grab"></div>' +
        '<h2 id="sheet-title">أوردرك</h2>' +
        '<p class="sub">راجع طلبك واكتب اسمك — الأوردر هيتبعت على واتساب المطعم زي ما هو.</p>' +
        '<ul class="order-lines">' + lines + '</ul>' +
        '<div class="order-total"><span>الإجمالي</span><span>' + money(cartTotal()) + ' ' + esc(currency()) + '</span></div>' +
        '<form id="order-form" novalidate>' +
          '<div class="field" data-field="name">' +
            '<label for="f-name">اسمك</label>' +
            '<input id="f-name" name="name" type="text" autocomplete="name" placeholder="مثال: أحمد" />' +
            '<div class="err">اكتب اسمك الأول عشان المطعم يعرف الأوردر لمين</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-place">الترابيزة أو العنوان</label>' +
            '<input id="f-place" name="place" type="text" placeholder="ترابيزة ٤ أو عنوان التوصيل" />' +
          '</div>' +
          '<div class="field">' +
            '<label for="f-notes">ملاحظات (اختياري)</label>' +
            '<textarea id="f-notes" name="notes" rows="2" placeholder="مثال: بدون بصل، الصلصة لوحدها"></textarea>' +
          '</div>' +
          '<button class="btn btn-primary btn-block" type="submit">ابعت الأوردر على واتساب</button>' +
          '<p class="pin-hint" style="margin:10px 0 12px">رقم واتساب المطعم الحالي: <span dir="ltr">' + esc(phone) + '</span> — وهمي في النسخة التجريبية، وبيتغير من لوحة الإدارة.</p>' +
          '<button class="btn btn-ghost btn-block" type="button" data-act="close-sheet">لسه بشوف المنيو</button>' +
        '</form>' +
      '</aside>';

    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {
      var b = sheetRoot.querySelector('.backdrop');
      var s = sheetRoot.querySelector('.sheet');
      if (b) b.classList.add('is-open');
      if (s) s.classList.add('is-open');
      var first = sheetRoot.querySelector('#f-name');
      if (first) first.focus({ preventScroll: true });
    });
  }

  function closeSheet() {
    var b = sheetRoot.querySelector('.backdrop');
    var s = sheetRoot.querySelector('.sheet');
    if (b) b.classList.remove('is-open');
    if (s) s.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () { sheetRoot.innerHTML = ''; }, 240);
  }

  function submitOrder(form) {
    var nameInput = form.querySelector('#f-name');
    var name = nameInput.value.trim();
    var field = form.querySelector('[data-field="name"]');
    if (!name) {
      field.classList.add('is-error');
      nameInput.focus();
      return;
    }
    field.classList.remove('is-error');

    var msg = buildOrderMessage(data, cart, {
      name: name,
      place: form.querySelector('#f-place').value.trim(),
      notes: form.querySelector('#f-notes').value.trim()
    });
    var url = waLink(data, msg);
    window.open(url, '_blank', 'noopener');
    closeSheet();
    toast('جهزنا الأوردر — كمّل الإرسال جوه واتساب');
  }

  /* ---------------- owner panel ---------------- */

  function renderPin() {
    mode = 'pin';
    view.innerHTML = '' +
      topbar('admin') +
      '<div class="page">' +
        '<div class="pin-box">' +
          '<h1 style="font-size:24px;margin:0">لوحة صاحب المطعم</h1>' +
          '<p class="page-sub" style="margin-top:8px">من هنا تعدّل الأصناف والأسعار واللي خلص، والمنيو بيتحدّث على طول.</p>' +
          '<form id="pin-form">' +
            '<input id="pin" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••" aria-label="كود الدخول" />' +
            '<button class="btn btn-primary btn-block" type="submit">دخول</button>' +
          '</form>' +
          '<p class="pin-hint">PIN التجربة: ' + esc(data.pin) + '</p>' +
          '<p class="pin-hint"><a href="#/">رجع للمنيو</a></p>' +
        '</div>' +
      '</div>';
    var input = view.querySelector('#pin');
    if (input) input.focus();
  }

  function renderAdmin() {
    if (!adminOk) { renderPin(); return; }
    mode = 'admin';

    var rest = '' +
      '<div class="card">' +
        '<h2><span class="idx">٠١</span> بيانات المطعم</h2>' +
        '<div class="field"><label>اسم المطعم</label><input type="text" data-bind="name" value="' + esc(data.restaurant.name) + '" /></div>' +
        '<div class="field"><label>الوصف تحت الاسم</label><input type="text" data-bind="tagline" value="' + esc(data.restaurant.tagline) + '" /></div>' +
        '<div class="grid-2">' +
          '<div class="field"><label>رقم واتساب المطعم (دولي بدون +)</label><input type="text" dir="ltr" data-bind="whatsapp" value="' + esc(data.restaurant.whatsapp) + '" /></div>' +
          '<div class="field"><label>العملة</label><input type="text" data-bind="currency" value="' + esc(data.restaurant.currency) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>مواعيد العمل</label><input type="text" data-bind="hours" value="' + esc(data.restaurant.hours || '') + '" /></div>' +
        '<div class="field"><label>ملاحظة أسفل المنيو</label><input type="text" data-bind="note" value="' + esc(data.restaurant.note || '') + '" /></div>' +
      '</div>';

    var cats = data.categories.map(function (c, ci) {
      var items = c.items.map(function (it) {
        return '' +
          '<div class="item-edit" data-item-row="' + esc(it.id) + '">' +
            '<div class="row">' +
              '<input type="text" data-item="' + esc(it.id) + '" data-field="name" value="' + esc(it.name) + '" aria-label="اسم الصنف" />' +
              '<input type="number" min="0" step="1" data-item="' + esc(it.id) + '" data-field="price" value="' + esc(it.price) + '" aria-label="السعر" />' +
            '</div>' +
            '<div class="row" style="grid-template-columns:1fr">' +
              '<input type="text" data-item="' + esc(it.id) + '" data-field="desc" value="' + esc(it.desc || '') + '" aria-label="وصف الصنف" placeholder="وصف قصير" />' +
            '</div>' +
            '<div class="meta">' +
              '<label class="switch"><input type="checkbox" data-avail="' + esc(it.id) + '"' + (it.available ? ' checked' : '') + ' /> متاح</label>' +
              '<button type="button" class="link-danger" data-act="del-item" data-id="' + esc(it.id) + '">حذف</button>' +
            '</div>' +
          '</div>';
      }).join('');

      return '' +
        '<div class="card" data-cat-card="' + esc(c.id) + '">' +
          '<h2><span class="idx">' + arIndex(ci + 2) + '</span>' +
            '<input type="text" data-cat-name="' + esc(c.id) + '" value="' + esc(c.name) + '" aria-label="اسم القسم" style="font-family:inherit;font-size:15px;font-weight:600;border:1px solid var(--line);border-radius:10px;padding:6px 10px;background:#fff;flex:1" />' +
            '<button type="button" class="link-danger" data-act="del-cat" data-id="' + esc(c.id) + '">حذف القسم</button>' +
          '</h2>' +
          items +
          '<button type="button" class="mini-btn" data-act="add-item" data-id="' + esc(c.id) + '">+ أضف صنف في ' + esc(c.name) + '</button>' +
        '</div>';
    }).join('');

    view.innerHTML = '' +
      topbar('admin') +
      '<div class="page">' +
        '<div class="page-head"><h1>لوحة صاحب المطعم</h1><a class="ghost-link" href="#/" style="border-color:var(--line);color:var(--ink-2)">عرض المنيو</a></div>' +
        '<p class="page-sub">أي تعديل بيتحفظ على طول على الجهاز ده، والمنيو بياخده فوراً. مفيش إعادة طباعة.</p>' +
        rest +
        cats +
        '<button type="button" class="mini-btn" data-act="add-cat" style="margin-bottom:14px">+ أضف قسم جديد</button>' +
        '<div class="card">' +
          '<h2>نسخة احتياطية</h2>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn btn-dark" data-act="export">حمّل نسخة JSON</button>' +
            '<button type="button" class="btn btn-ghost" data-act="reset">استرجع بيانات الديمو</button>' +
            '<button type="button" class="btn btn-ghost" data-act="logout">خروج</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function scheduleSavedToast() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { toast('تم الحفظ'); }, 700);
  }

  function exportData() {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'menu-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast('نزّلنا نسخة من المنيو');
  }

  /* ---------------- qr page ---------------- */

  function renderQR() {
    mode = 'qr';
    var url = location.origin + location.pathname;
    var svg = '';
    try {
      var qr = qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      svg = qr.createSvgTag(6, 4);
    } catch (e) {
      svg = '<p class="pin-hint">تعذّر توليد الكود.</p>';
    }

    view.innerHTML = '' +
      topbar('qr') +
      '<div class="page">' +
        '<div class="qr-card">' +
          '<h1 style="font-size:22px;margin:0 0 6px">كود المنيو</h1>' +
          '<p class="page-sub" style="margin-bottom:18px">اطبع الكود وحطه على كل ترابيزة — العميل يفتح المنيو على موبايله على طول.</p>' +
          '<div id="qr-holder">' + svg + '</div>' +
          '<div class="qr-url">' + esc(url) + '</div>' +
          '<div class="btn-row no-print" style="justify-content:center">' +
            '<button type="button" class="btn btn-dark" data-act="print">اطبع الكود</button>' +
            '<button type="button" class="btn btn-ghost" data-act="copy-link">انسخ اللينك</button>' +
          '</div>' +
        '</div>' +
        '<p class="pin-hint" style="text-align:center;margin-top:16px"><a href="#/">رجع للمنيو</a></p>' +
      '</div>';

  }

  /* ---------------- router ---------------- */

  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    closeSheetIfOpen();
    if (h.indexOf('admin') === 0) renderAdmin();
    else if (h.indexOf('qr') === 0) renderQR();
    else renderMenu();
    window.scrollTo(0, 0);
  }

  function closeSheetIfOpen() {
    if (sheetRoot.children.length) {
      sheetRoot.innerHTML = '';
      document.body.style.overflow = '';
    }
  }

  /* ---------------- events ---------------- */

  view.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');

    if (act === 'inc' || act === 'dec') {
      var id = t.getAttribute('data-id');
      var found = findItem(id);
      if (!found || !found.item.available) return;
      var q = (cart[id] || 0) + (act === 'inc' ? 1 : -1);
      if (q <= 0) delete cart[id]; else cart[id] = q;
      syncCart();
      return;
    }

    if (act === 'jump') {
      var target = document.getElementById('cat-' + t.getAttribute('data-target'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (act === 'open-order') { openSheet(); return; }

    if (act === 'print') { window.print(); return; }

    if (act === 'copy-link') {
      var link = location.origin + location.pathname;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { toast('اتنسخ اللينك'); }, function () { toast(link); });
      } else {
        toast(link);
      }
      return;
    }

    if (act === 'add-item') {
      var catId = t.getAttribute('data-id');
      var cat = data.categories.filter(function (c) { return c.id === catId; })[0];
      if (!cat) return;
      cat.items.push({ id: uid('i-'), name: 'صنف جديد', desc: '', price: 0, available: true });
      saveData();
      renderAdmin();
      toast('ضفنا صنف جديد — عدّل اسمه وسعره');
      return;
    }

    if (act === 'del-item') {
      if (!t.dataset.armed) {
        t.dataset.armed = '1';
        t.textContent = 'متأكد؟';
        setTimeout(function () { if (t.isConnected) { t.textContent = 'حذف'; delete t.dataset.armed; } }, 3000);
        return;
      }
      var itemId = t.getAttribute('data-id');
      data.categories.forEach(function (c) {
        c.items = c.items.filter(function (it) { return it.id !== itemId; });
      });
      delete cart[itemId];
      saveData();
      renderAdmin();
      toast('اتحذف الصنف');
      return;
    }

    if (act === 'del-cat') {
      if (!t.dataset.armed) {
        t.dataset.armed = '1';
        t.textContent = 'متأكد؟';
        setTimeout(function () { if (t.isConnected) { t.textContent = 'حذف القسم'; delete t.dataset.armed; } }, 3000);
        return;
      }
      var cid = t.getAttribute('data-id');
      data.categories = data.categories.filter(function (c) { return c.id !== cid; });
      saveData();
      renderAdmin();
      toast('اتحذف القسم');
      return;
    }

    if (act === 'add-cat') {
      data.categories.push({ id: uid('c-'), name: 'قسم جديد', items: [] });
      saveData();
      renderAdmin();
      return;
    }

    if (act === 'reset') {
      if (!t.dataset.armed) {
        t.dataset.armed = '1';
        t.textContent = 'متأكد؟ هيرجع كل حاجة';
        setTimeout(function () { if (t.isConnected) { t.textContent = 'استرجع بيانات الديمو'; delete t.dataset.armed; } }, 4000);
        return;
      }
      data = clone(window.DEMO_MENU);
      cart = {};
      saveData();
      renderAdmin();
      toast('رجعت بيانات الديمو');
      return;
    }

    if (act === 'export') { exportData(); return; }

    if (act === 'logout') {
      adminOk = false;
      sessionStorage.removeItem(ADMIN_KEY);
      location.hash = '#/';
      return;
    }
  });

  view.addEventListener('input', function (e) {
    var t = e.target;

    if (t.dataset && t.dataset.bind) {
      data.restaurant[t.dataset.bind] = t.value;
      saveData();
      scheduleSavedToast();
      return;
    }

    if (t.dataset && t.dataset.catName) {
      var cid = t.dataset.catName;
      data.categories.forEach(function (c) { if (c.id === cid) c.name = t.value; });
      saveData();
      scheduleSavedToast();
      return;
    }

    if (t.dataset && t.dataset.item) {
      var found = findItem(t.dataset.item);
      if (!found) return;
      var field = t.dataset.field;
      if (field === 'price') found.item.price = Number(t.value) || 0;
      else found.item[field] = t.value;
      saveData();
      scheduleSavedToast();
    }
  });

  view.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.avail) {
      var found = findItem(t.dataset.avail);
      if (!found) return;
      found.item.available = t.checked;
      if (!t.checked) delete cart[found.item.id];
      saveData();
      toast(t.checked ? 'الصنف متاح' : 'الصنف اتقفل');
    }
  });

  view.addEventListener('submit', function (e) {
    if (e.target.id === 'pin-form') {
      e.preventDefault();
      var val = (view.querySelector('#pin').value || '').trim();
      if (val === String(data.pin)) {
        adminOk = true;
        sessionStorage.setItem(ADMIN_KEY, '1');
        renderAdmin();
      } else {
        toast('الكود غلط');
        view.querySelector('#pin').value = '';
      }
    }
  });

  sheetRoot.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    if (t.getAttribute('data-act') === 'close-sheet') closeSheet();
  });

  sheetRoot.addEventListener('submit', function (e) {
    if (e.target.id !== 'order-form') return;
    e.preventDefault();
    submitOrder(e.target);
  });

  window.addEventListener('hashchange', route);

  route();
})();
