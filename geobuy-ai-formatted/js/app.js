/* Shared shell: header, footer, cart helpers, product card, modal, toast. */
const $ = (s, r = document) => r.querySelector(s);
const money = n => `${n} ₾`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));
const img = p => 'data:image/svg+xml,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="${p.c}"/>
                <stop offset="1" stop-color="#c4b5fd"/>
            </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#g)"/>
        <text x="200" y="195" font-size="120" text-anchor="middle">${p.icon}</text>
    </svg>
`);

const Cart = {
    get: () => store.get('gb_cart', []),
    save(c) {
        store.set('gb_cart', c);
        updateBadge();
    },
    add(id) {
        const c = this.get();
        const i = c.find(x => x.id === id);
        i ? i.qty++ : c.push({ id, qty: 1 });
        this.save(c);
    },
    setQty(id, q) {
        this.save(
            this.get()
                .map(x => (x.id === id ? { ...x, qty: q } : x))
                .filter(x => x.qty > 0)
        );
    },
    clear() {
        this.save([]);
    },
    count: () => Cart.get().reduce((a, x) => a + x.qty, 0)
};

function updateBadge() {
    const b = $('#badge');
    if (b) b.textContent = Cart.count();
}

function toast(t) {
    const e = document.createElement('div');
    e.className = 'toast';
    e.setAttribute('role', 'status');
    e.textContent = t;
    document.body.append(e);
    setTimeout(() => e.remove(), 2200);
}

function modal(html) { // returns the overlay element; call .remove() to close
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
    document.body.append(o);
    return o;
}

const productCard = p => `
    <article class="card product">
        <a href="product-details.html?id=${p.id}">
            <img src="${img(p)}" alt="${esc(p.en)}">
        </a>
        <div class="pbody">
            <span class="tag">${p.cat}</span>
            <h3>${p.name}</h3>
            <p class="muted">${p.desc}</p>
            <div class="meta">
                <b class="price">${money(p.price)}</b>
                <span>★ ${p.rating}</span>
                <span class="${p.stock ? 'ok' : 'no'}">${p.stock ? 'მარაგშია' : 'არ არის მარაგში'}</span>
            </div>
            <div class="acts">
                <a class="btn ghost sm" href="product-details.html?id=${p.id}">დეტალები</a>
                <button class="btn sm" data-add="${p.id}" ${p.stock ? '' : 'disabled'}>კალათაში</button>
                <button class="btn ghost sm" data-ask="${p.id}">ჰკითხე AI</button>
            </div>
        </div>
    </article>
`;

(function shell() {
    const pg = document.body.dataset.page;
    const nav = [
        ['index.html', 'მთავარი', 'home'],
        ['products.html', 'პროდუქტები', 'products'],
        ['assistant.html', 'AI ასისტენტი', 'assistant'],
        ['index.html#how', 'როგორ მუშაობს', '']
    ];

    $('#header').innerHTML = `
        <header class="site-header">
            <div class="wrap bar">
                <a class="logo" href="index.html">
                    <span class="logo-mark">G</span>GeoBuy <b>AI</b>
                </a>
                <nav aria-label="ნავიგაცია">
                    ${nav.map(n => `<a href="${n[0]}" ${n[2] === pg ? 'class="on"' : ''}>${n[1]}</a>`).join('')}
                </nav>
                <form class="hsearch" action="products.html">
                    <input name="q" placeholder="ძებნა…" aria-label="ძებნა">
                </form>
                <a class="icon-btn" href="cart.html" aria-label="კალათა">
                    🛒<span id="badge" class="badge">0</span>
                </a>
                <a class="icon-btn" href="orders.html" aria-label="პროფილი და შეკვეთები">👤</a>
            </div>
        </header>
    `;

    $('#footer').innerHTML = `
        <footer class="site-footer">
            <div class="wrap">
                <p><b style="color:#fff">GeoBuy AI</b> — საგანმანათლებლო პროტოტიპი. გადახდები მხოლოდ დემო/სანდბოქსია.</p>
                <a href="cart.html">კალათა</a>
                <a href="orders.html">შეკვეთები</a>
                <a href="security.html">უსაფრთხოება</a>
                <a href="activity.html">აქტივობის ჟურნალი</a>
            </div>
        </footer>
    `;

    updateBadge();

    document.addEventListener('click', async e => {
        const a = e.target.closest('[data-add]');
        const q = e.target.closest('[data-ask]');
        if (a) {
            Cart.add(Number(a.dataset.add));
            toast('პროდუქტი დაემატა კალათაში');
        }
        if (q) {
            const p = await getProductById(q.dataset.ask);
            location.href = 'assistant.html?q=' + encodeURIComponent(`მითხარი მეტი: ${p.name}`);
        }
    });
})();