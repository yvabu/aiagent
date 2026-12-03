(async function () {
    const lab = {
        successful: 'წარმატებული',
        pending: 'მოლოდინში',
        declined: 'უარყოფილი',
        failed: 'წარუმატებელი'
    };
    const o = await getOrders();

    $('#orders').innerHTML = o.map(x => `
        <tr>
            <td><b>${x.id}</b></td>
            <td>${x.date}</td>
            <td>${x.items.map(esc).join('<br>')}</td>
            <td>${money(x.total)}</td>
            <td>
                <span class="st ${x.pay === 'successful' ? 'success' : 'failed'}">${lab[x.pay] || x.pay}</span>
                <span class="demo">DEMO</span>
            </td>
            <td>${esc(x.status)}</td>
            <td><a class="btn ghost sm" href="activity.html">დეტალები</a></td>
        </tr>
    `).join('');
})();