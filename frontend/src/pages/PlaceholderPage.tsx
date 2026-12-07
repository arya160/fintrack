import { Construction } from 'lucide-react'

export default function PlaceholderPage({
  title,
}: {
  title: string
}) {
  return (
    <div>

      <h1 className="mb-6 text-3xl font-bold">
        {title}
      </h1>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center">

        <Construction
          size={40}
          className="mx-auto mb-4 text-indigo-400"
        />

        <h2 className="mb-2 text-xl font-semibold">
          Coming soon
        </h2>

        <p className="text-sm text-slate-400">
          This section is currently under development.
        </p>

      </section>

    </div>
  )
}