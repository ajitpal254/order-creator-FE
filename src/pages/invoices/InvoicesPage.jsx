import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Download, FileText, Plus, Trash2 } from 'lucide-react';
import { invoiceApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { usePageMeta } from '../../lib/pageMeta';
import './invoices-page.css';

// Standalone "Standard Invoice" generator (ported from the old InvoiceApp):
// seller, bill-to, hourly/unit line items, tax, notes and payment
// instructions. The API recalculates every total; the figures shown here
// are only a live preview.
const CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP', 'AUD', 'INR']; // API enum
const SYMBOLS = { USD: '$', CAD: '$', EUR: '€', GBP: '£', AUD: '$', INR: '₹' };
const isoDay = (offsetDays = 0) => new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
const emptyItem = () => ({ description: '', quantity: '', unit: 'Hrs', unitPrice: '' });

export const InvoicesPage = () => {
  usePageMeta({ title: 'Invoices — H.A. Overseas', description: 'Create and download standard invoices.' });
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [sender, setSender] = useState({
    companyName: user?.businessName || '',
    gstin: '',
    address: user?.address || '',
    email: user?.email || '',
    phone: user?.phoneNumber || '',
  });
  const [customer, setCustomer] = useState({ businessName: '', address: '', country: '', email: '', phoneNumber: '' });
  const [meta, setMeta] = useState({ invoiceNumber: '', invoiceDate: isoDay(), dueDate: isoDay(30), currency: 'USD', taxRate: '0' });
  const [items, setItems] = useState([emptyItem()]);
  const [notes, setNotes] = useState('Payment is due within 30 days of invoice date.');
  const [payment, setPayment] = useState('');
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);

  const setS = (k, v) => setSender((p) => ({ ...p, [k]: v }));
  const setC = (k, v) => setCustomer((p) => ({ ...p, [k]: v }));
  const setM = (k, v) => setMeta((p) => ({ ...p, [k]: v }));
  const setItem = (i, k, v) => setItems((p) => p.map((it, n) => (n === i ? { ...it, [k]: v } : it)));

  const sym = SYMBOLS[meta.currency] || '$';
  const money = (n) => `${sym}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const lineTotal = (it) => (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0);
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0);
  const taxRate = Number(meta.taxRate) || 0;
  const tax = subtotal * (taxRate / 100);

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', 'mine'],
    queryFn: async () => (await invoiceApi.list()).data || [],
  });

  const createMutation = useMutation({
    mutationFn: (payload) => invoiceApi.create(payload),
    onSuccess: (res) => {
      setCreated(res.invoice);
      setError(null);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (err) => setError(err.message || 'Could not create the invoice'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setCreated(null);
    const lines = items.filter((it) => it.description.trim() && Number(it.quantity) > 0);
    if (lines.length === 0) {
      setError('Add at least one line item with a description and quantity.');
      return;
    }
    createMutation.mutate({
      docType: 'standard_invoice',
      currency: meta.currency,
      taxRate,
      ...(meta.invoiceNumber.trim() ? { invoiceNumber: meta.invoiceNumber.trim() } : {}),
      invoiceDate: meta.invoiceDate,
      dueDate: meta.dueDate || undefined,
      senderDetails: sender,
      customerDetails: { ...customer, customerName: customer.businessName },
      items: lines.map((it) => ({
        productName: it.description.trim(),
        description: it.description.trim(),
        quantity: Number(it.quantity),
        unit: it.unit,
        unitPrice: Number(it.unitPrice) || 0,
      })),
      notes,
      ...(payment.trim() ? { termsAndConditions: payment.trim() } : {}),
    });
  };

  // Reuse a past invoice: copy parties, items, tax and text into the form.
  // Number stays blank (auto) and dates reset so it is a fresh invoice.
  const reuse = (inv) => {
    const s = inv.senderDetails || {};
    const c = inv.customerDetails || {};
    setSender({ companyName: s.companyName || '', gstin: s.gstin || '', address: s.address || '', email: s.email || '', phone: s.phone || s.phoneNumber || '' });
    setCustomer({ businessName: c.businessName || c.customerName || '', address: c.address || '', country: c.country || '', email: c.email || '', phoneNumber: c.phoneNumber || '' });
    setMeta({ invoiceNumber: '', invoiceDate: isoDay(), dueDate: isoDay(30), currency: CURRENCIES.includes(inv.currency) ? inv.currency : 'USD', taxRate: String(inv.taxRate ?? 0) });
    setItems(
      inv.items?.length
        ? inv.items.map((it) => ({ description: it.description || it.productName || '', quantity: String(it.quantity ?? ''), unit: it.unit === 'PCS' ? 'PCS' : 'Hrs', unitPrice: String(it.unitPrice ?? '') }))
        : [emptyItem()]
    );
    setNotes(inv.notes || '');
    setPayment(inv.termsAndConditions || '');
    setCreated(null);
    setError(null);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const download = (inv) =>
    invoiceApi.downloadPdf(inv._id, inv.invoiceNumber).catch((err) => setError(err.message));

  const field = (id, label, value, onChange, props = {}) => (
    <div className="form-group" style={{ margin: 0 }}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <input id={id} className="form-control" value={value} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  );

  return (
    <div className="iv-page">
      <div className="container">
        <h1 className="iv-title">Invoices</h1>
        <p className="iv-sub">Create a standard invoice and download it as a PDF.</p>

        {error && <div role="alert" className="iv-msg iv-msg-err">{error}</div>}
        {created && (
          <div role="status" className="iv-msg iv-msg-ok">
            Invoice {created.invoiceNumber} created.{' '}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => download(created)}>
              <Download size={14} /> <span>Download PDF</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="iv-grid">
            <div className="glass-card iv-card">
              <h2>From (your company)</h2>
              {field('iv-s-name', 'Company name', sender.companyName, (v) => setS('companyName', v), { required: true })}
              <div className="iv-row2" style={{ marginTop: '0.6rem' }}>
                {field('iv-s-tax', 'Tax ID / GSTIN', sender.gstin, (v) => setS('gstin', v))}
                {field('iv-s-phone', 'Phone', sender.phone, (v) => setS('phone', v))}
              </div>
              <div style={{ marginTop: '0.6rem' }}>{field('iv-s-email', 'Email', sender.email, (v) => setS('email', v))}</div>
              <div style={{ marginTop: '0.6rem' }}>{field('iv-s-addr', 'Address', sender.address, (v) => setS('address', v))}</div>
            </div>

            <div className="glass-card iv-card">
              <h2>Bill to</h2>
              {field('iv-c-name', 'Client / company name', customer.businessName, (v) => setC('businessName', v), { required: true })}
              <div style={{ marginTop: '0.6rem' }}>{field('iv-c-addr', 'Address', customer.address, (v) => setC('address', v))}</div>
              <div className="iv-row2" style={{ marginTop: '0.6rem' }}>
                {field('iv-c-country', 'Country', customer.country, (v) => setC('country', v))}
                {field('iv-c-phone', 'Phone', customer.phoneNumber, (v) => setC('phoneNumber', v))}
              </div>
              <div style={{ marginTop: '0.6rem' }}>{field('iv-c-email', 'Email', customer.email, (v) => setC('email', v))}</div>
            </div>

            <div className="glass-card iv-card">
              <h2>Invoice details</h2>
              <div className="iv-row2">
                {field('iv-number', 'Invoice # (blank = auto)', meta.invoiceNumber, (v) => setM('invoiceNumber', v))}
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="iv-currency">Currency</label>
                  <select id="iv-currency" className="form-control" value={meta.currency} onChange={(e) => setM('currency', e.target.value)}>
                    {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="iv-row2" style={{ marginTop: '0.6rem' }}>
                {field('iv-date', 'Issue date', meta.invoiceDate, (v) => setM('invoiceDate', v), { type: 'date' })}
                {field('iv-due', 'Due date', meta.dueDate, (v) => setM('dueDate', v), { type: 'date' })}
              </div>
              <div style={{ marginTop: '0.6rem' }}>
                {field('iv-tax', 'Tax rate (%)', meta.taxRate, (v) => setM('taxRate', v), { type: 'number', min: '0', max: '100', step: '0.01' })}
              </div>
            </div>
          </div>

          <div className="glass-card iv-card">
            <h2>Line items</h2>
            {items.map((it, i) => (
              <div className="iv-item" key={i}>
                <input className="form-control" placeholder="Description" aria-label={`Item ${i + 1} description`} value={it.description} onChange={(e) => setItem(i, 'description', e.target.value)} />
                <input className="form-control" type="number" min="0" step="any" placeholder="Qty" aria-label={`Item ${i + 1} quantity`} value={it.quantity} onChange={(e) => setItem(i, 'quantity', e.target.value)} />
                <select className="form-control" aria-label={`Item ${i + 1} unit`} value={it.unit} onChange={(e) => setItem(i, 'unit', e.target.value)}>
                  <option>Hrs</option>
                  <option>PCS</option>
                </select>
                <input className="form-control" type="number" min="0" step="any" placeholder="Price" aria-label={`Item ${i + 1} price`} value={it.unitPrice} onChange={(e) => setItem(i, 'unitPrice', e.target.value)} />
                <span className="iv-item-total">{money(lineTotal(it))}</span>
                {items.length > 1 && (
                  <button type="button" className="btn btn-danger btn-sm" aria-label={`Remove item ${i + 1}`} onClick={() => setItems((p) => p.filter((_, n) => n !== i))}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setItems((p) => [...p, emptyItem()])}>
              <Plus size={14} /> <span>Add item</span>
            </button>

            <div className="iv-totals">
              <div><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div><span>Tax ({taxRate}%)</span><span>{money(tax)}</span></div>
              <div className="iv-grand"><span>Total</span><span>{money(subtotal + tax)}</span></div>
            </div>
          </div>

          <div className="iv-grid" style={{ marginTop: '1rem' }}>
            <div className="glass-card iv-card">
              <label className="form-label" htmlFor="iv-notes">Notes</label>
              <textarea id="iv-notes" className="form-control" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="glass-card iv-card">
              <label className="form-label" htmlFor="iv-pay">Payment instructions</label>
              <textarea id="iv-pay" className="form-control" rows={3} value={payment} onChange={(e) => setPayment(e.target.value)} />
            </div>
          </div>

          <div className="iv-actions">
            <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
              <FileText size={16} /> <span>{createMutation.isPending ? 'Creating...' : 'Create invoice'}</span>
            </button>
          </div>
        </form>

        <div className="glass-card iv-card" style={{ marginTop: '2rem' }}>
          <h2>Your invoices</h2>
          {invoices.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No invoices yet.</p>
          ) : (
            <table className="iv-list">
              <thead>
                <tr><th>Number</th><th>Client</th><th>Date</th><th>Total</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td>{inv.invoiceNumber}</td>
                    <td>{inv.customerDetails?.businessName || inv.customerDetails?.customerName}</td>
                    <td>{inv.invoiceDate ? new Date(inv.invoiceDate).toISOString().slice(0, 10) : ''}</td>
                    <td>{(SYMBOLS[inv.currency] || '') + Number(inv.grandTotal || 0).toFixed(2)} {inv.currency}</td>
                    <td>{inv.status}</td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" aria-label={`Use ${inv.invoiceNumber} as template`} title="Use as template" onClick={() => reuse(inv)}>
                        <Copy size={14} />
                      </button>{' '}
                      <button type="button" className="btn btn-secondary btn-sm" aria-label={`Download ${inv.invoiceNumber}`} onClick={() => download(inv)}>
                        <Download size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoicesPage;
