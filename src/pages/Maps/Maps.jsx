import { MapPin } from '@phosphor-icons/react'
import PageHeader from '@/components/molecules/PageHeader/PageHeader'
export default function Maps() {
  return (
    <>
      <PageHeader title="Maps & Saved Places" description="Cafes, galleries, trails, and places to return to." actionLabel="Add Place" />
      <section className="memoir-card p-5">
        {['Corner Gallery','Juniper Cafe','Saturday Garden','North Coast Trail'].map(place => (
          <div className="memoir-schedule-row" key={place}><MapPin size={18} weight="duotone" /><span>{place}</span></div>
        ))}
      </section>
    </>
  )
}
