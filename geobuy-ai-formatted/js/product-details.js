(async function () {
    const p = await getProductById(new URLSearchParams(location.search).get('id'));
    const box = $('#detail');

    if (!p) {
        box.innerHTML = '<p>პროდუქტი ვერ მოიძებნა. <a href="products.html">დაბრუნდი კატალოგში</a></p>';
        return;
    }

    document.title = p.name + ' — GeoBuy AI';
    box.innerHTML = `
        <div class="hero-grid">
            <img src="${img(p)}" alt="${esc(p.en)}" style="border-radius:20px">
            <div>
                <span class="tag">${p.cat}</span>
                <h1 style="font-size:2.2rem">${p.name}</h1>
                <p class="muted">${p.en}</p>
                <p>${p.desc}</p>
                <p><b>${p.spec[0]}:</b> ${p.spec[1]} &nbsp; ★ ${p.rating}</p>
                <p class="stat">${money(p.price)}</p>
                <p class="${p.stock ? 'ok' : 'no'}">${p.stock ? 'მარაგშია' : 'არ არის მარაგში'}</p>
                <div class="row">
                    <button class="btn" data-add="${p.id}" ${p.stock ? '' : 'disabled'}>კალათაში დამატება</button>
                    <button class="btn ghost" data-ask="${p.id}">ჰკითხე AI</button>
                </div>
            </div>
        </div>
    `;
})();