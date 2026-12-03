(async function () {
    const box = $('#cart');
    const all = await getProducts();

    function render() {
        const lines = Cart.get().map(i => ({ ...i, p: all.find(p => p.id === i.id) }));
        if (!lines.length) {
            box.innerHTML = `
                <div class="card">
                    <h3>კალათა ცარიელია</h3>
                    <p>დაამატე პროდუქტები კატალოგიდან ან ჰკითხე AI ასისტენტს.</p>
                    <a class="btn" href="products.html">პროდუქტების ნახვა</a>
                </div>
            `;
            return;
        }

        const sub = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
        box.innerHTML = `
            <div class="two">
                <div class="card">
                    ${lines.map(l => `
                        <div class="cartline">
                            <img src="${img(l.p)}" alt="${esc(l.p.en)}">
                            <div>
                                <b>${l.p.name}</b>
                                <div class="muted">${money(l.p.price)} / ცალი</div>
                                <div class="qty">
                                    <button data-q="${l.p.id}:${l.qty - 1}" aria-label="შემცირება">−</button>
                                    <span>${l.qty}</span>
                                    <button data-q="${l.p.id}:${l.qty + 1}" aria-label="გაზრდა">+</button>
                                </div>
                            </div>
                            <div>
                                <b>${money(l.p.price * l.qty)}</b><br>
                                <button class="btn ghost sm" data-q="${l.p.id}:0">წაშლა</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="card">
                    <h3>ჯამი</h3>
                    <p>ქვეჯამი: <b>${money(sub)}</b></p>
                    <p class="muted">მიწოდების საფასური გამოითვლება გადახდისას.</p>
                    <a class="btn" href="checkout.html">გადახდაზე გადასვლა</a>
                </div>
            </div>
        `;
    }

    box.addEventListener('click', e => {
        const b = e.target.closest('[data-q]');
        if (!b) return;
        const [id, q] = b.dataset.q.split(':').map(Number);
        Cart.setQty(id, q);
        render();
    });

    render();
})();