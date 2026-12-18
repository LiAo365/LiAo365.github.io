// Site theme behaviour: nav shadow on scroll, cursor spotlight on cards,
// scroll reveal, and the hero network canvas.
(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Nav: compact + shadow after scrolling; close the mobile menu on link click.
    var nav = document.getElementById('site-nav');
    if (nav) {
        var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 10); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        nav.querySelectorAll('.site-nav-links a').forEach(function (a) {
            a.addEventListener('click', function () {
                if (window.jQuery) window.jQuery('#navbarResponsive').collapse('hide');
            });
        });
    }

    // Spotlight that follows the cursor.
    document.querySelectorAll('.pillar, .spotlight').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    // Scroll reveal.
    var items = document.querySelectorAll('.reveal');
    if (items.length && !reduce && 'IntersectionObserver' in window) {
        document.body.classList.add('reveal-ready');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
        items.forEach(function (el) { io.observe(el); });
    }


    // Evolution maps: draw the coloured paths once the map is on screen.
    document.querySelectorAll('.evo-map').forEach(function (map) {
        if (reduce || !('IntersectionObserver' in window)) return;
        map.classList.add('will-draw');
        var mo = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                map.getBoundingClientRect(); // flush styles so the transition runs
                requestAnimationFrame(function () { map.classList.add('drawn'); });
                mo.disconnect();
            }
        }, { threshold: 0.35 });
        mo.observe(map);
    });

    // Research section: hovering a path, key item or theme card highlights the
    // matching path, key item and cards.
    var rs = document.getElementById('research');
    if (rs) {
        var linked = rs.querySelectorAll('[data-path]');
        var set = function (path) {
            if (path) rs.setAttribute('data-hl', path); else rs.removeAttribute('data-hl');
            linked.forEach(function (el) { el.classList.toggle('is-hl', !!path && el.getAttribute('data-path') === path); });
        };
        linked.forEach(function (el) {
            el.addEventListener('mouseenter', function () { set(el.getAttribute('data-path')); });
            el.addEventListener('mouseleave', function () { set(null); });
        });
        // Click / Enter on a map path or key item: bring its theme card into view.
        rs.querySelectorAll('.evo-grp[data-path], .evo-key-list li[data-path]').forEach(function (el) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('role', 'button');
            var go = function () {
                var card = rs.querySelector('.theme-card[data-path="' + el.getAttribute('data-path') + '"]');
                if (!card) return;
                card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
                card.classList.add('is-flash');
                setTimeout(function () { card.classList.remove('is-flash'); }, 1400);
            };
            el.addEventListener('click', go);
            el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
            el.addEventListener('focus', function () { set(el.getAttribute('data-path')); });
            el.addEventListener('blur', function () { set(null); });
        });
    }


    // Paper popovers: any [data-paper] opens #paper-pop-<key>.
    var layer = document.getElementById('paper-pop-layer');
    if (layer) {
        var lastFocus = null;
        var close = function () {
            layer.hidden = true;
            layer.querySelectorAll('.paper-pop').forEach(function (p) { p.hidden = true; });
            document.body.classList.remove('pop-open');
            if (lastFocus) lastFocus.focus();
        };
        var open = function (key, trigger) {
            var pop = document.getElementById('paper-pop-' + key);
            if (!pop) return;
            lastFocus = trigger;
            layer.hidden = false;
            pop.hidden = false;
            pop.scrollTop = 0;
            var img = pop.querySelector('img[data-src]');
            if (img && !img.src) img.src = img.getAttribute('data-src');
            document.body.classList.add('pop-open');
            pop.querySelector('.paper-pop-close').focus();
        };
        document.querySelectorAll('[data-paper]').forEach(function (el) {
            el.addEventListener('click', function (e) {
                var link = e.target.closest('a');
                if (link && link !== el && el.contains(link)) return; // real links inside a card still work
                e.preventDefault(); e.stopPropagation(); open(el.getAttribute('data-paper'), el);
            });
            el.addEventListener('keydown', function (e) {
                if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); open(el.getAttribute('data-paper'), el); }
            });
        });
        layer.querySelectorAll('[data-pop-close]').forEach(function (el) { el.addEventListener('click', close); });
        // A link to an anchor on this page: close the dialog first, then let the jump happen.
        layer.querySelectorAll('.paper-pop a[href*="#"]').forEach(function (a) {
            a.addEventListener('click', function () {
                if (a.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')) close();
            });
        });
        // Keep Tab inside the open dialog.
        layer.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab') return;
            var pop = layer.querySelector('.paper-pop:not([hidden])');
            if (!pop) return;
            var f = pop.querySelectorAll('a[href], button:not([disabled])');
            if (!f.length) return;
            var first = f[0], last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !layer.hidden) close(); });
    }


    // Publications page: All / First-author filter.
    var filter = document.querySelector('.pub-filter');
    if (filter) {
        filter.querySelectorAll('button').forEach(function (b) {
            b.addEventListener('click', function () {
                var mode = b.getAttribute('data-filter');
                filter.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
                document.querySelectorAll('.pub-card').forEach(function (c) {
                    var hide = (mode === 'first' && c.getAttribute('data-first') !== '1') ||
                               (mode === 'ccfa' && !(c.getAttribute('data-first') === '1' && c.getAttribute('data-ccfa') === '1'));
                    c.classList.toggle('is-filtered', hide);
                });
                document.querySelectorAll('h2[id^="year-"]').forEach(function (h) {
                    var list = h.nextElementSibling;
                    var any = list && list.querySelector('.pub-card:not(.is-filtered)');
                    h.classList.toggle('is-filtered', !any);
                    if (list) list.classList.toggle('is-filtered', !any);
                });
            });
        });
        var fm = (location.search.match(/[?&]filter=(first|ccfa)\b/) || [])[1];
        if (fm) {
            var fb = filter.querySelector('[data-filter="' + fm + '"]');
            if (fb) fb.click();
        }
    }


    // Anchors that exist in both languages (e.g. #astar / #astar-zh): jump to the visible one.
    var fixHash = function () {
        var id = decodeURIComponent(location.hash.slice(1));
        if (!id) return;
        var el = document.getElementById(id);
        if (el && el.offsetParent === null) {
            var alt = document.getElementById(id + '-zh');
            if (alt && alt.offsetParent !== null) alt.scrollIntoView({ block: 'start' });
        }
    };
    window.addEventListener('hashchange', fixHash);
    window.addEventListener('load', function () { setTimeout(fixHash, 50); });

    // Hero canvas: drifting nodes joined by faint edges, a few highlighted
    // "components" in the brand colours; edges near the cursor brighten.
    var canvas = document.querySelector('.hero-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var hero = canvas.parentElement;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, nodes = [], mouse = { x: -1e4, y: -1e4 }, running = true, raf = null;
    var COLORS = ['53,103,168', '106,90,205', '42,157,143'];
    var LINK = 140;

    function build() {
        var rect = hero.getBoundingClientRect();
        W = rect.width; H = rect.height;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(Math.min(90, Math.max(28, W * H / 16000)));
        nodes = [];
        for (var i = 0; i < n; i++) {
            nodes.push({
                x: Math.random() * W,
                y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
                r: Math.random() < 0.14 ? 3.2 : 1.6 + Math.random() * 0.8,
                c: COLORS[i % 3]
            });
        }
    }

    function frame() {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < nodes.length; i++) {
            var a = nodes[i];
            if (!reduce) {
                a.x += a.vx; a.y += a.vy;
                if (a.x < 0 || a.x > W) a.vx *= -1;
                if (a.y < 0 || a.y > H) a.vy *= -1;
            }
            for (var j = i + 1; j < nodes.length; j++) {
                var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < LINK) {
                    var mx = (a.x + b.x) / 2 - mouse.x, my = (a.y + b.y) / 2 - mouse.y;
                    var near = Math.max(0, 1 - Math.sqrt(mx * mx + my * my) / 220);
                    ctx.strokeStyle = 'rgba(' + a.c + ',' + ((1 - d / LINK) * (0.16 + 0.4 * near)).toFixed(3) + ')';
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
        }
        for (var k = 0; k < nodes.length; k++) {
            var p = nodes[k];
            ctx.fillStyle = 'rgba(' + p.c + ',' + (p.r > 3 ? 0.55 : 0.35) + ')';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            if (p.r > 3) {
                ctx.strokeStyle = 'rgba(' + p.c + ',0.18)';
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI * 2); ctx.stroke();
            }
        }
        if (running && !reduce) raf = requestAnimationFrame(frame);
    }

    build();
    frame();

    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { build(); if (reduce) frame(); }, 150);
    });
    hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('mouseleave', function () { mouse.x = mouse.y = -1e4; });

    // Pause when the hero is off screen.
    if ('IntersectionObserver' in window && !reduce) {
        new IntersectionObserver(function (entries) {
            running = entries[0].isIntersecting;
            if (running && !raf) raf = requestAnimationFrame(frame);
            if (!running && raf) { cancelAnimationFrame(raf); raf = null; }
        }).observe(hero);
    }
})();
