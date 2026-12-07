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

  var LOCK =
    '<svg class="lm-lock" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  function renderModule(m, idx, openFirst) {
    var n = idx + 1;
    var subs = (m.subtopics || []).filter(function (s) { return String(s || '').trim(); }).map(parseSubtopic);
    var num = '<span class="lm-num">' + escapeHtml(m.id || String(n).padStart(2, '0')) + '</span>';
    var title = '<span class="lm-title">' + escapeHtml(m.title) + '</span>';

    // A module without submodules is shown locked: nothing to expand yet.
    if (!subs.length) {
      return '<article class="lm lm-static lm-locked"><h3 class="lm-heading"><div class="lm-head">' + num + title +
        '<span class="lm-meta">Coming soon</span>' + LOCK + '</div></h3></article>';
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
    // Images are embedded as data URLs so they are loaded before the print dialog opens
    function load(url) {
      if (!url) return Promise.resolve('');
      return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (blob) {
        return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { res(''); }; fr.readAsDataURL(blob); });
      }).catch(function () { return ''; });
    }
    Promise.all([load(opts.logo || '/assets/sielabs-logo.png'), load(opts.banner)]).then(function (srcs) {
      opts.logoSrc = srcs[0];
      opts.bannerSrc = srcs[1];
      buildAndPrint(listEl, lockedRows, opts);
    });
  }

  function buildAndPrint(listEl, lockedRows, opts) {
    var mods = Array.prototype.map.call(listEl.querySelectorAll('.lm'), function (m) {
      var num = m.querySelector('.lm-num'), title = m.querySelector('.lm-title');
      return {
        locked: m.classList.contains('lm-locked'),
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
      return { locked: true, num: num ? num.textContent : '', title: title ? title.textContent : '', topics: [] };
    });
    mods = mods.concat(locked);
    var total = mods.reduce(function (n, m) { return n + m.topics.length; }, 0);
    var box = '<span class="box" aria-hidden="true"></span>';

    // Line icon per module, picked from its title
    function svg(p) {
      return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    }
    var ICONS = [
      [/machine learn|neural|\bml\b/i, '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><path d="M7 6.8 10.3 11M7 17.2l3.3-4.2M14 12h3"/>'],
      [/generative|genai|llm|\bai\b/i, '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'],
      [/sql|database/i, '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>'],
      [/data|analys|statistic/i, '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
      [/git|github|version control/i, '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 4-6 3-11.2 7.4"/>'],
      [/contribut|pull request/i, '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10M18 17V9a3 3 0 0 0-3-3h-4M13 3.5 10.5 6 13 8.5"/>'],
      [/build|project/i, '<path d="M12 15l-3-3c1.5-4.5 4.5-8 10-9-1 5.5-4.5 8.5-9 10z"/><path d="M9 12H5l2.5-3.5H11M12 15v4l3.5-2.5V13"/><path d="M6.5 17.5 4 20"/>'],
      [/python|language|code/i, '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'],
      [/open source|open-source/i, '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>'],
      [/machine|computer|hardware/i, '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>']
    ];
    function iconFor(title) {
      for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(title)) return svg(ICONS[i][1]);
      return svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>');
    }
    function isProject(t) { return /^project$/i.test(t.title); }

    // Large faint icon behind each module card (decoration only)
    function watermark(title) {
      return '<span class="wm" aria-hidden="true">' + iconFor(title).replace('width="20" height="20"', 'width="120" height="120"').replace('stroke-width="1.7"', 'stroke-width="1"') + '</span>';
    }

    function card(m) {
      return '<section class="mod' + (m.locked ? ' locked' : '') + '">' + watermark(m.title) + '<h2>' + box +
        '<span class="mi">' + iconFor(m.title) + '</span><span class="num">' + escapeHtml(m.num) + '</span>' +
        '<span class="mt">' + escapeHtml(m.title) + '</span>' +
        '<span class="count">' + (m.locked ? 'Coming soon' : m.topics.length + (m.topics.length === 1 ? ' topic' : ' topics')) + '</span></h2>' +
        (m.topics.length ? '<ul>' + m.topics.map(function (t) {
          return isProject(t)
            ? '<li class="proj">' + box + '<span><b>' + escapeHtml(t.desc) + '</b><em>Project</em></span></li>'
            : '<li>' + box + '<span><b>' + escapeHtml(t.title) + '</b>' + (t.desc ? '<i>' + escapeHtml(t.desc) + '</i>' : '') + '</span></li>';
        }).join('') + '</ul>' : '') + '</section>';
    }
    // Never split a module across pages: first half of the modules on page 1, the rest on page 2
    var half = Math.ceil(mods.length / 2);
    var cards = mods.slice(0, half).map(card).join('') +
      (mods.length > half
        ? '<div class="page2"><p class="cont">' + escapeHtml(opts.title || 'Curriculum') + ' &middot; continued</p>' + mods.slice(half).map(card).join('') + '</div>'
        : '');

    var closing = '<section class="closing">' +
      '<div class="sign"><span>Student signature</span><span>Mentor signature</span><span>Date completed</span></div>' +
      '</section>';

    // Faint artwork fixed to every printed page: circuit traces, orbit rings, dot grid, code marks
    var G = '#9A7B1A';
    var dots = '';
    for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) dots += '<circle cx="' + (640 + c * 14) + '" cy="' + (30 + r * 14) + '" r="1.6"/>';
    var bg = '<svg class="bg" viewBox="0 0 794 1123" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<g fill="none" stroke="' + G + '" stroke-width="1.2" opacity=".13">' +
        '<circle cx="770" cy="70" r="120"/><circle cx="770" cy="70" r="165"/><circle cx="770" cy="70" r="215" stroke-dasharray="3 7"/>' +
        '<path d="M-10 900h90l30 30h70M-10 940h60l25 25h110M-10 980h120l20-20h60M200 930v60l30 30M260 965h50"/>' +
        '<circle cx="210" cy="930" r="5"/><circle cx="310" cy="965" r="5"/><circle cx="230" cy="1020" r="5"/><circle cx="240" cy="960" r="5"/>' +
        '<path d="M720 1000l-34 34 34 34M760 1000l34 34-34 34M752 992l-24 84" stroke-width="2"/>' +
        '<path d="M20 330c40-30 80 30 120 0s80 30 120 0" stroke-dasharray="2 6"/>' +
      '</g>' +
      '<g fill="' + G + '" opacity=".14">' + dots + '</g>' +
      '</svg>';

    var css =
      '@page{size:A4;margin:14mm 14mm 16mm}*{box-sizing:border-box}' +
      'body{margin:0;font-family:Outfit,"Segoe UI",Arial,sans-serif;color:#1a1a1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.bg{position:absolute;top:-14mm;left:-14mm;width:210mm;height:297mm;z-index:-1;pointer-events:none}' +
      'header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;border-bottom:2px solid #9A7B1A;padding-bottom:10px;margin-bottom:12px}' +
      '.brand{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-family:"DM Serif Display",Georgia,serif;font-size:16px}' +
      '.brand img{width:24px;height:24px;object-fit:contain;border-radius:4px;display:block}' +
      'h1{font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:27px;margin:0;line-height:1.1}' +
      '.sub{font-size:11.5px;color:#666;margin:3px 0 0}.meta{font-size:11px;color:#666;text-align:right;white-space:nowrap}' +
      '.fields{display:flex;gap:22px;margin:0 0 14px;font-size:11.5px;color:#444}.fields span{flex:1;min-width:0;border-bottom:1px solid #bbb;padding-bottom:4px}.fields .wide{flex:1.6}' +
      '.banner{display:flex;align-items:stretch;gap:0;border:1px solid #e3ddcf;border-radius:8px;overflow:hidden;margin:0 0 14px;background:linear-gradient(135deg,#fdfaf2,#f6efdc)}' +
      '.banner img{display:block;height:118px;width:auto;aspect-ratio:1376/768;object-fit:cover;flex:none}' +
      '.banner dl{flex:1;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;align-content:center;padding:12px 20px}' +
      '.banner dt{font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9A7B1A;margin-bottom:2px}.banner dd{margin:0;font-size:12.5px;font-weight:600}' +
      '.eyebrow{margin:0 0 8px;font-size:9.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#9A7B1A}' +
      // one module per row; a long module may continue on the next page (border repeated there)
      '.mod{position:relative;overflow:hidden;border:1px solid #e3ddcf;border-radius:8px;padding:9px 16px 5px;margin:0 0 10px;background:rgba(255,255,255,.82);' +
        'break-inside:avoid}' +
      '.page2{break-before:page}.cont{margin:0 0 12px;padding-bottom:8px;border-bottom:1px solid #e3ddcf;font-family:"DM Serif Display",Georgia,serif;font-size:15px;color:#9A7B1A}' +
      '.wm{position:absolute;right:18px;top:14px;color:#9A7B1A;opacity:.08;line-height:0;pointer-events:none}' +
      '.mod h2{display:flex;align-items:center;gap:8px;font-size:14px;margin:0 0 4px;padding-bottom:8px;border-bottom:1px solid #efe9da;break-after:avoid}' +
      '.mi{display:flex;color:#9A7B1A}.mi svg{width:17px;height:17px}.num{color:#9A7B1A;font-size:11.5px;font-weight:700}.mt{font-weight:700}' +
      '.count{margin-left:auto;font-size:10px;font-weight:600;color:#9A7B1A;background:#f5efdd;border-radius:999px;padding:2px 8px}' +
      'ul{list-style:none;margin:0;padding:0 0 0 22px;position:relative}' +
      'li{display:flex;align-items:flex-start;gap:9px;padding:3.5px 0;font-size:12px;line-height:1.3;break-inside:avoid}' +
      'li+li{border-top:1px dashed #ece6d8}li b{font-weight:500}li i{display:block;font-style:normal;font-size:10px;color:#777}' +
      'li.proj b{font-weight:600}li em{font-style:normal;font-size:8.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#fff;background:#9A7B1A;border-radius:3px;padding:1px 5px;margin-left:7px;vertical-align:1px}' +
      '.box{flex:none;width:12px;height:12px;border:1.4px solid #555;border-radius:3px;margin-top:1px;background:#fff}' +
      '.locked{background:rgba(247,245,240,.9)}.locked .mt{color:#777}.locked h2{border-bottom:0;margin:0;padding-bottom:4px}' +
      // closing section
      '.closing{break-inside:avoid;margin-top:8px}' +
      '.notes{border:1px solid #e3ddcf;border-radius:8px;padding:10px 14px 4px;margin-bottom:16px;background:rgba(255,255,255,.82)}.line{display:block;height:24px;border-bottom:1px solid #e3ddcf}' +
      '.sign{display:flex;gap:22px;font-size:10.5px;color:#666}.sign span{flex:1;border-top:1px solid #999;padding-top:5px;margin-top:22px}' +
      'footer{margin-top:14px;font-size:9.5px;color:#999;text-align:center}';

    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(opts.fileName || 'Curriculum checklist') + '</title>' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Outfit:wght@400;500;600;700&display=swap">' +
      '<style>' + css + '</style></head><body>' + bg +
      '<header><div><p class="brand">' + (opts.logoSrc ? '<img src="' + escapeHtml(opts.logoSrc) + '" alt="">' : '') + 'SieLabs</p><h1>' + escapeHtml(opts.title || 'Curriculum') + '</h1>' +
      '<p class="sub">' + escapeHtml(opts.subtitle || 'Curriculum checklist') + '</p></div>' +
      '<div class="meta">' + mods.length + ' modules &middot; ' + total + ' topics</div></header>' +
      '<div class="fields"><span class="wide">Name:</span><span>Start date:</span><span>End date:</span></div>' +
      (opts.bannerSrc ? '<div class="banner"><img src="' + escapeHtml(opts.bannerSrc) + '" alt="">' +
        '<dl>' + (opts.info || []).map(function (i) { return '<div><dt>' + escapeHtml(i[0]) + '</dt><dd>' + escapeHtml(i[1]) + '</dd></div>'; }).join('') + '</dl></div>' : '') +
      cards + closing + '<footer>Tick each box as the topic is completed &middot; SieLabs</footer></body></html>';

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
