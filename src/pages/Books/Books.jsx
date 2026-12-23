import PageHeader from '@/components/molecules/PageHeader/PageHeader'
export default function Books() {
  return (
    <>
      <PageHeader title="Books & Journals" description="Your reading shelf and writing practice." actionLabel="Add Book" />
      <section className="memoir-grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
        {['The Poetics of Space','The Creative Act','Braiding Sweetgrass','A Year in Practice','Ways of Seeing','Designing Calm'].map(title => (
          <article className="memoir-card p-5" key={title}><div className="mb-4 aspect-[3/4] rounded-lg bg-primary-container" /><h3>{title}</h3></article>
        ))}
      </section>
    </>
  )
}
