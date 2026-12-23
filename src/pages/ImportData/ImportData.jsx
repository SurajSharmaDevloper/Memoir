import { useNavigate } from 'react-router-dom'
import Logo from '@/components/atoms/Logo/Logo'
import Button from '@/components/atoms/Button/Button'
export default function ImportData() {
  const navigate = useNavigate()
  return (
    <main className="memoir-auth">
      <section className="memoir-auth__visual"><div><Logo /><h1>Bring your guest data along.</h1><p>Your locally saved notes and plans are ready to move into your account.</p></div></section>
      <section className="memoir-auth__form">
        <h1>Import guest data</h1><p>Review and move the information stored on this device.</p>
        <section className="memoir-card p-5 mt-6"><strong>18 items found</strong><p>12 notes, 4 reminders, and 2 events</p></section>
        <div className="mt-6 flex gap-3"><Button fullWidth onClick={() => navigate('/')}>Import and continue</Button><Button variant="secondary" onClick={() => navigate('/')}>Skip</Button></div>
      </section>
    </main>
  )
}
