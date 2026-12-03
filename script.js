/* Marc Garcia portfolio: theme, email, gallery, scroll effects */
(function () {
    'use strict';

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* ---------- Email (assembled here so it is never obfuscated or scraped) ---------- */
    var EMAIL = 'marcg928' + '@' + 'gmail' + '.com';

    $all('[data-email-text]').forEach(function (el) { el.textContent = EMAIL; });
    $all('[data-email-link]').forEach(function (el) { el.textContent = EMAIL; });

    var gmailLink = $('#gmailLink');
    var defaultMailLink = $('#defaultMailLink');
    if (gmailLink) {
        gmailLink.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' +
            encodeURIComponent(EMAIL) + '&su=' + encodeURIComponent("Let's connect");
    }
    if (defaultMailLink) { defaultMailLink.href = 'mailto:' + EMAIL; }

    /* ---------- Theme ---------- */
    var root = document.documentElement;
    var themeBtn = $('#themeBtn');
    var themeLabel = $('#themeLabel');

    function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
    function syncThemeLabel() {
        if (themeLabel) { themeLabel.textContent = currentTheme() === 'dark' ? 'Light' : 'Dark'; }
    }
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('theme', next); } catch (e) {}
            syncThemeLabel();
        });
    }
    syncThemeLabel();

    /* ---------- Overlays: lightbox + email modal ---------- */
    var lightbox = $('#lightbox');
    var lbImg = $('#lbImg');
    var lbCount = $('#lbCount');
    var lbTitle = $('#lbTitle');
    var lbPrev = $('#lbPrev');
    var lbNext = $('#lbNext');
    var lbClose = $('#lbClose');

    var emailModal = $('#emailModal');
    var openEmailBtn = $('#openEmail');
    var emailClose = $('#emailClose');
    var copyBtn = $('#copyEmail');

    var items = [];
    var idx = 0;
    var title = '';
    var lastFocus = null;
    var touchX = null;

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function buildList(el) {
        var list = el.getAttribute('data-images');
        if (list) {
            return list.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        }
        var prefix = el.getAttribute('data-prefix');
        var count = parseInt(el.getAttribute('data-count'), 10) || 0;
        var ext = el.getAttribute('data-ext') || 'jpg';
        var out = [];
        for (var i = 1; i <= count; i++) { out.push(prefix + i + '.' + ext); }
        return out;
    }

    function show(i) {
        if (!items.length) { return; }
        idx = (i + items.length) % items.length;
        lbImg.src = items[idx];
        lbImg.alt = title + ', image ' + (idx + 1) + ' of ' + items.length;
        lbCount.textContent = pad(idx + 1) + ' / ' + pad(items.length);
        if (items.length > 1) {
            var preload = new Image();
            preload.src = items[(idx + 1) % items.length];
        }
    }

    function lockScroll(lock) { document.body.style.overflow = lock ? 'hidden' : ''; }

    function openLightbox(trigger) {
        items = buildList(trigger);
        if (!items.length) { return; }
        title = trigger.getAttribute('data-title') || '';
        lbTitle.textContent = title;
        lightbox.classList.toggle('single', items.length < 2);
        lastFocus = trigger;
        show(0);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        lockScroll(true);
        lbClose.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        lbImg.removeAttribute('src');
        lockScroll(false);
        if (lastFocus) { lastFocus.focus(); }
    }

    function openEmail() {
        lastFocus = openEmailBtn;
        emailModal.classList.add('open');
        emailModal.setAttribute('aria-hidden', 'false');
        lockScroll(true);
        if (gmailLink) { gmailLink.focus(); }
    }

    function closeEmail() {
        emailModal.classList.remove('open');
        emailModal.setAttribute('aria-hidden', 'true');
        lockScroll(false);
        if (lastFocus) { lastFocus.focus(); }
    }

    function copyEmail() {
        function done() {
            copyBtn.textContent = 'Copied';
            setTimeout(function () { copyBtn.textContent = 'Copy email'; }, 1800);
        }
        function fallback() {
            var t = document.createElement('textarea');
            t.value = EMAIL;
            t.setAttribute('readonly', '');
            t.style.position = 'fixed';
            t.style.opacity = '0';
            document.body.appendChild(t);
            t.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(t);
            done();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(EMAIL).then(done).catch(fallback);
        } else {
            fallback();
        }
    }

    $all('[data-lightbox]').forEach(function (btn) {
        btn.addEventListener('click', function () { openLightbox(btn); });
    });

    if (lbPrev) { lbPrev.addEventListener('click', function () { show(idx - 1); }); }
    if (lbNext) { lbNext.addEventListener('click', function () { show(idx + 1); }); }
    if (lbClose) { lbClose.addEventListener('click', closeLightbox); }

    if (lightbox) {
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox || e.target.classList.contains('lb-stage')) { closeLightbox(); }
        });
        lightbox.addEventListener('touchstart', function (e) {
            touchX = e.changedTouches[0].clientX;
        }, { passive: true });
        lightbox.addEventListener('touchend', function (e) {
            if (touchX === null || items.length < 2) { return; }
            var dx = e.changedTouches[0].clientX - touchX;
            touchX = null;
            if (Math.abs(dx) > 50) { show(idx + (dx < 0 ? 1 : -1)); }
        }, { passive: true });
    }

    if (openEmailBtn) { openEmailBtn.addEventListener('click', openEmail); }
    if (emailClose) { emailClose.addEventListener('click', closeEmail); }
    if (copyBtn) { copyBtn.addEventListener('click', copyEmail); }
    if (emailModal) {
        emailModal.addEventListener('click', function (e) {
            if (e.target === emailModal) { closeEmail(); }
        });
    }

    document.addEventListener('keydown', function (e) {
        var lbOpen = lightbox && lightbox.classList.contains('open');
        var mailOpen = emailModal && emailModal.classList.contains('open');
        if (e.key === 'Escape') {
            if (lbOpen) { closeLightbox(); }
            if (mailOpen) { closeEmail(); }
        } else if (lbOpen && e.key === 'ArrowRight') {
            show(idx + 1);
        } else if (lbOpen && e.key === 'ArrowLeft') {
            show(idx - 1);
        }
    });

    /* ---------- Scroll reveal ---------- */
    var reveals = $all('.reveal');
    if ('IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { revealObserver.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Highlight current section in the top bar ---------- */
    var navLinks = $all('.nav-links a');
    var sections = navLinks
        .map(function (a) { return $(a.getAttribute('href')); })
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) { return; }
                navLinks.forEach(function (a) {
                    a.removeAttribute('aria-current');
                    if (a.getAttribute('href') === '#' + entry.target.id) {
                        a.setAttribute('aria-current', 'true');
                    }
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
        sections.forEach(function (s) { navObserver.observe(s); });
    }
})();
