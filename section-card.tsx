import { ReactNode } from "react";

type SectionCardProps = {
  title: string;
  eyebrow?: string;
  children: ReactNode;
};

export function SectionCard({
  title,
  eyebrow,
  children,
}: SectionCardProps) {
  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/6 p-6 backdrop-blur">
      {eyebrow ? (
        <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
      <div className="mt-5 text-slate-200">{children}</div>
    </section>
  );
}
