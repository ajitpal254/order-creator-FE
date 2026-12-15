import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts, useCategoryTree } from '../../hooks/useProducts';
import { useOrder } from '../../context/OrderContext';
import { ListSkeleton } from '../../components/ListSkeleton';
import { RfqForm } from '../../components/catalog/RfqForm';
import { usePageMeta } from '../../lib/pageMeta';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../i18n/format.js';
import { 
  Search, 
  Layers, 
  ShoppingCart, 
  Box
} from 'lucide-react';

export const CatalogPage = () => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [rfqPrefill, setRfqPrefill] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);

  const { addItem } = useOrder();
  const navigate = useNavigate();

  // Read fetching via TanStack Query (FE-07); the api client is unchanged.
  const {
    data: products = [],
    isLoading: loading,
    isError,
    error,
    refetch,
  } = useProducts({
    category: selectedCategory !== 'All' ? selectedCategory : '',
    subCategory: selectedSubCategory,
    search: searchTerm,
  });
  const { data: categories = [] } = useCategoryTree();
  const subCategories = categories.find((c) => c.name === selectedCategory)?.subCategories ?? [];
  const pickCategory = (name) => {
    setSelectedCategory(name);
    setSelectedSubCategory('');
  };

  // Per-catalog meta/OG tags (v0.9 F3): once products load, the head
  // tags name the products actually on the page so shared catalog
  // links carry real product names/SKUs instead of a generic blurb.
  usePageMeta({
    title:
      products.length > 0
        ? `H.A. Overseas Tools Catalog — ${products
            .slice(0, 3)
            .map((p) => p.name)
            .join(', ')}`
        : 'H.A. Overseas Tools Catalog',
    description:
      products.length > 0
        ? `Export-grade hand tools from H.A. Overseas: ${products
            .map((p) => `${p.name} (${p.sku})`)
            .join('; ')}. MOQ and lead times shown per product.`
        : 'Explore export-grade hand tools, grease guns, wrenches, and workshop hardware from H.A. Overseas.',
    image: products[0]?.images?.[0] || undefined,
    type: 'website',
  });

  // Unpriced products: prefill the RFQ form below and scroll to it.
  const handleRequestQuote = (product) => {
    setRfqPrefill({ productName: product.name, sku: product.sku });
    requestAnimationFrame(() => document.getElementById('rfq')?.scrollIntoView?.({ behavior: 'smooth' }));
  };

  const handleConfigureInOrderCreator = (product) => {
    navigate('/order-creator', { state: { preSelectedProduct: product } });
  };

  return (
    <div style={{ padding: '2.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="badge badge-amber" style={{ marginBottom: '0.75rem' }}>
            <Layers size={14} />
            <span>{t('catalog.badge')}</span>
          </div>
          <h1 style={{ fontSize: '2.4rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>
            {t('catalog.title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            {t('catalog.subtitle')}
          </p>
        </div>

        {/* Filters & Search Bar */}
        <div
          className="glass-card"
          style={{
            marginBottom: '2rem',
            padding: '1.25rem',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 300px' }}>
            <Search
              size={18}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder={t('catalog.searchPlaceholder')}
              className="form-control"
              style={{ paddingLeft: '2.5rem' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => pickCategory('All')}
              className={`btn btn-sm ${selectedCategory === 'All' ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t('catalog.allCategories')}
            </button>
            {categories.map((c) => (
              <button
                key={c.name}
                onClick={() => pickCategory(c.name)}
                className={`btn btn-sm ${selectedCategory === c.name ? 'btn-primary' : 'btn-secondary'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {subCategories.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <button
              onClick={() => setSelectedSubCategory('')}
              className={`btn btn-sm ${selectedSubCategory === '' ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t('catalog.allSubCategories')}
            </button>
            {subCategories.map((s) => (
              <button
                key={s.name}
                onClick={() => setSelectedSubCategory(s.name)}
                className={`btn btn-sm ${selectedSubCategory === s.name ? 'btn-primary' : 'btn-secondary'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <ListSkeleton rows={6} variant="grid" />
        ) : isError ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <Box size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ color: '#FFFFFF', marginBottom: '0.5rem' }}>{t('catalog.loadFailed')}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              {error?.message || t('catalog.loadFailedDefault')}
            </p>
            <button type="button" onClick={() => refetch()} className="btn btn-primary">
              {t('common.tryAgain')}
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <Box size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ color: '#FFFFFF', marginBottom: '0.5rem' }}>{t('catalog.noProducts')}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {t('catalog.noProductsHint')}
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {products.map((product) => (
              <div
                key={product._id}
                className="glass-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 0,
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                {/* Product Image */}
                <div style={{ height: '220px', position: 'relative', overflow: 'hidden', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px' }}>
                  <img
                    src={product.images?.[0] || 'https://haoverseas.com/img-products/com-span.jpg'}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: 'var(--accent-amber-light)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                    }}
                  >
                    {product.sku}
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      right: '10px',
                      backgroundColor: 'rgba(16, 185, 129, 0.9)',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      color: '#090D16',
                    }}
                  >
                    {t('catalog.moq', { count: formatNumber(product.moq || 50) })}
                  </div>
                </div>

                {/* Product Details */}
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {product.category}
                  </div>
                  <h2 style={{ fontSize: '1.15rem', color: '#FFFFFF', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                    {product.name}
                  </h2>
                  <p
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                      marginBottom: '1rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {product.description}
                  </p>

                  {/* Attributes Badges */}
                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                      {product.allowedFinishes?.slice(0, 2).map((f, i) => (
                        <span key={i} className="badge badge-slate" style={{ fontSize: '0.65rem' }}>
                          {f}
                        </span>
                      ))}
                      {product.allowedFinishes?.length > 2 && (
                        <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>
                          {t('catalog.moreFinishes', { count: formatNumber(product.allowedFinishes.length - 2) })}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('catalog.baseFobPrice')}</span>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-amber)' }}>
                          {product.basePrice > 0 ? (
                            <>
                              ${product.basePrice.toFixed(2)} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('catalog.perPc')}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: '1rem' }}>{t('catalog.priceOnRequest')}</span>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('catalog.packing')}</span>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF' }}>
                          {t('catalog.pcsPerCarton', { count: formatNumber(product.pcsPerCarton || 20) })}
                        </div>
                      </div>
                    </div>

                    {/* Inventory hints (FEAT-09): lead time + availability,
                        shown only when the product actually carries them.
                        Explicit null checks so a stockQuantity of 0 still
                        renders as "Out of stock". */}
                    {(product.leadTimeDays != null ||
                      product.stockQuantity != null ||
                      product.availabilityNote) && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.2rem',
                          marginBottom: '1rem',
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {product.leadTimeDays != null && (
                          <span>{t('catalog.leadTime', { days: formatNumber(product.leadTimeDays) })}</span>
                        )}
                        {product.stockQuantity != null &&
                          (product.stockQuantity > 0 ? (
                            <span>{t('catalog.inStock', { count: formatNumber(product.stockQuantity) })}</span>
                          ) : (
                            <span style={{ color: 'var(--accent-amber)' }}>{t('catalog.outOfStock')}</span>
                          ))}
                        {product.availabilityNote && (
                          <span>{product.availabilityNote}</span>
                        )}
                      </div>
                    )}

                    <button
                      onClick={() => (product.basePrice > 0 ? handleConfigureInOrderCreator(product) : handleRequestQuote(product))}
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                    >
                      <ShoppingCart size={16} />
                      <span>{product.basePrice > 0 ? t('catalog.configureAndOrder') : t('catalog.requestQuote')}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Public RFQ form (v0.9 F3): no account required. */}
        <div id="rfq">
          <RfqForm key={rfqPrefill?.sku ?? 'blank'} initialItem={rfqPrefill} />
        </div>
      </div>
    </div>
  );
};
