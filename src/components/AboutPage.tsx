/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { withBasePath } from "@/lib/publicPath";
import { AboutContactForm } from "@/components/AboutContactForm";
import { CvLink } from "@/components/CvLink";
import { SiteNav } from "@/components/nav/SiteNav";

const categoryCards = [
  {
    title: "Professional",
    href: "/professional",
    imageSrc: "/about-assets/design-thumbnail.webp",
  },
  {
    title: "Personal",
    href: "/personal",
    imageSrc: "/about-assets/traditional-art-thumbnail.webp",
  },
];

export function AboutPage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-28 pt-5">
      <SiteNav activePage="about" />

      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 pt-4 lg:gap-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div className="mx-auto w-full max-w-[34rem] lg:mx-0">
            <img
              src={withBasePath("/about-assets/bpe-about.webp")}
              alt="Big Pink Energy portrait"
              className="h-full min-h-[18rem] w-full object-cover"
            />
          </div>

          <div className="flex flex-col items-center justify-center gap-5 text-center lg:items-start lg:text-left">
            <h1 className="whitespace-nowrap text-4xl font-semibold uppercase leading-[0.92] text-brand sm:text-5xl xl:text-6xl">
              Big pink energy
            </h1>
            <p className="max-w-2xl text-base leading-7 sm:text-lg">
              Hi! I&apos;m Brooke, known online as big pink energy. I&apos;m a
              DIY creative - it all started when I taught myself how to make my
              own clothes and use photoshop as a teenager, and I&apos;ve been
              learning and absorbing inspiration ever since.
            </p>
            <p className="max-w-2xl text-base leading-7 sm:text-lg">
              Whether it&apos;s physical pieces, animated designs or traditional
              artwork, I just love to create. This portfolio spans the majority
              of my work, both personal and professional. I&apos;m always open
              to collaborate and work on something fun, so if you&apos;d like to
              make your next project a little more pink, feel free to get in
              touch.
            </p>
            <CvLink location="about" />
          </div>
        </div>

        <section className="rounded-[2rem] border-2 border-brand p-5 lg:p-7">
          <h2 className="text-3xl font-semibold uppercase text-brand">
            Let&apos;s chat
          </h2>
          <div className="mt-6">
            <AboutContactForm />
          </div>
        </section>

        <section>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {categoryCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group overflow-hidden rounded-[1.55rem] border-2 border-brand transition duration-200 hover:-translate-y-1"
              >
                <div className="aspect-[5/4] overflow-hidden">
                  <img
                    src={withBasePath(card.imageSrc)}
                    alt={card.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-4 py-4">
                  <span className="text-lg font-semibold uppercase leading-tight text-brand">
                    {card.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
