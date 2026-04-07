import { useNavigate } from 'react-router-dom'

const sectionButtons = [
  { label: 'Products', description: 'Add and edit items', tone: 'pink' },
  { label: 'Orders', description: 'Set and manage orders', tone: 'orange' },
  { label: 'Statuses', description: 'Change order progress', tone: 'mint' },
  { label: 'Media', description: 'Upload product images', tone: 'blue', path: '/upload' },
]

function HomePage({ session, onLogout }) {
  const navigate = useNavigate()
  const { user } = session
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ')
  const greetingName = fullName || user.phone || 'Operator'

  const handleSectionClick = (section) => {
    if (section.path) {
      navigate(section.path)
    }
  }

  return (
    <main className="page-shell candy-home-shell">
      <section className="candy-topbar">
        <span>{greetingName}</span>
        <button type="button" onClick={onLogout}>
          Log out
        </button>
      </section>

      <section className="candy-section-grid" aria-label="Operator sections">
        {sectionButtons.map((section) => (
          <button
            key={section.label}
            type="button"
            className={`candy-section-button candy-${section.tone}`}
            onClick={() => handleSectionClick(section)}
          >
            <span>{section.label}</span>
            <small>{section.description}</small>
          </button>
        ))}
      </section>
    </main>
  )
}

export default HomePage
