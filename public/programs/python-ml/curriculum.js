/*
 * "What you'll Learn" curriculum accordion.
 *
 * Module data shape (same as src/lib/programsData.ts and /api/admin/programs/modules):
 *   { id: '01', title: 'Module title', subtopics: ['Topic Title: point a, point b & point c', ...] }
 *
 * Each subtopic becomes one check-list row: the title, with the text after the colon as a short
 * description underneath. The same renderer produces the
 * static HTML fallback in index.html, so live and static markup stay identical.
 */
(function (root) {
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseSubtopic(sub) {
    var str = String(sub || '');
    var idx = str.indexOf(': ');
    if (idx === -1) idx = str.indexOf(':');
    if (idx === -1) return { title: str.trim(), desc: '' };
    var desc = str.slice(idx + 1).trim();
    return { title: str.slice(0, idx).trim(), desc: desc.charAt(0).toUpperCase() + desc.slice(1) };
  }

  var CHEVRON =
    '<svg class="lm-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  function renderModule(m, idx, openFirst) {
    var n = idx + 1;
    var subs = (m.subtopics || []).filter(function (s) { return String(s || '').trim(); }).map(parseSubtopic);
    var num = '<span class="lm-num">' + escapeHtml(m.id || String(n).padStart(2, '0')) + '</span>';
    var title = '<span class="lm-title">' + escapeHtml(m.title) + '</span>';

    // A module without submodules is a plain row: nothing to expand.
    if (!subs.length) {
      return '<article class="lm lm-static"><h3 class="lm-heading"><div class="lm-head">' + num + title + '</div></h3></article>';
    }

    var open = openFirst && idx === 0;
    var topics = subs.length
      ? '<ul class="check-list">' + subs.map(function (t) {
          return (
            '<li>' +
            (t.title ? '<span class="ck-title">' + escapeHtml(t.title) + '</span>' : '') +
            (t.desc ? '<span class="ck-desc">' + escapeHtml(t.desc) + '</span>' : '') +
            '</li>'
          );
        }).join('') + '</ul>'
      : '<ul class="check-list"><li><span class="ck-desc">Curriculum topics will be updated soon.</span></li></ul>';

    return (
      '<article class="lm' + (open ? ' open' : '') + '">' +
      '<h3 class="lm-heading"><button type="button" class="lm-head" id="lm-head-' + n + '" ' +
      'aria-expanded="' + open + '" aria-controls="lm-body-' + n + '">' +
      num + title +
      '<span class="lm-meta">' + subs.length + (subs.length === 1 ? ' topic' : ' topics') + '</span>' +
      CHEVRON +
      '</button></h3>' +
      '<div class="lm-body" id="lm-body-' + n + '" role="region" aria-labelledby="lm-head-' + n + '">' +
      '<div class="lm-inner"><div class="lm-topics">' + topics + '</div></div></div>' +
      '</article>'
    );
  }

  function renderCurriculum(modules) {
    return (modules || []).map(function (m, i) { return renderModule(m, i, true); }).join('\n');
  }

  function countTopics(modules) {
    return (modules || []).reduce(function (sum, m) { return sum + ((m.subtopics || []).length); }, 0);
  }

  // lockedCount: modules listed on the page as locked (not part of the module data)
  function summaryText(modules, lockedCount) {
    var mods = (modules || []).length + (lockedCount || 0);
    var topics = countTopics(modules);
    return mods + ' modules' + (topics ? ' · ' + topics + ' topics' : '');
  }

  // Wire up clicks + the Expand All switch. Safe to call again after re-rendering.
  function initCurriculum(listEl, toggleEl, labelEl) {
    if (!listEl) return;

    function modules() { return listEl.querySelectorAll('.lm:not(.lm-static)'); }

    function setOpen(mod, open) {
      mod.classList.toggle('open', open);
      var btn = mod.querySelector('.lm-head');
      if (btn) btn.setAttribute('aria-expanded', String(open));
    }

    function syncToggle() {
      if (!toggleEl) return;
      var all = modules();
      var wrap = toggleEl.closest('.expand-toggle');
      if (wrap) wrap.hidden = all.length === 0;
      var allOpen = all.length > 0 && Array.prototype.every.call(all, function (m) { return m.classList.contains('open'); });
      toggleEl.checked = allOpen;
      if (labelEl) labelEl.textContent = allOpen ? 'Collapse All' : 'Expand All';
    }

    if (!listEl.dataset.bound) {
      listEl.dataset.bound = '1';
      listEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.lm-head');
        if (!btn || !listEl.contains(btn)) return;
        var mod = btn.closest('.lm');
        setOpen(mod, !mod.classList.contains('open'));
        syncToggle();
      });
      if (toggleEl) {
        toggleEl.addEventListener('change', function () {
          Array.prototype.forEach.call(modules(), function (m) { setOpen(m, toggleEl.checked); });
          syncToggle();
        });
      }
    }
    syncToggle();
  }

  function hasSubmodules(modules) {
    return countTopics(modules) > 0;
  }

  // Printable checklist (empty tick boxes) built from the rendered curriculum, saved via the
  // browser's print dialog ("Save as PDF"). opts: { title, subtitle, fileName }
  function printChecklist(listEl, lockedRows, opts) {
    opts = opts || {};
    var logoUrl = opts.logo || '/assets/sielabs-logo.png';
    fetch(logoUrl).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (blob) {
      return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { res(''); }; fr.readAsDataURL(blob); });
    }).catch(function () { return ''; }).then(function (src) {
      opts.logoSrc = src;
      buildAndPrint(listEl, lockedRows, opts);
    });
  }

  function buildAndPrint(listEl, lockedRows, opts) {
    var mods = Array.prototype.map.call(listEl.querySelectorAll('.lm'), function (m) {
      var num = m.querySelector('.lm-num'), title = m.querySelector('.lm-title');
      return {
        num: num ? num.textContent : '',
        title: title ? title.textContent : '',
        topics: Array.prototype.map.call(m.querySelectorAll('.check-list li'), function (li) {
          var t = li.querySelector('.ck-title'), d = li.querySelector('.ck-desc');
          return { title: t ? t.textContent : '', desc: d ? d.textContent : '' };
        })
      };
    });
    var locked = Array.prototype.map.call(lockedRows || [], function (r) {
      var num = r.querySelector('.lm-num'), title = r.querySelector('.lm-title');
      return { num: num ? num.textContent : '', title: title ? title.textContent : '' };
    });
    var total = mods.reduce(function (n, m) { return n + m.topics.length; }, 0);
    var box = '<span class="box" aria-hidden="true"></span>';

    var body = mods.map(function (m) {
      return '<section class="mod"><h2>' + box + '<span class="num">' + escapeHtml(m.num) + '</span>' +
        escapeHtml(m.title) + '<span class="count">' + m.topics.length + (m.topics.length === 1 ? ' topic' : ' topics') + '</span></h2>' +
        (m.topics.length ? '<ul>' + m.topics.map(function (t) {
          return '<li>' + box + '<span><b>' + escapeHtml(t.title) + '</b>' + (t.desc ? '<i>' + escapeHtml(t.desc) + '</i>' : '') + '</span></li>';
        }).join('') + '</ul>' : '') + '</section>';
    }).join('') + (locked.length ? '<section class="mod locked"><p class="tag">Coming next</p>' + locked.map(function (l) {
      return '<h2>' + box + '<span class="num">' + escapeHtml(l.num) + '</span>' + escapeHtml(l.title) + '</h2>';
    }).join('') + '</section>' : '');

    var css =
      '@page{size:A4;margin:16mm 16mm 18mm}*{box-sizing:border-box}' +
      'body{margin:0;font-family:Outfit,"Segoe UI",Arial,sans-serif;color:#1a1a1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;border-bottom:2px solid #9A7B1A;padding-bottom:12px;margin-bottom:14px}' +
      '.brand{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-family:"DM Serif Display",Georgia,serif;font-size:17px;color:#1a1a1a}' +
      '.brand img{width:26px;height:26px;object-fit:contain;border-radius:4px;display:block}' +
      'h1{font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:28px;margin:0;line-height:1.1}' +
      '.sub{font-size:12px;color:#666;margin:4px 0 0}.meta{font-size:11px;color:#666;text-align:right;white-space:nowrap}' +
      '.fields{display:flex;gap:24px;margin:0 0 18px;font-size:12px;color:#444}.fields span{flex:1;min-width:0;border-bottom:1px solid #bbb;padding-bottom:4px}.fields .wide{flex:1.6}' +
      '.mod{break-inside:avoid;border:1px solid #e3ddcf;border-radius:8px;padding:12px 16px;margin-bottom:12px}' +
      '.mod h2{display:flex;align-items:center;gap:10px;font-size:15px;margin:0}.num{color:#9A7B1A;font-size:12px;font-weight:700;min-width:20px}' +
      '.count{margin-left:auto;font-size:11px;font-weight:500;color:#888}' +
      'ul{list-style:none;margin:10px 0 0;padding:0 0 0 26px}li{display:flex;align-items:flex-start;gap:10px;padding:6px 0;border-top:1px dashed #e6e1d6;font-size:13px}' +
      'li b{font-weight:500}li i{display:block;font-style:normal;font-size:11px;color:#777;margin-top:1px}' +
      '.box{flex:none;width:14px;height:14px;border:1.5px solid #555;border-radius:3px;margin-top:1px}' +
      '.locked{background:#f7f5f0}.locked h2{color:#777;font-weight:500;padding:5px 0}.locked .tag{margin:0 0 4px;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9A7B1A}' +
      'footer{margin-top:14px;font-size:10px;color:#999;text-align:center}';

    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(opts.fileName || 'Curriculum checklist') + '</title>' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Outfit:wght@400;500;700&display=swap">' +
      '<style>' + css + '</style></head><body>' +
      '<header><div><p class="brand">' + (opts.logoSrc ? '<img src="' + escapeHtml(opts.logoSrc) + '" alt="">' : '') + 'SieLabs</p><h1>' + escapeHtml(opts.title || 'Curriculum') + '</h1>' +
      '<p class="sub">' + escapeHtml(opts.subtitle || 'Curriculum checklist') + '</p></div>' +
      '<div class="meta">' + (mods.length + locked.length) + ' modules &middot; ' + total + ' topics</div></header>' +
      '<div class="fields"><span class="wide">Name:</span><span>Start date:</span><span>End date:</span></div>' +
      body + '<footer>Tick each box as the topic is completed &middot; SieLabs</footer></body></html>';

    var frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
    var printed = false;
    function go() {
      if (printed) return; printed = true;
      // the print dialog uses the top document's title as the default PDF file name
      var prevTitle = document.title;
      if (opts.fileName) document.title = opts.fileName;
      frame.contentWindow.focus();
      frame.contentWindow.print();
      setTimeout(function () { document.title = prevTitle; frame.remove(); }, 1000);
    }
    frame.onload = function () {
      var d = frame.contentDocument;
      if (d && d.fonts && d.fonts.ready) d.fonts.ready.then(function () { setTimeout(go, 100); });
      else go();
    };
    setTimeout(go, 2500); // fallback if the stylesheet or fonts never load
    frame.srcdoc = html;
  }

  var api = {
    printChecklist: printChecklist,
    hasSubmodules: hasSubmodules,
    renderCurriculum: renderCurriculum,
    summaryText: summaryText,
    initCurriculum: initCurriculum
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SieCurriculum = api;
})(typeof window !== 'undefined' ? window : globalThis);
