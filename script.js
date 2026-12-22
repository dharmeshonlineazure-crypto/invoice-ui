const API_BASE_URL = 'http://localhost:5094';

document.addEventListener('DOMContentLoaded', function () {
    fetch(`${API_BASE_URL}/api/invoice`)
        .then(resp => {
            if (!resp.ok) {
                throw new Error(`Request failed with status ${resp.status}`);
            }
            return resp.json();
        })
        .then(data => {
            const items = Array.isArray(data.items) ? data.items : [];
            const rows = items.map(item => {
                const price = Number(item.price).toFixed(2);
                return `<tr><td>${escapeHtml(item.name)}</td><td class="price">$${price}</td></tr>`;
            }).join('');

            const total = Number(data.total ?? items.reduce((sum, item) => sum + Number(item.price), 0)).toFixed(2);

            const html = `
                <div class="invoice-meta">
                    <div><strong>Invoice #:</strong> ${escapeHtml(String(data.invoiceId ?? ''))}</div>
                    <div><strong>Customer:</strong> ${escapeHtml(data.customerName ?? '')}</div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="price">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
                <div class="total">Total: $${total}</div>
            `;

            document.getElementById('invoice-container').innerHTML = html;
        })
        .catch(err => {
            console.error('Failed to load invoice:', err);
            document.getElementById('invoice-container').innerHTML =
                '<p class="error">Failed to load invoice. Make sure the API is running.</p>';
        });
});

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
