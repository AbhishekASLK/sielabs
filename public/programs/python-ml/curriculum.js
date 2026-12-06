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

  var api = {
    hasSubmodules: hasSubmodules,
    renderCurriculum: renderCurriculum,
    summaryText: summaryText,
    initCurriculum: initCurriculum
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SieCurriculum = api;
})(typeof window !== 'undefined' ? window : globalThis);
