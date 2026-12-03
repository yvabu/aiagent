/* Assistant UI. Talks ONLY to sendAgentMessage() from mock-api.js. */
(function () {
    const feed = $('#feed');
    const hist = () => store.get('gb_hist', []);

    function bubble(role, html) {
        const d = document.createElement('div');
        d.className = 'msg ' + role;
        d.innerHTML = html;
        feed.append(d);
        feed.scrollTop = feed.scrollHeight;
        return d;
    }

    function drawHist() {
        $('#hist').innerHTML = hist()
            .map(h => `<button data-h="${esc(h)}">${esc(h)}</button>`)
            .join('') || '<p class="muted">ისტორია ცარიელია</p>';
    }

    const rec = ({ product: p, reason }) => `
        <div class="rec">
            <img src="${img(p)}" alt="${esc(p.en)}">
            <div>
                <b>${p.name}</b> — ${money(p.price)}
                <div class="muted">${p.spec[0]}: ${p.spec[1]} · ★ ${p.rating}</div>
                <div class="why">რატომ გირჩევ: ${reason}</div>
                <div class="acts" style="margin-top:6px">
                    <button class="btn sm" data-add="${p.id}">კალათაში</button>
                    <a class="btn ghost sm" href="product-details.html?id=${p.id}">დეტალები</a>
                </div>
            </div>
        </div>
    `;

    async function ask(text) {
        text = text.trim();
        if (!text) return;
        bubble('user', esc(text));
        store.set('gb_hist', [text, ...hist().filter(h => h !== text)].slice(0, 8));
        drawHist();

        const t = bubble('ai', '<span class="dots"><i></i><i></i><i></i></span> ასისტენტი ამუშავებს მოთხოვნას…');
        $('#status').textContent = '● მუშაობს';

        try {
            const r = await sendAgentMessage(text);
            t.innerHTML = `<p>${esc(r.text)}</p>${r.items.map(rec).join('')}`;
        } catch {
            t.textContent = 'შეცდომა: მოთხოვნა ვერ დამუშავდა. სცადე ხელახლა.';
        }

        $('#status').textContent = '● მზადაა';
        feed.scrollTop = feed.scrollHeight;
    }

    $('#chatForm').addEventListener('submit', e => {
        e.preventDefault();
        const i = $('#msg');
        ask(i.value);
        i.value = '';
    });

    document.addEventListener('click', e => {
        const c = e.target.closest('[data-p],[data-h]');
        if (c) ask(c.dataset.p || c.dataset.h);
        if (e.target.id === 'newChat') {
            feed.innerHTML = '';
            greet();
        }
    });

    const greet = () => bubble('ai', 'გამარჯობა! მე ვარ GeoBuy AI-ის დემო ასისტენტი. ვმუშაობ ლოკალურ სიმულაციაზე — არა რეალურ LLM-ზე. მითხარი რას ეძებ და რა ბიუჯეტი გაქვს.');
    greet();
    drawHist();

    const q = new URLSearchParams(location.search).get('q');
    if (q) ask(q);
})();