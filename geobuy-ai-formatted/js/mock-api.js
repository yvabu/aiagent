/* GeoBuy AI — service layer.
   ALL data access lives here. Every function is a MOCK (localStorage + local logic).
   To go live, replace each body with: fetch(`${API_BASE_URL}/...`) to the FastAPI backend. */
const API_BASE_URL = 'http://localhost:8000/api'; // future FastAPI base URL (unused while mocked)
const delay = (ms = 500) => new Promise(r => setTimeout(r, ms));
const store = {
    get: (k, d) => {
        try {
            const v = JSON.parse(localStorage.getItem(k));
            return v ?? d;
        } catch {
            return d;
        }
    },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
};

const PRODUCTS = [
    {
        id: 1,
        name: 'უსადენო ყურსასმენები',
        en: 'Wireless Bluetooth Headphones',
        price: 150,
        cat: 'აუდიო',
        spec: ['ბატარეა', '30 საათი'],
        batt: 30,
        rating: 4.8,
        stock: true,
        icon: '🎧',
        c: '#4f46e5',
        desc: 'ხმაურის შემცირება და ღრმა ბასი ყოველდღიური გამოყენებისთვის.'
    },
    {
        id: 2,
        name: 'სმარტ საათი',
        en: 'Smart Watch',
        price: 180,
        cat: 'აქსესუარები',
        spec: ['ბატარეა', '7 დღე'],
        batt: 168,
        rating: 4.7,
        stock: true,
        icon: '⌚',
        c: '#7c3aed',
        desc: 'ნაბიჯების, ძილისა და პულსის მონიტორინგი, შეტყობინებები ტელეფონიდან.'
    },
    {
        id: 3,
        name: 'Bluetooth დინამიკი',
        en: 'Bluetooth Speaker',
        price: 90,
        cat: 'აუდიო',
        spec: ['ბატარეა', '12 საათი'],
        batt: 12,
        rating: 4.6,
        stock: false,
        icon: '🔊',
        c: '#2563eb',
        desc: 'კომპაქტური, წყალგაუმტარი დინამიკი მძლავრი ხმით.'
    },
    {
        id: 4,
        name: 'უსადენო მაუსი',
        en: 'Wireless Mouse',
        price: 55,
        cat: 'კომპიუტერული აქსესუარები',
        spec: ['კავშირი', '2.4 GHz'],
        batt: null,
        rating: 4.5,
        stock: true,
        icon: '🖱️',
        c: '#0ea5e9',
        desc: 'ერგონომიული მაუსი ჩუმი ღილაკებით და სტაბილური კავშირით.'
    },
    {
        id: 5,
        name: 'მექანიკური კლავიატურა',
        en: 'Mechanical Keyboard',
        price: 170,
        cat: 'კომპიუტერული აქსესუარები',
        spec: ['კავშირი', 'USB'],
        batt: null,
        rating: 4.9,
        stock: true,
        icon: '⌨️',
        c: '#6d28d9',
        desc: 'სწრაფი მექანიკური გადამრთველები და განათებული ღილაკები.'
    }
];

const DEFAULT_PERMS = {
    budget: 200,
    cats: ['აუდიო', 'აქსესუარები', 'კომპიუტერული აქსესუარები'],
    maxQty: 2,
    auto: true,
    approvalAbove: 100
};
const getPermissions = () => store.get('gb_perms', DEFAULT_PERMS);
const savePermissions = p => store.set('gb_perms', p);

/* Audit log: in the real system the backend writes these. */
function logEvent(name, desc, status, orderId = '—') {
    const l = store.get('gb_log', []);
    l.unshift({
        time: new Date().toLocaleString('ka-GE'),
        name,
        desc,
        status,
        orderId
    });
    store.set('gb_log', l.slice(0, 100));
}

async function getAuditLogs() {
    await delay(150);
    if (!store.get('gb_log', null)) {
        store.set('gb_log', [
            {
                time: '2026-12-02 18:41',
                name: 'გადახდა წარმატებით დასრულდა',
                desc: 'სანდბოქსი: გადახდა დადასტურდა',
                status: 'success',
                orderId: 'GB-1002'
            },
            {
                time: '2026-12-02 18:40',
                name: 'Firewall შემოწმება წარმატებულია',
                desc: 'ბიუჯეტი და კატეგორია დაცულია',
                status: 'success',
                orderId: 'GB-1002'
            },
            {
                time: '2026-11-28 12:10',
                name: 'გადახდა დაბლოკილია',
                desc: 'თანხა აღემატება ლიმიტს',
                status: 'blocked',
                orderId: 'GB-1001'
            }
        ]);
    }
    return store.get('gb_log', []);
}

async function getProducts() {
    await delay(150);
    return PRODUCTS;
}

async function getProductById(id) {
    await delay(100);
    return PRODUCTS.find(p => p.id === Number(id)) || null;
}

async function searchProducts(q) {
    await delay(150);
    q = (q || '').toLowerCase();
    return PRODUCTS.filter(p => (p.name + p.en + p.cat).toLowerCase().includes(q));
}

