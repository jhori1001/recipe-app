import { Breadcrumbs } from "./Breadcrumbs";

export function StaticPage({ title, path, lead, children }: { title: string; path: string; lead?: string; children: React.ReactNode }) {
  return (
    <>
      <Breadcrumbs items={[{ href: path, label: title }]} />
      <article className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        {lead && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{lead}</p>}
        <div className="mt-5 space-y-4">{children}</div>
      </article>
    </>
  );
}

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-pink-700">{title}</h2>
      <div className="prose-article mt-2">{children}</div>
    </section>
  );
}
