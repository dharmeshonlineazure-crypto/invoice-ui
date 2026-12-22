const API_BASE_URL = window.INVOICE_API_BASE_URL || 'http://localhost:5094';

document.addEventListener('DOMContentLoaded', function () {
    loadInvoiceList();
});

async function loadInvoiceList() {
    const container = document.getElementById('invoice-container');

    try {
        const response = await fetch(`${API_BASE_URL}/api/invoices`);
        if (!response.ok) {
            throw await createApiError(response, 'Unable to load invoices.');
        }

        const invoices = await response.json();
        if (!Array.isArray(invoices) || invoices.length === 0) {
            container.innerHTML = '<p class="error">No invoices found.</p>';
            return;
        }

        renderInvoicePicker(invoices);
        await loadInvoiceDetails(invoices[0].invoiceId);
    } catch (err) {
        console.error('Failed to load invoices:', err);
        container.innerHTML = `<p class="error">${escapeHtml(err.message || 'Failed to load invoices. Make sure the API is running.')}</p>`;
    }
}

function renderInvoicePicker(invoices) {
    const options = invoices.map(invoice => {
        const label = `#${invoice.invoiceId} - ${invoice.customerName} (${invoice.itemCount} items, $${Number(invoice.total).toFixed(2)})`;
        return `<option value="${invoice.invoiceId}">${escapeHtml(label)}</option>`;
    }).join('');

    document.getElementById('invoice-container').innerHTML = `
        <label class="picker-label" for="invoice-select">Select invoice</label>
        <select id="invoice-select">${options}</select>
        <div id="invoice-details"><p>Loading invoice...</p></div>
    `;

    document.getElementById('invoice-select').addEventListener('change', function (event) {
        loadInvoiceDetails(event.target.value);
    });
}

async function loadInvoiceDetails(invoiceId) {
    const details = document.getElementById('invoice-details');
    if (!details) {
        return;
    }

    details.innerHTML = '<p>Loading invoice...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/api/invoice/${invoiceId}`);
        if (response.status === 404) {
            throw new Error('Invoice not found.');
        }
        if (!response.ok) {
            throw await createApiError(response, 'Unable to load invoice details.');
        }

        const data = await response.json();
        details.innerHTML = renderInvoice(data);
    } catch (err) {
        console.error('Failed to load invoice:', err);
        details.innerHTML = `<p class="error">${escapeHtml(err.message || 'Failed to load invoice.')}</p>`;
    }
}

function renderInvoice(data) {
    const items = Array.isArray(data.items) ? data.items : [];
    const rows = items.length === 0
        ? '<tr><td colspan="2">No line items on this invoice.</td></tr>'
        : items.map(item => {
            const price = Number(item.price).toFixed(2);
            return `<tr><td>${escapeHtml(item.name)}</td><td class="price">$${price}</td></tr>`;
        }).join('');

    const total = Number(data.total ?? items.reduce((sum, item) => sum + Number(item.price), 0)).toFixed(2);

    return `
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
}

async function createApiError(response, fallbackMessage) {
    try {
        const problem = await response.json();
        return new Error(problem.detail || problem.title || fallbackMessage);
    } catch {
        return new Error(`${fallbackMessage} Status ${response.status}.`);
    }
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
