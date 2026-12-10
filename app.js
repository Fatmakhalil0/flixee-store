/* Flixee Store front end. The cart is visual only: nothing is sent anywhere. */

(function () {
    'use strict';

    var PREVIEW = 8;

    var state = {
        filter: 'all',
        query: '',
        cart: {},
        cartOpen: false,
        checkedOut: false
    };

    var el = {
        chips: document.getElementById('chips'),
        search: document.getElementById('search-input'),
        sections: document.getElementById('sections'),
        empty: document.getElementById('empty'),
        backRow: document.getElementById('back-row'),
        back: document.getElementById('back'),
        cartBar: document.getElementById('cart-bar'),
        cartPanel: document.getElementById('cart-panel'),
        count: document.getElementById('piece-count')
    };

    function esc(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function money(value) {
        return 'EGP ' + value.toLocaleString('en-US');
    }

    function findProduct(id) {
        for (var i = 0; i < PRODUCTS.length; i += 1) {
            if (PRODUCTS[i].id === id) return PRODUCTS[i];
        }
        return null;
    }

    function labelFor(id) {
        for (var i = 0; i < SECTIONS.length; i += 1) {
            if (SECTIONS[i].id === id) return SECTIONS[i].label;
        }
        return '';
    }

    function cartLines() {
        return Object.keys(state.cart).map(Number).sort(function (a, b) { return a - b; }).map(function (id) {
            var product = findProduct(id);
            return product ? { product: product, quantity: state.cart[id] } : null;
        }).filter(Boolean);
    }

    function cartCount() {
        return cartLines().reduce(function (sum, line) { return sum + line.quantity; }, 0);
    }

    function cartSubtotal() {
        return cartLines().reduce(function (sum, line) { return sum + line.quantity * line.product.price; }, 0);
    }

    function matches(product) {
        if (state.filter !== 'all' && product.category !== state.filter) return false;
        var q = state.query.trim().toLowerCase();
        if (!q) return true;
        return [product.name, product.note, product.mark, product.code].some(function (field) {
            return String(field).toLowerCase().indexOf(q) !== -1;
        });
    }

    function cardMarkup(product) {
        var quantity = state.cart[product.id] || 0;
        return '<article class="card">' +
            '<div class="plate" data-cat="' + esc(product.category) + '">' +
                '<img src="' + esc(product.photo) + '" alt="' + esc(product.name) + '" loading="lazy" decoding="async">' +
                '<span class="plate-number">' + (product.id < 10 ? '0' + product.id : product.id) + '</span>' +
            '</div>' +
            '<h3 class="card-name">' + esc(product.name) + '</h3>' +
            (product.note ? '<p class="card-note">' + esc(product.note) + '</p>' : '') +
            (product.code ? '<p class="card-code">Code ' + esc(product.code) + '</p>' : '') +
            '<div class="card-foot">' +
                '<span class="price">' + money(product.price) + '</span>' +
                '<button type="button" class="btn" data-add="' + product.id + '" aria-label="Add ' + esc(product.name) + ' to cart">Add</button>' +
            '</div>' +
            (quantity > 0 ? '<p class="in-cart">' + quantity + ' in cart</p>' : '') +
        '</article>';
    }

    function renderChips() {
        var html = '<button type="button" class="chip" data-filter="all" aria-pressed="' + (state.filter === 'all') + '">Everything</button>';
        SECTIONS.forEach(function (section) {
            html += '<button type="button" class="chip" data-filter="' + esc(section.id) + '" aria-pressed="' + (state.filter === section.id) + '">' + esc(section.label) + '</button>';
        });
        el.chips.innerHTML = html;
    }

    function renderCatalogue() {
        var trimmed = state.filter === 'all' && state.query.trim() === '';
        var visible = PRODUCTS.filter(matches);
        var html = '';
        var shown = 0;

        SECTIONS.forEach(function (section) {
            var items = visible.filter(function (product) { return product.category === section.id; });
            if (!items.length) return;
            shown += 1;
            var list = trimmed ? items.slice(0, PREVIEW) : items;
            html += '<section class="section">' +
                '<div class="section-head">' +
                    '<div>' +
                        '<h2 class="section-title">' + esc(section.label) + '</h2>' +
                        '<p class="section-intro">' + esc(section.intro) + '</p>' +
                    '</div>' +
                    '<span class="section-count">' + items.length + (items.length === 1 ? ' piece' : ' pieces') + '</span>' +
                '</div>' +
                '<div class="grid">' + list.map(cardMarkup).join('') + '</div>' +
                (trimmed && items.length > PREVIEW
                    ? '<button type="button" class="more" data-filter="' + esc(section.id) + '">See all ' + items.length + ' in ' + esc(section.label.toLowerCase()) + '</button>'
                    : '') +
            '</section>';
        });

        el.sections.innerHTML = html;

        if (!shown) {
            var where = state.filter === 'all' ? 'the store' : labelFor(state.filter).toLowerCase();
            el.empty.textContent = 'Nothing in ' + where + ' matches "' + state.query.trim() + '". Try a shorter word, or clear the search.';
            el.empty.hidden = false;
        } else {
            el.empty.hidden = true;
        }

        el.backRow.hidden = !(state.filter !== 'all' || state.query.trim() !== '');
    }

    function renderCart() {
        var lines = cartLines();
        var count = cartCount();

        if (!count) {
            el.cartBar.hidden = true;
            el.cartBar.innerHTML = '';
            el.cartPanel.hidden = true;
            el.cartPanel.innerHTML = '';
            state.cartOpen = false;
            return;
        }

        el.cartBar.hidden = false;
        el.cartBar.className = 'cart-bar';
        el.cartBar.innerHTML =
            '<p><strong>' + count + (count === 1 ? ' item' : ' items') + '</strong> in your cart</p>' +
            '<div class="cart-bar-side">' +
                '<span class="cart-total">' + money(cartSubtotal()) + '</span>' +
                '<button type="button" class="btn is-primary" id="toggle-cart" aria-expanded="' + state.cartOpen + '">' + (state.cartOpen ? 'Hide cart' : 'View cart') + '</button>' +
            '</div>';

        if (!state.cartOpen) {
            el.cartPanel.hidden = true;
            el.cartPanel.innerHTML = '';
            return;
        }

        el.cartPanel.hidden = false;
        el.cartPanel.className = 'cart-panel';
        el.cartPanel.innerHTML =
            '<ul class="cart-list">' + lines.map(function (line) {
                return '<li class="cart-row">' +
                    '<div class="cart-info">' +
                        '<p class="cart-name">' + esc(line.product.name) + '</p>' +
                        '<p class="cart-unit">' + money(line.product.price) + ' each</p>' +
                    '</div>' +
                    '<div class="cart-side">' +
                        '<p class="cart-line">' + money(line.product.price * line.quantity) + '</p>' +
                        '<div class="stepper">' +
                            '<button type="button" class="step" data-less="' + line.product.id + '" aria-label="One less ' + esc(line.product.name) + '">&minus;</button>' +
                            '<span class="step-count" aria-live="polite">' + line.quantity + '</span>' +
                            '<button type="button" class="step" data-more="' + line.product.id + '" aria-label="One more ' + esc(line.product.name) + '">+</button>' +
                        '</div>' +
                    '</div>' +
                '</li>';
            }).join('') + '</ul>' +
            '<div class="cart-foot">' +
                '<p class="cart-subtotal"><span>Subtotal</span><strong>' + money(cartSubtotal()) + '</strong></p>' +
                '<div class="cart-actions">' +
                    '<button type="button" class="btn is-primary" id="checkout">Checkout</button>' +
                    '<button type="button" class="btn is-ghost" id="clear-cart">Clear cart</button>' +
                '</div>' +
            '</div>' +
            (state.checkedOut ? '<p class="notice"><strong>Nothing was ordered</strong>This is a preview store. Checkout is not connected, so no order was placed and nothing was charged.</p>' : '');
    }

    function refresh() {
        renderChips();
        renderCatalogue();
        renderCart();
    }

    function addToCart(id) {
        state.cart[id] = (state.cart[id] || 0) + 1;
        state.checkedOut = false;
        refresh();
    }

    function setQuantity(id, quantity) {
        if (quantity <= 0) delete state.cart[id];
        else state.cart[id] = quantity;
        state.checkedOut = false;
        refresh();
    }

    function choose(filter) {
        state.filter = filter;
        state.cartOpen = false;
        refresh();
    }

    document.addEventListener('click', function (event) {
        var target = event.target.closest('button');
        if (!target) return;

        if (target.hasAttribute('data-add')) {
            addToCart(Number(target.getAttribute('data-add')));
            return;
        }
        if (target.hasAttribute('data-filter') || target.hasAttribute('data-goto')) {
            choose(target.getAttribute('data-filter') || target.getAttribute('data-goto'));
            return;
        }
        if (target.hasAttribute('data-less')) {
            var lessId = Number(target.getAttribute('data-less'));
            setQuantity(lessId, (state.cart[lessId] || 0) - 1);
            return;
        }
        if (target.hasAttribute('data-more')) {
            var moreId = Number(target.getAttribute('data-more'));
            setQuantity(moreId, (state.cart[moreId] || 0) + 1);
            return;
        }
        if (target.id === 'toggle-cart') {
            state.cartOpen = !state.cartOpen;
            renderCart();
            return;
        }
        if (target.id === 'checkout') {
            state.checkedOut = true;
            renderCart();
            return;
        }
        if (target.id === 'clear-cart') {
            state.cart = {};
            state.checkedOut = false;
            refresh();
            return;
        }
        if (target.id === 'back') {
            state.filter = 'all';
            state.query = '';
            el.search.value = '';
            refresh();
        }
    });

    el.search.addEventListener('input', function (event) {
        state.query = event.target.value;
        refresh();
    });

    if (el.count) el.count.textContent = String(PRODUCTS.length);

    refresh();
}());
