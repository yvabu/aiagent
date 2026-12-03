/* Checkout: permissions -> firewall validation -> human approval -> sandbox payment. */
(async function () {
    const all = await getProducts();
    const cats = [...new Set(all.map(p => p.cat))];
    const perms = getPermissions();
    const lines = () => Cart.get().map(i => ({ ...i, p: all.find(p => p.id === i.id) }));
    const delivery = sub => (sub >= 200 || !sub ? 0 : 8);

    // permissions form
    $('#cats').innerHTML = cats
        .map(c => `<label class="sw"><input type="checkbox" value="${c}" ${perms.cats.includes(c) ? 'checked' : ''}> ${c}</label>`)
        .join('');
    $('#budget').value = perms.budget;
    $('#maxQty').value = perms.maxQty;
    $('#auto').checked = perms.auto;
    $('#above').value = perms.approvalAbove;

    function readPerms() {
        return {
            budget: +$('#budget').value,
            maxQty: +$('#maxQty').value,
            auto: $('#auto').checked,
            approvalAbove: +$('#above').value,
            cats: [...document.querySelectorAll('#cats input:checked')].map(i => i.value)
        };
    }

    function summary() {
        const l = lines();
        const sub = l.reduce((a, x) => a + x.p.price * x.qty, 0);
        const p = readPerms();

        $('#sum').innerHTML =
            (l.map(x => `<p>${x.p.name} × ${x.qty} <b style="float:right">${money(x.p.price * x.qty)}</b></p>`).join('') || '<p>კალათა ცარიელია</p>') +
            `<hr>
            <p>ქვეჯამი <b style="float:right">${money(sub)}</b></p>
            <p>მიწოდება <b style="float:right">${money(delivery(sub))}</b></p>
            <p class="stat">სულ: ${money(sub + delivery(sub))}</p>`;

        $('#active').innerHTML = `<b>აქტიური უფლებები:</b> ბიუჯეტი ${money(p.budget)} · მაქს. რაოდენობა ${p.maxQty} · ავტომატური შესყიდვა ${p.auto ? 'ჩართულია' : 'გამორთულია'} · დასტური ${money(p.approvalAbove)}-ზე მეტზე · კატეგორიები: ${p.cats.join(', ') || 'არცერთი'}`;

        savePermissions(p);
        return sub + delivery(sub);
    }

    $('#perms').addEventListener('input', summary);
    summary();

    const result = (state, msg) => {
        const m = modal(`
            <span class="demo">DEMO / SANDBOX</span>
            <h2 style="margin-top:10px">${msg}</h2>
            <p class="muted">რეალური ბარათის მონაცემები არ გროვდება.</p>
            <button class="btn" id="ok">კარგი</button>
        `);
        $('#ok').onclick = () => {
            m.remove();
            if (state === 'successful') location.href = 'orders.html';
        };
    };

    function approval(total, reason, perms) { // human-in-the-loop modal -> Promise<boolean>
        return new Promise(res => {
            const m = modal(`
                <h2>საჭიროა თქვენი დასტური</h2>
                ${lines().map(x => `<p>${x.p.name} × ${x.qty}</p>`).join('')}
                <p>
                    თანხა: <b>${money(total)}</b><br>
                    თქვენი ბიუჯეტი: <b>${money(perms.budget)}</b><br>
                    მიზეზი: ${reason}
                </p>
                <div class="row">
                    <button class="btn" id="yes">დადასტურება</button>
                    <button class="btn bad" id="no">უარყოფა</button>
                </div>
            `);
            $('#yes').onclick = () => {
                m.remove();
                res(true);
            };
            $('#no').onclick = () => {
                m.remove();
                res(false);
            };
        });
    }

    $('#form').addEventListener('submit', async e => {
        e.preventDefault();
        const l = lines();
        if (!l.length) return toast('კალათა ცარიელია');

        const total = summary();
        const p = readPerms();
        const b = $('#go');
        b.disabled = true;

        try {
            const v = await validatePurchase({
                items: l.map(x => ({ id: x.id, qty: x.qty })),
                total,
                perms: p
            });
            if (!v.ok) {
                return result('blocked', 'AI აგენტის გადახდა დაბლოკილია: ' + v.violations.join('; '));
            }
            if (v.needsApproval) {
                await requestApproval({ total });
                if (!(await approval(total, v.reason, p))) {
                    logEvent('მომხმარებელმა უარყო შესყიდვა', `თანხა ${total} ₾`, 'blocked');
                    return result('rejected', 'შესყიდვა უარყოფილია');
                }
            }

            let pay = await requestPayment({ amount: total, outcome: $('#outcome').value });
            if (pay.state === 'pending') {
                toast('გადახდა მოლოდინშია…');
                pay = await getPaymentStatus(pay.id);
            }
            if (pay.state === 'successful') {
                const o = await createOrder({
                    items: l.map(x => `${x.p.name} × ${x.qty}`),
                    total,
                    pay: 'successful'
                });
                logEvent('გადახდა წარმატებით დასრულდა', 'სანდბოქსი', 'success', o.id);
                Cart.clear();
                return result('successful', 'გადახდა წარმატებულია (დემო)');
            }

            logEvent(pay.state === 'declined' ? 'გადახდა უარყოფილია' : 'გადახდა ვერ შესრულდა', 'სანდბოქსი', 'failed');
            result(pay.state, pay.state === 'declined' ? 'გადახდა უარყოფილია' : 'გადახდა ვერ შესრულდა. სცადე ხელახლა.');
        } catch {
            result('failed', 'მოულოდნელი შეცდომა');
        } finally {
            b.disabled = false;
        }
    });
})();