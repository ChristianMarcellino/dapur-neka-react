import type { Order } from '../types';
import { formatRupiah, formatDate } from './format';

export function generateOrderPDF(order: Order): void {
  // Create a printable HTML invoice
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print the invoice');
    return;
  }

  const itemsHtml = order.items.map(item => `
    <tr>
      <td>${item.item_name || 'Unknown'}</td>
      <td style="text-align: center">${item.quantity}</td>
      <td style="text-align: right">${formatRupiah(item.unit_price || '0')}</td>
      <td style="text-align: right">${formatRupiah(item.subtotal)}</td>
    </tr>
  `).join('');

  const remaining = parseFloat(order.remaining_amount);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice #${order.id} - Dapur Neka</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        }
        .header {
          border-bottom: 2px solid #dc2626;
          padding-bottom: 20px;
          margin-bottom: 20px;
        }
        .header h1 {
          color: #dc2626;
          margin: 0;
          font-size: 28px;
        }
        .header p {
          color: #666;
          margin: 5px 0 0 0;
        }
        .section {
          margin-bottom: 20px;
        }
        .section h2 {
          font-size: 16px;
          margin-bottom: 10px;
          color: #333;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        .info-item {
          padding: 8px;
          background: #f9f9f9;
          border-radius: 4px;
        }
        .info-label {
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
        }
        .info-value {
          font-weight: 500;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        th, td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        th {
          background: #f9f9f9;
          font-weight: 600;
          font-size: 12px;
          color: #666;
        }
        .totals {
          margin-top: 20px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }
        .total-row.final {
          font-weight: bold;
          font-size: 16px;
          border-bottom: 2px solid #dc2626;
        }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        .status {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
        }
        .status.paid {
          background: #d1fae5;
          color: #065f46;
        }
        .status.partially_paid {
          background: #fef3c7;
          color: #92400e;
        }
        .status.pending {
          background: #fee2e2;
          color: #991b1b;
        }
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Dapur Neka</h1>
        <p>Invoice Pesanan #${order.id}</p>
      </div>

      <div class="section">
        <h2>Informasi Pesanan</h2>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Order ID</div>
            <div class="info-value">#${order.id}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Tanggal</div>
            <div class="info-value">${formatDate(order.created_at)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Status</div>
            <div class="info-value">
              <span class="status ${order.status}">${order.status.replace('_', ' ')}</span>
            </div>
          </div>
          <div class="info-item">
            <div class="info-label">Tipe Pembayaran</div>
            <div class="info-value">${order.payment_type === 'partial' ? 'DP (Down Payment)' : 'Pembayaran Penuh'}</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2>Informasi Pelanggan</h2>
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Nama</div>
            <div class="info-value">${order.customer_name}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Email</div>
            <div class="info-value">${order.customer_email}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Telepon</div>
            <div class="info-value">${order.customer_phone}</div>
          </div>
          ${order.due_date ? `
          <div class="info-item">
            <div class="info-label">Jatuh Tempo</div>
            <div class="info-value" style="color: #dc2626">${formatDate(order.due_date)}</div>
          </div>
          ` : ''}
        </div>
      </div>

      <div class="section">
        <h2>Detail Pesanan</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center">Qty</th>
              <th style="text-align: right">Harga</th>
              <th style="text-align: right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>
      </div>

      <div class="section totals">
        <div class="total-row">
          <span>Total Pesanan</span>
          <span>${formatRupiah(order.total)}</span>
        </div>
        <div class="total-row">
          <span>Sudah Dibayar</span>
          <span style="color: #059669">${formatRupiah(order.paid_amount)}</span>
        </div>
        ${remaining > 0 ? `
        <div class="total-row final">
          <span>Sisa Pembayaran</span>
          <span style="color: #dc2626">${formatRupiah(order.remaining_amount)}</span>
        </div>
        ` : `
        <div class="total-row final">
          <span>Total Lunas</span>
          <span>${formatRupiah(order.total)}</span>
        </div>
        `}
      </div>

      <div class="footer">
        <p>Terima kasih telah memesan di Dapur Neka!</p>
        <p>Masakan rumahan dengan cita rasa Nusantara.</p>
      </div>

      <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button onclick="window.print()" style="padding: 12px 24px; background: #dc2626; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
          Cetak Invoice
        </button>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}