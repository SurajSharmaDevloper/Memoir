import PageHeader from '@/components/molecules/PageHeader/PageHeader'
export default function Events() {
  return (
    <>
      <PageHeader title="Events" description="Milestones, meetups, and moments worth remembering." actionLabel="Add Event" />
      <section className="memoir-grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
        {['Winter Book Club','Friends Dinner','Studio Opening','Gallery Walk'].map((title,index) => (
          <article className="memoir-card p-5" key={title}><small>{['DEC 21','DEC 24','JAN 02','JAN 08'][index]} · 6:30 PM</small><h2 className="mt-2">{title}</h2></article>
        ))}
      </section>
    </>
  )
}
