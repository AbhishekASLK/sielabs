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

  // Printable syllabus checklist (empty circles to colour in), saved via the browser's print
  // dialog ("Save as PDF"). Topics are read from the rendered curriculum, so the PDF always
  // matches the page. opts: { title, kicker, fileName, logo, info: [[label, value]], careers }
  // careers (optional) adds a last page: { title, roles, tip, applyTitle, apply, post }
  function printChecklist(listEl, lockedRows, opts) {
    opts = opts || {};
    // Images are embedded as data URLs so they are loaded before the print dialog opens
    function load(url) {
      if (!url) return Promise.resolve('');
      return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (blob) {
        return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { res(''); }; fr.readAsDataURL(blob); });
      }).catch(function () { return ''; });
    }
    var c = opts.careers;
    var urls = [opts.logo || '/assets/sielabs-logo.png', opts.banner];
    if (c) {
      (c.apply || []).forEach(function (a) { urls.push(a.logo); });
      urls.push(c.post && c.post.avatar);
    }
    Promise.all(urls.map(load)).then(function (srcs) {
      var images = {};
      urls.forEach(function (u, i) { if (u) images[u] = srcs[i]; });
      buildAndPrint(listEl, lockedRows, opts, images);
    });
  }

  function buildAndPrint(listEl, lockedRows, opts, images) {
    var mods = Array.prototype.map.call(listEl.querySelectorAll('.lm'), function (m) {
      var num = m.querySelector('.lm-num'), title = m.querySelector('.lm-title');
      return {
        num: num ? num.textContent : '',
        title: title ? title.textContent : '',
        topics: Array.prototype.map.call(m.querySelectorAll('.check-list li'), function (li) {
          var t = li.querySelector('.ck-title');
          return t ? t.textContent : '';
        }).filter(Boolean)
      };
    });
    mods = mods.concat(Array.prototype.map.call(lockedRows || [], function (r) {
      var num = r.querySelector('.lm-num'), title = r.querySelector('.lm-title');
      return { num: num ? num.textContent : '', title: title ? title.textContent : '', topics: [] };
    }));

    function svg(p, size, sw) {
      return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.6) + '" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    }
    // Line icons (modules and career roles)
    var P = {
      chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
      code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
      db: '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
      bars: '<path d="M4 3v18h17M9 17v-5M13 17V8M17 17v-8"/>',
      trend: '<path d="M4 3v18h17M7 15l3.5-4 3 2.5L19 7"/>',
      brain: '<path d="M9.5 3.5A2.5 2.5 0 0 0 7 6a2.5 2.5 0 0 0-2 4 2.8 2.8 0 0 0 0 4 2.5 2.5 0 0 0 2 4 2.5 2.5 0 0 0 5 .5V5.5a2.5 2.5 0 0 0-2.5-2z"/><path d="M12 8h3l2-3h2M12 12h6M12 16h3l2 3h2"/><circle cx="20" cy="5" r="1"/><circle cx="19.5" cy="12" r="1"/><circle cx="20" cy="19" r="1"/>',
      spark: '<path d="M11 4l1.8 4.9L17.5 11l-4.7 1.9L11 18l-1.8-5.1L4.5 11l4.7-2.1z"/><path d="M18.5 3v4M16.5 5h4M5 17.5v3M3.5 19h3"/>',
      server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h3M7 16.5h3"/>',
      flow: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v4a3.5 3.5 0 0 0 3.5 3.5h4"/>',
      book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>'
    };
    var MOD_ICONS = [
      [/machine learn|neural|\bml\b/i, 'brain'], [/generative|genai|llm|\bai\b/i, 'spark'], [/sql|database/i, 'db'],
      [/data|analys|statistic/i, 'bars'], [/python|language|code/i, 'code'], [/machine|computer|hardware/i, 'chip']
    ];
    function modIcon(title) {
      for (var i = 0; i < MOD_ICONS.length; i++) if (MOD_ICONS[i][0].test(title)) return svg(P[MOD_ICONS[i][1]]);
      return svg(P.book);
    }
    var STAR = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 2.6l2.8 6.1 6.6.7-4.9 4.5 1.4 6.5L12 17.1l-5.9 3.3 1.4-6.5-4.9-4.5 6.6-.7z" fill="FILL" stroke="#9A7B1A" stroke-width="1.3" stroke-linejoin="round"/></svg>';

    function topic(t) {
      return /^project$/i.test(t)
        ? '<li class="proj"><span class="mark star">' + STAR.replace('FILL', '#fff') + '</span><b>Project</b></li>'
        : '<li><span class="mark dot"></span><span>' + escapeHtml(t) + '</span></li>';
    }
    function card(m, i) {
      var n = parseInt(m.num, 10) || i + 1;
      var half = Math.ceil(m.topics.length / 2);
      var cols = m.topics.length
        ? '<div class="cols"><ul>' + m.topics.slice(0, half).map(topic).join('') + '</ul><ul>' + m.topics.slice(half).map(topic).join('') + '</ul></div>'
        : '<p class="soon">Coming soon</p>';
      return '<section class="mod"><h2><span class="mi">' + modIcon(m.title) + '</span>' + n + '. ' + escapeHtml(m.title) + '</h2>' + cols + '</section>';
    }

    var title = opts.title || 'Curriculum';
    var logo = images[opts.logo || '/assets/sielabs-logo.png'];
    function top(right) {
      return '<div class="top"><span class="brand">' + (logo ? '<img src="' + logo + '" alt="">' : '') + 'SieLabs</span><span class="kicker">' + escapeHtml(right) + '</span></div>';
    }
    function lines(labels) {
      return '<div class="lines">' + labels.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>';
    }

    // Never split a module across pages: first half of the modules on page 1, the rest on page 2
    var half = Math.ceil(mods.length / 2);
    var page1 = '<div class="page">' + top(opts.kicker || 'Syllabus checklist') +
      '<h1>' + escapeHtml(title) + '</h1>' +
      (opts.info && opts.info.length
        ? '<div class="info' + (images[opts.banner] ? ' banner' : '') + '">' + (images[opts.banner] ? '<img src="' + images[opts.banner] + '" alt="">' : '') + '<div class="ig">' + opts.info.map(function (i) { return '<div><span>' + escapeHtml(i[0]) + '</span><b>' + escapeHtml(i[1]) + '</b></div>'; }).join('') + '</div></div>'
        : '') +
      '<p class="legend"><span><i class="ldot"></i>Colour a circle when you finish a topic.</span><span>' + STAR.replace('FILL', '#9A7B1A') + 'Colour the star when you build the project.</span></p>' +
      mods.slice(0, half).map(card).join('') +
      '<div class="foot">' + lines(['Student name', 'Start date', 'End date']) + '</div></div>';
    var page2 = mods.length > half
      ? '<div class="page">' + top(title) + '<hr>' + mods.slice(half).map(function (m, i) { return card(m, half + i); }).join('') +
        '<div class="foot">' + lines(['Student signature', 'Mentor signature', 'Date completed']) + '</div></div>'
      : '';

    var page3 = '';
    var c = opts.careers;
    if (c) {
      var p = c.post || {};
      var X = '<svg class="x" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#000" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
      page3 = '<div class="page">' + top(title) +
        '<h1>' + escapeHtml(c.title || 'Where can this take you?') + '</h1>' +
        '<div class="roles">' + (c.roles || []).map(function (r) {
          return '<div class="role"><span class="ri">' + svg(P[r[0]] || P.book, 26, 1.4) + '</span><span><b>' + escapeHtml(r[1]) + '</b><i>' + escapeHtml(r[2]) + '</i></span></div>';
        }).join('') + '</div>' +
        (c.tip ? '<div class="tip"><span>' + escapeHtml(c.tip[0]) + '</span>' + c.tip.slice(1).map(function (t) { return '<b>' + escapeHtml(t) + '</b>'; }).join('') + '</div>' : '') +
        '<h3>' + escapeHtml(c.applyTitle || 'Where to apply') + '</h3>' +
        '<div class="apply">' + (c.apply || []).map(function (a) {
          return '<div><span class="lg">' + (images[a.logo] ? '<img src="' + images[a.logo] + '" alt="" style="height:' + (a.h || 32) + 'pt">' : '') + '</span>' +
            '<b>' + escapeHtml(a.name) + '</b><i>' + escapeHtml(a.desc) + '</i></div>';
        }).join('') + '</div>' +
        (p.text
          ? '<div class="post"><div class="ph">' + (images[p.avatar] ? '<img class="av" src="' + images[p.avatar] + '" alt="">' : '') +
            '<span><b>' + escapeHtml(p.name) + '</b><i>' + escapeHtml(p.handle) + '</i></span>' + X + '</div>' +
            '<p>' + escapeHtml(p.text) + '</p><time>' + escapeHtml(p.time || '') + '</time>' +
            '<div class="acts">' +
              '<span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#F91880" d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2.2 0 3.6 1.2 5.4 3.2C13.8 6.2 15.2 5 17.4 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z"/></svg>Like</span>' +
              '<span><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#1D9BF0" d="M12 3C6.5 3 2.5 6.6 2.5 11c0 2.3 1.1 4.3 2.9 5.8L4.6 21l4.3-2.2c1 .3 2 .4 3.1.4 5.5 0 9.5-3.6 9.5-8.1S17.5 3 12 3z"/></svg>Reply</span>' +
              '<span>' + svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', 16, 1.8).replace('currentColor', '#536471') + 'Copy link to post</span>' +
            '</div></div>'
          : '') +
        '</div>';
    }

    var G = '#9A7B1A', LINE = '#DDD5BD', INK = '#1C1A17';
    var css =
      '@page{size:A4;margin:0}*{box-sizing:border-box}' +
      'body{margin:0;font-family:Outfit,"Segoe UI",Arial,sans-serif;color:' + INK + ';-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.page{width:210mm;height:297mm;padding:34pt 42pt 38pt;display:flex;flex-direction:column;overflow:hidden;break-after:page}.page:last-child{break-after:auto}.page>*{flex-shrink:0}' +
      '.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16pt}' +
      '.brand{display:flex;align-items:center;gap:8pt;font-family:"DM Serif Display",Georgia,serif;font-size:17pt}.brand img{width:22pt;height:22pt;border-radius:4pt;display:block}' +
      '.kicker{font-size:12pt;color:#5B564C}' +
      'h1{font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:34.5pt;line-height:1.05;margin:0;padding-bottom:10pt;border-bottom:2pt solid ' + G + '}' +
      'hr{border:0;border-top:2pt solid ' + G + ';margin:0}' +
      '.info{margin-top:14pt;border:1pt solid ' + LINE + ';border-radius:8pt;overflow:hidden}.ig{display:flex;justify-content:space-between;gap:16pt;padding:10pt 22pt}' +
      // small banner: course thumbnail beside the info, in a 2 x 2 grid
      '.banner{display:flex;align-items:stretch;background:linear-gradient(135deg,#fdfaf2,#f6efdc)}.banner img{display:block;width:150pt;height:auto;min-height:84pt;align-self:stretch;object-fit:cover;flex:none;border-radius:7pt 0 0 7pt}' +
      '.banner .ig{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8pt 18pt;align-content:center;padding:8pt 20pt}' +
      '.info span{display:block;font-size:10.5pt;color:#86690F;margin-bottom:3pt}.info b{font-size:12.8pt;font-weight:500}' +
      '.legend{display:flex;gap:26pt;align-items:center;margin:11pt 0 0;font-size:11.2pt;color:#4A4436}.legend span{display:flex;align-items:center;gap:8pt}' +
      '.ldot{display:inline-block;width:15pt;height:15pt;border-radius:50%;background:' + G + '}' +
      '.mod{margin-top:12pt;border:1pt solid ' + LINE + ';border-radius:8pt;overflow:hidden;break-inside:avoid}' +
      '.mod h2{display:flex;align-items:center;gap:10pt;margin:0;padding:8pt 18pt;background:#F8F3E4;border-bottom:1pt solid ' + LINE + ';font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:18pt}' +
      '.mi{display:flex;color:' + G + '}.mi svg{width:18pt;height:18pt}' +
      '.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 26pt;padding:10pt 18pt 5pt 22pt}' +
      'ul{list-style:none;margin:0;padding:0}' +
      'li{position:relative;display:flex;align-items:flex-start;gap:12pt;padding-bottom:5pt;font-size:11.2pt;line-height:1.35}' +
      'li:not(:last-child)::after{content:"";position:absolute;left:7pt;top:15.5pt;bottom:0;width:1.4pt;background:#D9C98F}' +
      '.mark{flex:none;width:15pt;height:15pt;margin-top:0;display:flex;align-items:center;justify-content:center}' +
      '.dot{border:1.2pt solid ' + G + ';border-radius:50%;background:#fff}.star svg{width:17pt;height:17pt}li.proj b{font-weight:600}' +
      '.soon{margin:0;padding:12pt 22pt;font-size:11pt;color:#777}' +
      '.foot{margin-top:auto;padding-top:18pt}.lines{display:flex;gap:20pt}.lines span{flex:1;border-top:1.3pt solid #3a3630;padding-top:7pt;font-size:10.5pt;color:#5B564C}.lines span:first-child{flex:2}' +
      // careers page
      '.roles{display:grid;grid-template-columns:1fr 1fr;gap:0 38pt}' +
      '.role{display:flex;align-items:center;gap:14pt;padding:7pt 0 6pt;border-bottom:1pt solid ' + LINE + '}' +
      '.ri{display:flex;color:' + G + ';flex:none}.ri svg{width:24pt;height:24pt}.role b{display:block;font-size:14.5pt;font-weight:600}.role i{display:block;font-style:normal;font-size:11pt;color:#5B564C}' +
      '.tip{margin-top:12pt;background:#FDEBB3;border-radius:8pt;padding:9pt 18pt 11pt}.tip span{display:block;font-size:10.5pt;color:#4A4436;margin-bottom:3pt}' +
      '.tip b{display:block;font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:15pt;line-height:1.3}' +
      'h3{font-family:"DM Serif Display",Georgia,serif;font-weight:400;font-size:22pt;margin:12pt 0 8pt}' +
      '.apply{display:grid;grid-template-columns:repeat(4,1fr);border:1pt solid ' + LINE + ';border-radius:8pt;overflow:hidden}' +
      '.apply>div{display:flex;flex-direction:column;align-items:center;text-align:center;padding:10pt 6pt 9pt;border-right:1pt solid ' + LINE + ';border-bottom:1pt solid ' + LINE + '}' +
      '.apply>div:nth-child(4n){border-right:0}.apply>div:nth-last-child(-n+4){border-bottom:0}' +
      '.lg{height:36pt;display:flex;align-items:center;justify-content:center;margin-bottom:6pt}.lg img{display:block;max-width:100%}' +
      '.apply b{font-size:12.5pt;font-weight:600}.apply i{font-style:normal;font-size:11pt;color:#5B564C;margin-top:1pt}' +
      '.post{margin-top:12pt;border:1pt solid ' + LINE + ';border-radius:10pt;padding:12pt 18pt 10pt}' +
      '.ph{display:flex;align-items:center;gap:10pt}.av{width:32pt;height:32pt;border-radius:50%;object-fit:cover}' +
      '.ph span{flex:1}.ph b{display:block;font-size:12pt;font-weight:700}.ph i{display:block;font-style:normal;font-size:11pt;color:#536471}' +
      '.post p{margin:8pt 0 3pt;font-size:13pt;line-height:1.4}.post time{font-size:10.5pt;color:#536471}' +
      '.acts{display:flex;gap:26pt;margin-top:7pt;padding-top:7pt;border-top:1pt solid #CFD9DE;font-size:11pt;font-weight:600;color:#536471}.acts span{display:flex;align-items:center;gap:6pt}' +
      '@media screen{body{background:#eee}.page{margin:0 auto 12px;background:#fff}}';

    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(opts.fileName || 'Curriculum checklist') + '</title>' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Outfit:wght@400;500;600;700&display=swap">' +
      '<style>' + css + '</style></head><body>' + page1 + page2 + page3 + '</body></html>';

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
