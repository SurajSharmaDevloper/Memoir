import PageHeader from '@/components/molecules/PageHeader/PageHeader'
export default function Files() {
  return (
    <>
      <PageHeader title="Files" description="Documents and uploads for your workspace." actionLabel="Upload" />
      <section className="memoir-card p-5">No files uploaded yet.</section>
    </>
  )
}
