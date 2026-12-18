// aHR0cHM6Ly9naXRodWIuY29tL2x1b3N0MjYvYWNhZGVtaWMtaG9tZXBhZ2U=
$(function () {
    lazyLoadOptions = {
        scrollDirection: 'vertical',
        effect: 'fadeIn',
        effectTime: 300,
        placeholder: "",
        onError: function(element) {
            console.log('[lazyload] Error loading ' + element.data('src'));
        },
        afterLoad: function(element) {
            if (element.is('img')) {
                // remove background-image style
                element.css('background-image', 'none');
                element.css('min-height', '0');
            } else if (element.is('div')) {
                // set the style to background-size: cover; 
                element.css('background-size', 'cover');
                element.css('background-position', 'center');
            }
        }
    }

    if ($.fn.Lazy) {
        $('img.lazy, div.lazy:not(.always-load)').Lazy({visibleOnly: true, ...lazyLoadOptions});
        $('div.lazy.always-load').Lazy({visibleOnly: false, ...lazyLoadOptions});
    } else {
        // CDN plugin missing: load lazy images directly so covers still appear.
        $('img.lazy[data-src]').each(function () { this.src = this.getAttribute('data-src'); });
    }

    $('[data-toggle="tooltip"]').tooltip()

    if (!$.fn.masonry || !$('.grid').length) return; // masonry is only needed on pages with a .grid
    var $grid = $('.grid').masonry({
        "percentPosition": true,
        "itemSelector": ".grid-item",
        "columnWidth": ".grid-sizer"
    });
    // layout Masonry after each image loads
    $grid.imagesLoaded().progress(function () {
        $grid.masonry('layout');
    });

    $(".lazy").on("load", function () {
        $grid.masonry('layout');
    });
});

// Navbar: add a soft shadow once the page scrolls under it (Apple-style glass bar).
(function () {
    var nav = document.querySelector('.navbar');
    if (!nav) return;
    var update = function () { nav.classList.toggle('navbar-scrolled', window.scrollY > 4); };
    window.addEventListener('scroll', update, { passive: true });
    update();
})();

// Liquid Glass navbar.
//  1. Refraction (Chromium only): build a displacement map shaped like the bar
//     — flat in the middle, bending toward the centre along a rounded "bezel"
//     at the rim, like the edge of a convex lens — and use it as an SVG filter
//     in backdrop-filter, so the page scrolling underneath is visibly lensed.
//  2. Specular light: a soft highlight that follows the pointer over the bar.
(function () {
    var nav = document.querySelector('.navbar.fixed-top');
    if (!nav) return;

    var reduce = window.matchMedia && (
        window.matchMedia('(prefers-reduced-transparency: reduce)').matches);
    // Safari and Firefox don't apply SVG filters in backdrop-filter.
    var canRefract = !reduce && !!window.chrome && window.CSS && CSS.supports('backdrop-filter', 'url(#a)');

    if (canRefract) {
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.position = 'absolute';
        svg.innerHTML =
            '<filter id="lg-navbar" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse">' +
            '<feImage result="map" preserveAspectRatio="none"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/>' +
            '</filter>';
        document.body.appendChild(svg);
        var filter = svg.querySelector('filter');
        var feImage = svg.querySelector('feImage');
        var feDisp = svg.querySelector('feDisplacementMap');

        var BEZEL = 14;   // px width of the curved rim
        var STRENGTH = 22; // max displacement (px)

        var buildMap = function (w, h, radius) {
            var c = document.createElement('canvas');
            c.width = w; c.height = h;
            var ctx = c.getContext('2d');
            var img = ctx.createImageData(w, h);
            var d = img.data;
            var r = Math.min(radius, h / 2, w / 2);
            var hx = w / 2 - r, hy = h / 2 - r;
            for (var y = 0; y < h; y++) {
                for (var x = 0; x < w; x++) {
                    var px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
                    var qx = Math.abs(px) - hx, qy = Math.abs(py) - hy;
                    var nx, ny, dist;
                    if (qx > 0 && qy > 0) {
                        var len = Math.sqrt(qx * qx + qy * qy) || 1;
                        dist = r - len; nx = qx / len * Math.sign(px); ny = qy / len * Math.sign(py);
                    } else if (qx > qy) {
                        dist = r - qx; nx = Math.sign(px); ny = 0;
                    } else {
                        dist = r - qy; nx = 0; ny = Math.sign(py);
                    }
                    // 0 at the flat centre, 1 at the very edge; squared for a lens-like curve.
                    var t = dist >= BEZEL ? 0 : Math.max(0, 1 - dist / BEZEL);
                    var m = t * t;
                    var i = (y * w + x) * 4;
                    // Sample toward the centre: edge content looks pulled in / magnified.
                    d[i] = 128 - nx * m * 127;
                    d[i + 1] = 128 - ny * m * 127;
                    d[i + 2] = 128;
                    d[i + 3] = 255;
                }
            }
            ctx.putImageData(img, 0, 0);
            return c.toDataURL();
        };

        var lastKey = '';
        var update = function () {
            var w = Math.round(nav.offsetWidth), h = Math.round(nav.offsetHeight);
            if (!w || !h) return;
            var radius = parseFloat(getComputedStyle(nav).borderTopLeftRadius) || h / 2;
            var key = w + 'x' + h + 'r' + radius;
            if (key === lastKey) return;
            lastKey = key;
            ['x', 'y'].forEach(function (a) { filter.setAttribute(a, '0'); feImage.setAttribute(a, '0'); });
            filter.setAttribute('width', w); filter.setAttribute('height', h);
            feImage.setAttribute('width', w); feImage.setAttribute('height', h);
            feImage.setAttribute('href', buildMap(w, h, radius));
            feDisp.setAttribute('scale', STRENGTH * 2);
            document.documentElement.classList.add('lg-refract');
        };
        update();
        if (window.ResizeObserver) new ResizeObserver(update).observe(nav);
        else window.addEventListener('resize', update);
    }

    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
        nav.addEventListener('pointermove', function (e) {
            var r = nav.getBoundingClientRect();
            nav.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            nav.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }, { passive: true });
        nav.addEventListener('pointerleave', function () {
            nav.style.removeProperty('--mx');
            nav.style.removeProperty('--my');
        });
    }
})();
