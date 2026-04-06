import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const quickTags = ['Products', 'Orders', 'Statuses', 'Operators']

const sectionOptions = [
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
  { id: 'status', label: 'Statuses' },
  { id: 'profile', label: 'Profile' },
]

const productItems = [
  {
    title: 'Smoky Beef Burger',
    price: '$12.90',
    stock: 'In stock',
    category: 'Main meal',
  },
  {
    title: 'Spicy Chicken Wrap',
    price: '$9.40',
    stock: 'Low stock',
    category: 'Wrap',
  },
  {
    title: 'Teriyaki Rice Bowl',
    price: '$11.20',
    stock: 'In stock',
    category: 'Rice bowl',
  },
]

const orders = [
  {
    code: '#4821',
    customer: 'Naraa B.',
    total: '$22.20',
    status: 'Preparing',
  },
  {
    code: '#4822',
    customer: 'Temuulen D.',
    total: '$14.90',
    status: 'Pending',
  },
  {
    code: '#4823',
    customer: 'Saruul K.',
    total: '$31.40',
    status: 'Ready',
  },
]

const statusFlow = [
  {
    title: 'Pending',
    description: 'New order created and waiting for operator confirmation.',
  },
  {
    title: 'Preparing',
    description: 'Kitchen is working on the items and packing is in progress.',
  },
  {
    title: 'Ready',
    description: 'Order is complete and can be handed to delivery.',
  },
  {
    title: 'Delivered',
    description: 'Customer has received the order successfully.',
  },
]

function HomePage({ session, onLogout }) {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('products')
  const { user } = session
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ')
  const greetingName = fullName || user.phone || 'Operator'

  return (
    <main className="page-shell home-shell">
      <section className="shop-nav">
        <div>
          <p className="eyebrow">Ganzam operator panel</p>
          <strong className="shop-brand">Welcome, {greetingName}</strong>
        </div>
        <div className="shop-nav-actions">
          <button type="button" className="secondary-pill-button" onClick={() => navigate('/upload')}>
            Open media studio
          </button>
          <span className="shop-chip">Operator {user.phone}</span>
          <button type="button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </section>

      <section className="home-banner storefront-banner button-home-banner">
        <div className="home-banner-copy">
          <p className="eyebrow">Workspace</p>
          <h1>Manage products, orders, and statuses.</h1>
          <div className="section-option-grid top-section-option-grid">
            {sectionOptions.map((section) => (
              <button
                key={section.id}
                type="button"
                className={
                  activeSection === section.id
                    ? 'section-option-button is-active'
                    : 'section-option-button'
                }
                onClick={() => setActiveSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>
          <div className="shop-category-row">
            {quickTags.map((tag) => (
              <span key={tag} className="shop-chip">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <article className="promo-card section-switch-card">
          <p className="card-kicker">Summary</p>
          <h2>Operator tools</h2>
          <div className="promo-stats">
            <div>
              <span className="meta-label">Products</span>
              <strong>{productItems.length}</strong>
            </div>
            <div>
              <span className="meta-label">Orders</span>
              <strong>{orders.length}</strong>
            </div>
          </div>
        </article>
      </section>

      {activeSection === 'products' ? (
        <section className="home-grid single-section-grid">
          <article className="home-panel menu-showcase-panel">
            <p className="card-kicker">Product list</p>
            <h2>Manage active products</h2>
            <div className="product-list">
              {productItems.map((product) => (
                <div key={product.title} className="product-card operator-card">
                  <div className="product-card-top">
                    <strong>{product.title}</strong>
                    <span>{product.price}</span>
                  </div>
                  <p>{product.category}</p>
                  <small>{product.stock}</small>
                </div>
              ))}
            </div>
          </article>

          <article className="home-panel">
            <p className="card-kicker">Actions</p>
            <h2>Product controls</h2>
            <div className="operator-action-list">
              <button type="button">Add new product</button>
              <button type="button">Edit selected product</button>
              <button type="button">Archive unavailable item</button>
              <button type="button" className="secondary-action-button" onClick={() => navigate('/upload')}>
                Upload product image
              </button>
            </div>
          </article>
        </section>
      ) : null}

      {activeSection === 'orders' ? (
        <section className="home-grid single-section-grid">
          <article className="home-panel full-span-panel">
            <p className="card-kicker">Orders</p>
            <h2>Incoming and active orders</h2>
            <div className="operator-order-list">
              {orders.map((order) => (
                <div key={order.code} className="order-status-item operator-order-card">
                  <div className="product-card-top">
                    <strong>{order.code}</strong>
                    <span>{order.total}</span>
                  </div>
                  <p>{order.customer}</p>
                  <small>{order.status}</small>
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : null}

      {activeSection === 'status' ? (
        <section className="home-grid single-section-grid">
          <article className="home-panel full-span-panel">
            <p className="card-kicker">Status flow</p>
            <h2>Update order progress</h2>
            <div className="order-status-list">
              {statusFlow.map((step, index) => (
                <div
                  key={step.title}
                  className={
                    index === 0
                      ? 'order-status-item'
                      : index === 1
                        ? 'order-status-item is-active'
                        : index === 2
                          ? 'order-status-item is-complete'
                          : 'order-status-item'
                  }
                >
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : null}

      {activeSection === 'profile' ? (
        <section className="home-grid single-section-grid">
          <article className="welcome-card profile-section-card">
            <p className="card-kicker">Operator profile</p>
            <h2>{greetingName}</h2>
            <div className="home-meta">
              <div>
                <span className="meta-label">Phone</span>
                <strong>{user.phone}</strong>
              </div>
              <div>
                <span className="meta-label">Role</span>
                <strong>{user.role || 'Operator'}</strong>
              </div>
              <div>
                <span className="meta-label">Status</span>
                <strong>{user.is_active ? 'Active' : 'Inactive'}</strong>
              </div>
            </div>
            <div className="profile-note">
              Use this account to manage orders, products, and workflow updates.
            </div>
          </article>

          <article className="home-panel">
            <p className="card-kicker">Shift notes</p>
            <h2>Today&apos;s focus</h2>
            <div className="steps-list">
              {[
                'Confirm new incoming orders',
                'Update product stock when items run low',
                'Move completed orders to ready or delivered',
              ].map((item, index) => (
                <div key={item} className="step-item">
                  <span>{index + 1}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : null}
    </main>
  )
}

export default HomePage