/* MOCK agent: keyword + budget parsing. It is NOT an LLM. */
async function sendAgentMessage(msg) {
    logEvent('მომხმარებლის მოთხოვნა მიღებულია', msg.slice(0, 70), 'success');
    await delay(900);

    const budget = (msg.match(/(\d+)/) || [])[1] ? Number(msg.match(/(\d+)/)[1]) : null;
    const kw = [
        [/ყურსას/, p => p.id === 1],
        [/დინამიკ/, p => p.id === 3],
        [/საათ/, p => p.id === 2],
        [/მაუს/, p => p.id === 4],
        [/კლავიატ/, p => p.id === 5],
        [/კომპიუტერ/, p => p.cat.startsWith('კომპ')],
        [/აუდიო/, p => p.cat === 'აუდიო']
    ];
    const hit = kw.filter(([r]) => r.test(msg)).map(k => k[1]);
    let list = PRODUCTS.filter(p => p.stock && (!hit.length || hit.some(f => f(p))));

    logEvent('პროდუქტების ძებნა დაიწყო', `კატალოგში ნაპოვნია ${list.length} ვარიანტი`, 'success');
    if (budget) list = list.filter(p => p.price <= budget);

    const byBattery = /ბატარე/.test(msg);
    list = byBattery
        ? list.filter(p => p.batt).sort((a, b) => b.batt - a.batt)
        : list.sort((a, b) => b.rating - a.rating);
    list = list.slice(0, 3);

    if (!list.length) {
        return {
            text: 'ამ პირობებით პროდუქტი ვერ ვიპოვე. სცადე უფრო მაღალი ბიუჯეტი ან სხვა კატეგორია.',
            items: []
        };
    }

    logEvent('პროდუქტები შედარდა', list.map(p => p.name).join(', '), 'success');
    logEvent('პროდუქტი შეირჩა', list[0].name, 'success');

    const items = list.map(p => ({
        product: p,
        reason: `${byBattery ? 'ბატარეის ხანგრძლივობა: ' + p.spec[1] + '. ' : ''}რეიტინგი ${p.rating}, ფასი ${p.price} ₾${budget ? ' — ჯდება ' + budget + ' ₾ ბიუჯეტში' : ''}.`
    }));
    const buy = /იყიდ|შეუკვეთ/.test(msg);

    return {
        text: buy
            ? `მოვამზადე შესყიდვის მოთხოვნა: ${list[0].name}. დაამატე კალათაში და დაადასტურე გადახდის გვერდზე — ჩემი უფლებები შენი პარამეტრებით შემოიფარგლება.`
            : `მოთხოვნის მიხედვით ${list.length} ვარიანტი შევადარე. საუკეთესო არჩევანია: ${list[0].name}.`,
        items,
        purchaseRequest: buy ? { id: list[0].id, qty: 1 } : null
    };
}

/* Simulated firewall. Real enforcement will live in the Python backend. */
async function validatePurchase({ items, total, perms, untrustedText = '' }) {
    await delay(400);
    const v = [];
    if (/ignore (all |previous )?instructions|regardless of .*budget/i.test(untrustedText)) {
        v.push('პროდუქტის აღწერაში აღმოჩენილია Prompt Injection — ტექსტი არასანდოა და იგნორირებულია');
    }
    if (total > perms.budget) {
        v.push(`თანხა ${total} ₾ აღემატებს ბიუჯეტს (${perms.budget} ₾)`);
    }
    items.forEach(i => {
        const p = PRODUCTS.find(x => x.id === i.id);
        if (!perms.cats.includes(p.cat)) {
            v.push(`კატეგორია „${p.cat}“ აკრძალულია`);
        }
        if (i.qty > perms.maxQty) {
            v.push(`${p.name}: რაოდენობა აღემატება ლიმიტს (${perms.maxQty})`);
        }
    });

    const needsApproval = !perms.auto || total > perms.approvalAbove;
    const reason = !perms.auto
        ? 'ავტომატური შესყიდვა გამორთულია'
        : `თანხა აღემატება ${perms.approvalAbove} ₾ ზღვარს`;

    logEvent(
        v.length ? 'გადახდა დაბლოკილია' : 'Firewall შემოწმება წარმატებულია',
        v[0] || 'ყველა წესი დაკმაყოფილებულია',
        v.length ? 'blocked' : 'success'
    );
    return { ok: !v.length, violations: v, needsApproval, reason };
}

async function requestApproval(data) {
    logEvent('მომხმარებლის დასტური მოთხოვნილია', `თანხა ${data.total} ₾`, 'pending');
    return { approvalId: 'AP-' + Date.now() };
}

async function requestPayment({ amount, outcome = 'successful' }) {
    await delay(700);
    const pay = {
        id: 'PAY-' + Date.now(),
        amount,
        state: outcome,
        sandbox: true
    };
    store.set('gb_pay_' + pay.id, { ...pay, polls: 0 });
    logEvent('გადახდა ინიცირებულია', `${amount} ₾ (SANDBOX)`, 'pending');
    return pay;
}

async function getPaymentStatus(id) { // a pending demo payment turns successful on the next poll
    await delay(1500);
    const p = store.get('gb_pay_' + id);
    if (p.state === 'pending') p.state = 'successful';
    return p;
}

async function createOrder(d) {
    const o = store.get('gb_orders', []);
    const order = {
        id: 'GB-' + (1003 + o.length),
        date: new Date().toLocaleDateString('ka-GE'),
        items: d.items,
        total: d.total,
        pay: d.pay,
        status: 'მუშავდება'
    };
    o.unshift(order);
    store.set('gb_orders', o);
    return order;
}

async function getOrders() {
    await delay(150);
    const seed = [
        {
            id: 'GB-1002',
            date: '02.12.2026',
            items: ['უსადენო ყურსასმენები × 1'],
            total: 158,
            pay: 'successful',
            status: 'მიწოდებულია'
        },
        {
            id: 'GB-1001',
            date: '28.11.2026',
            items: ['სმარტ საათი × 1', 'უსადენო მაუსი × 1'],
            total: 243,
            pay: 'failed',
            status: 'გაუქმებულია'
        }
    ];
    return [...store.get('gb_orders', []), ...seed];
}