(function() {
  var listenersAttached = false;

  // Values from localStorage / form fields are user-controlled: escape before putting them in HTML
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Sign out: clear display data and ask the server to delete the HttpOnly session cookie
  function signOut() {
    try {
      ['user', 'user_email', 'user_role', 'user_mobile', 'user_phone', 'sie_programs_progress'].forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    try { fetch('/api/auth/logout', { method: 'POST' }); } catch (e) {}
  }

  function injectNavStyles() {
    if (document.getElementById('sie-nav-auth-css')) return;
    var style = document.createElement('style');
    style.id = 'sie-nav-auth-css';
    style.textContent = `
      .nav-auth-group {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .nav-auth-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        text-decoration: none;
        font-size: 13.5px;
        font-weight: 500;
        padding: 7px 16px;
        border-radius: 8px;
        transition: all 0.2s ease;
        box-sizing: border-box;
      }
      .nav-auth-btn--primary {
        background: #141413;
        color: #FAF9F5 !important;
        border: 1px solid #141413;
        box-shadow: 0 1px 3px rgba(20, 20, 19, 0.12);
      }
      .nav-auth-btn--primary:hover {
        background: #2B2B28;
        border-color: #2B2B28;
        transform: translateY(-1px);
        box-shadow: 0 4px 14px rgba(20, 20, 19, 0.16);
      }
      .nav-auth-btn--ghost {
        background: transparent;
        color: var(--text, #141413) !important;
        border: 1px solid transparent;
      }
      .nav-auth-btn--ghost:hover {
        color: var(--gold, #D97757) !important;
      }
      .mobile-menu-auth {
        display: none !important;
      }
      .mobile-user-box {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
      }
      .mobile-user-link {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        gap: 10px !important;
        padding: 8px 12px !important;
        background: #F6F4EE;
        border-radius: 12px;
        border: 1px solid #E8E5DD;
        text-decoration: none;
        color: #141413 !important;
      }
      .mobile-user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: rgba(217, 119, 87, 0.15);
        color: #D97757;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 13px;
        border: 1px solid rgba(217, 119, 87, 0.4);
        flex-shrink: 0;
        overflow: hidden;
      }
      .mobile-user-name {
        font-size: 13.5px;
        font-weight: 600;
        color: #141413;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mobile-logout-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 500;
        color: #DC2626;
        background: rgba(220, 38, 38, 0.06);
        border: 1px solid rgba(220, 38, 38, 0.18);
        cursor: pointer;
        width: 100%;
        transition: all 0.15s ease;
        margin-top: 4px;
      }
      .mobile-logout-btn:hover {
        background: rgba(220, 38, 38, 0.12);
      }
      @media (max-width: 840px) {
        .mobile-menu-auth {
          display: flex !important;
          flex-direction: column;
          width: 100%;
          gap: 8px;
          margin-top: 10px;
          padding-top: 12px;
          border-top: 1px solid rgba(20, 20, 19, 0.08);
        }
        .desktop-auth {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function renderNavAuth() {
    injectNavStyles();

    var container = document.getElementById('navAuthSection');
    var navLinks = document.getElementById('navLinks');
    var mobileAuth = document.getElementById('navMobileAuthGroup');

    if (navLinks && !mobileAuth) {
      mobileAuth = document.createElement('div');
      mobileAuth.id = 'navMobileAuthGroup';
      mobileAuth.className = 'mobile-menu-auth';
      navLinks.appendChild(mobileAuth);
    }

    var user = null;
    var userRole = null;
    var userEmail = null;
    try {
      user = localStorage.getItem('user');
      userRole = localStorage.getItem('user_role');
      userEmail = localStorage.getItem('user_email');
    } catch (e) {
      user = null;
    }
    var isAdmin = (userRole === 'admin');

    if (user && user.trim().length > 0) {
      var initial = (user.trim().charAt(0) || 'U').toUpperCase();
      var avatarStyle = 'fun-emoji';
      var avatarSeed = user;
      try {
        avatarStyle = localStorage.getItem('user_avatar_style') || 'fun-emoji';
        avatarSeed = localStorage.getItem('user_avatar_seed') || user;
      } catch (e) {}
      var avatarUrl = 'https://api.dicebear.com/9.x/' + avatarStyle + '/svg?seed=' + encodeURIComponent(avatarSeed) + '&radius=50';

      if (container) {
        container.innerHTML = `
          <div style="position: relative;" id="navUserDropdownWrapper">
            <button
              type="button"
              id="navUserAvatarBtn"
              aria-label="User profile menu"
              aria-expanded="false"
              aria-haspopup="true"
              style="width: 36px; height: 36px; border-radius: 50%; background-color: rgba(218, 119, 86, 0.15); border: 1px solid rgba(218, 119, 86, 0.4); display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--gold, #D97757); font-weight: 700; font-size: 14px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: all 0.2s ease; outline: none; overflow: hidden; padding: 0;"
            >
              <img src="${esc(avatarUrl)}" alt="${esc(user)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
              <span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center;">${esc(initial)}</span>
            </button>

            <div
              id="navUserDropdownMenu"
              style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 204px; background-color: #FFFFFF; border-radius: 14px; box-shadow: 0 14px 40px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.04); border: 1px solid #E5E3DC; padding: 5px; z-index: 9999;"
              role="menu"
            >
              <!-- Anthropic-style User Info Header with Avatar Alignment -->
              <div style="display: flex; align-items: center; gap: 10px; padding: 7px 10px 6px;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: rgba(217, 119, 87, 0.12); border: 1px solid rgba(217, 119, 87, 0.3); overflow: hidden; flex-shrink: 0; display: flex; align-items: center; justify-content: center;">
                  <img src="${esc(avatarUrl)}" alt="${esc(user)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                  <span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #D97757;">${esc(initial)}</span>
                </div>
                <div style="min-width: 0; flex: 1;">
                  <p style="margin: 0; font-size: 13px; font-weight: 600; color: #141413; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.25;">
                    ${esc(user)}
                  </p>
                  <p style="margin: 1px 0 0; font-size: 11px; color: #8E8D88; font-weight: 400; line-height: 1.2;">
                    ${isAdmin ? 'Administrator' : 'Personal'}
                  </p>
                </div>
              </div>

              <div style="height: 1px; background-color: rgba(20, 20, 19, 0.08); margin: 4px 6px 5px;"></div>

              ${isAdmin ? `
              <!-- Admin Panel Item -->
              <a
                href="/admin"
                style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #141413; text-decoration: none; transition: background 0.15s;"
                onmouseover="this.style.backgroundColor='#F3F1EC';"
                onmouseout="this.style.backgroundColor='transparent';"
                role="menuitem"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: #6E6D68; flex-shrink: 0;">
                  <rect width="18" height="18" x="3" y="3" rx="2"></rect>
                  <path d="M9 3v18"></path>
                  <path d="m14 9 3 3-3 3"></path>
                </svg>
                <span>Admin Panel</span>
              </a>
              ` : ''}

              <!-- My Profile Item -->
              <a
                href="/profile"
                style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #141413; text-decoration: none; transition: background 0.15s;"
                onmouseover="this.style.backgroundColor='#F3F1EC';"
                onmouseout="this.style.backgroundColor='transparent';"
                role="menuitem"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: #6E6D68; flex-shrink: 0;">
                  <circle cx="12" cy="8" r="4"></circle>
                  <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path>
                </svg>
                <span>My Profile</span>
              </a>

              <!-- My Courses Item -->
              <a
                href="/programs/index.html"
                style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #141413; text-decoration: none; transition: background 0.15s;"
                onmouseover="this.style.backgroundColor='#F3F1EC';"
                onmouseout="this.style.backgroundColor='transparent';"
                role="menuitem"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: #6E6D68; flex-shrink: 0;">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                </svg>
                <span>My Courses</span>
              </a>

              <!-- Certificates Item -->
              <a
                href="/certificate"
                style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #141413; text-decoration: none; transition: background 0.15s;"
                onmouseover="this.style.backgroundColor='#F3F1EC';"
                onmouseout="this.style.backgroundColor='transparent';"
                role="menuitem"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: #6E6D68; flex-shrink: 0;">
                  <circle cx="12" cy="8" r="6"></circle>
                  <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
                </svg>
                <span>Certificates</span>
              </a>

              <div style="height: 1px; background-color: rgba(20, 20, 19, 0.08); margin: 6px 6px;"></div>

              <!-- Logout Item -->
              <button
                type="button"
                id="navLogoutBtn"
                style="width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #141413; background: transparent; border: none; cursor: pointer; text-align: left; transition: background 0.15s, color 0.15s;"
                onmouseover="this.style.backgroundColor='#F3F1EC'; this.style.color='#DC2626';"
                onmouseout="this.style.backgroundColor='transparent'; this.style.color='#141413';"
                role="menuitem"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color: inherit; flex-shrink: 0;">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span>Log out</span>
              </button>
            </div>
          </div>
        `;

        var avatarBtn = document.getElementById('navUserAvatarBtn');
        var dropdownMenu = document.getElementById('navUserDropdownMenu');
        var logoutBtn = document.getElementById('navLogoutBtn');

        var isOpen = false;
        function toggleMenu(show) {
          isOpen = (typeof show === 'boolean') ? show : !isOpen;
          if (dropdownMenu) {
            dropdownMenu.style.display = isOpen ? 'block' : 'none';
          }
          if (avatarBtn) {
            avatarBtn.style.border = isOpen ? '2px solid var(--gold, #D97757)' : '1px solid rgba(218, 119, 86, 0.4)';
            avatarBtn.setAttribute('aria-expanded', String(isOpen));
          }
        }

        avatarBtn?.addEventListener('click', function(e) {
          e.stopPropagation();
          toggleMenu();
        });

        logoutBtn?.addEventListener('click', function() {
          signOut();
          renderNavAuth();
        });
      }

      if (mobileAuth) {
        mobileAuth.innerHTML = `
          <div class="mobile-user-box">
            <a href="/profile" class="mobile-user-link">
              <div class="mobile-user-avatar">
                <img src="${esc(avatarUrl)}" alt="${esc(user)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                <span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center;">${esc(initial)}</span>
              </div>
              <div style="min-width: 0; flex: 1;">
                <div class="mobile-user-name">${esc(user)}</div>
                <div style="font-size: 11px; color: #D97757; font-weight: 500;">${isAdmin ? 'Administrator' : 'View Profile'} →</div>
              </div>
            </a>
            ${isAdmin ? `
            <a href="/admin" style="display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px; border-radius: 10px; font-size: 13px; font-weight: 600; color: #FFFFFF; background: #141413; text-decoration: none;">
              <span>Open Admin Panel</span>
            </a>
            ` : ''}
            <button type="button" id="navMobileLogoutBtn" class="mobile-logout-btn">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="21" x2="9" y2="12"></line>
              </svg>
              <span>Log out</span>
            </button>
          </div>
        `;
        document.getElementById('navMobileLogoutBtn')?.addEventListener('click', function() {
          signOut();
          renderNavAuth();
        });
      }
    } else {
      if (container) {
        container.innerHTML = `
          <div class="nav-auth-group desktop-auth">
            <a href="/login" class="nav-auth-btn nav-auth-btn--ghost" style="color: var(--text, #141413); font-weight: 500;">Sign in</a>
          </div>
        `;
      }

      if (mobileAuth) {
        mobileAuth.innerHTML = `
          <div class="mobile-auth-guest" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
            <a href="/login" class="nav-auth-btn nav-auth-btn--ghost" style="width: 100%; text-align: center; justify-content: center; padding: 10px 16px; font-size: 13.5px; border-radius: 8px; background: #F6F4EE; border: 1px solid #E8E5DD;">Sign in</a>
          </div>
        `;
      }
    }

    if (!listenersAttached) {
      listenersAttached = true;
      document.addEventListener('click', function(e) {
        var wrapper = document.getElementById('navUserDropdownWrapper');
        if (wrapper && !wrapper.contains(e.target)) {
          var menu = document.getElementById('navUserDropdownMenu');
          var btn = document.getElementById('navUserAvatarBtn');
          if (menu) menu.style.display = 'none';
          if (btn) {
            btn.style.border = '1px solid rgba(218, 119, 86, 0.4)';
            btn.setAttribute('aria-expanded', 'false');
          }
        }

        // Close mobile menu when clicking outside
        var navLinks = document.getElementById('navLinks');
        var hamburger = document.querySelector('.hamburger-btn');
        if (navLinks && navLinks.classList.contains('show')) {
          if (!navLinks.contains(e.target) && (!hamburger || !hamburger.contains(e.target))) {
            navLinks.classList.remove('show');
          }
        }
      });

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
          var menu = document.getElementById('navUserDropdownMenu');
          var btn = document.getElementById('navUserAvatarBtn');
          if (menu) menu.style.display = 'none';
          if (btn) {
            btn.style.border = '1px solid rgba(218, 119, 86, 0.4)';
            btn.setAttribute('aria-expanded', 'false');
          }
          var navLinks = document.getElementById('navLinks');
          if (navLinks) navLinks.classList.remove('show');
          if (window.closeInquiryModal) window.closeInquiryModal();
        }

        // Global Ctrl+K / Cmd+K to focus search box
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          var searchInput = document.getElementById('courseSearchInput') || document.querySelector('.claude-search-box input');
          if (searchInput) {
            e.preventDefault();
            searchInput.focus();
            if (searchInput.select) searchInput.select();
          }
        }
      });

      // Global search submit handler
      document.addEventListener('keydown', function(e) {
        var s = document.getElementById('courseSearchInput');
        if (e.target === s && e.key === 'Enter') {
          var val = (s.value || '').trim();
          if (!window.location.pathname.includes('/programs/index.html') && val) {
            window.location.href = '/programs/index.html?search=' + encodeURIComponent(val);
          }
        }
      });

      // Prevent redundant page reload when clicking currently active page link
      document.addEventListener('click', function(e) {
        var activeLink = e.target && e.target.closest && e.target.closest('.nav-links a.active');
        if (activeLink) {
          e.preventDefault();
        }
      });

      window.addEventListener('storage', renderNavAuth);
      window.addEventListener('sie_avatar_updated', renderNavAuth);
    }
  }

  window.renderNavAuth = renderNavAuth;

  if (document.getElementById('navAuthSection') || document.getElementById('navLinks')) {
    renderNavAuth();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNavAuth);
  } else {
    renderNavAuth();
  }
})();
