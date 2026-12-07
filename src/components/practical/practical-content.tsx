import { getPracticalInfo } from "@/content/practical-info";
import { getPublishedLodging } from "@/lib/places";
import { LodgingCard } from "./lodging-card";

type PracticalContentProps = {
  params: Promise<{ locale: string }>;
};

export async function PracticalContent({ params }: PracticalContentProps) {
  const { locale } = await params;
  const content = getPracticalInfo(locale);
  const lodging = await getPublishedLodging();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <p className="max-w-3xl text-pretty text-base leading-relaxed text-ink/70">
        {content.intro}
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {content.sections.map((section) => (
          <article
            key={section.id}
            className="rounded-3xl border border-mangrove/10 bg-white/60 p-5 shadow-sm sm:p-6"
          >
            <h2 className="font-heading text-xl font-bold text-ink">
              {section.title}
            </h2>

            {section.paragraphs.map((paragraph, index) => (
              <p
                key={`${section.id}-p-${index}`}
                className="mt-2 text-sm leading-relaxed text-ink/70"
              >
                {paragraph}
              </p>
            ))}

            {section.items.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink/70">
                {section.items.map((item, index) => (
                  <li key={`${section.id}-i-${index}`}>{item}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold text-ink">
          {content.lodging.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/70">
          {content.lodging.description}
        </p>

        {lodging.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lodging.map((place) => (
              <LodgingCard key={place.id} place={place} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border border-dashed border-mangrove/20 bg-white/60 px-4 py-6 text-center text-sm text-ink/70">
            {content.lodging.empty}
          </p>
        )}
      </section>
    </div>
  );
}
