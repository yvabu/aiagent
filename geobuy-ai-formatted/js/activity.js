(async function () {
    const lab = {
        success: 'წარმატებული',
        pending: 'მოლოდინში',
        blocked: 'დაბლოკილი',
        failed: 'წარუმატებელი'
    };
    const l = await getAuditLogs();

    $('#log').innerHTML = l.map(e => `
        <tr>
            <td>${esc(e.time)}</td>
            <td><b>${esc(e.name)}</b></td>
            <td>${esc(e.desc)}</td>
            <td><span class="st ${e.status}">${lab[e.status]}</span></td>
            <td>${esc(e.orderId)}</td>
        </tr>
    `).join('');
})();