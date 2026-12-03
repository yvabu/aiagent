/* Catalog page (filters/sort) + popular products on the homepage. */
(async function () {
    const all = await getProducts();
    const pop = $('#popular');
    if (pop) {
        pop.innerHTML = all
            .slice()
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3)
            .map(productCard)
            .join('');
    }

    const grid = $('#catalog');
    if (!grid) return;

    const prm = new URLSearchParams(location.search);
    $('#q').value = prm.get('q') || '';
    $('#cat').value = prm.get('cat') || '';

    const cats = [...new Set(all.map(p => p.cat))];
    $('#cat').innerHTML += cats.map(c => `<option>${c}</option>`).join('');
    $('#cat').value = prm.get('cat') || '';

    function render() {
        const q = $('#q').value.toLowerCase();
        const c = $('#cat').value;
        const s = $('#sort').value;

        let l = all.filter(p =>
            (p.name + p.en).toLowerCase().includes(q) &&
            (!c || p.cat === c) &&
            (!$('#stock').checked || p.stock)
        );
        if (s) {
            l.sort((a, b) => (s === 'asc' ? a.price - b.price : b.price - a.price));
        }
        grid.innerHTML = l.map(productCard).join('') || '<p>პროდუქტი ვერ მოიძებნა. შეცვალე ფილტრები.</p>';
    }

    ['input', 'change'].forEach(ev => $('#filters').addEventListener(ev, render));
    render();
})();