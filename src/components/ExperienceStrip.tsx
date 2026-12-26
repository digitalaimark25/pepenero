"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SIGNATURE_EXPERIENCES } from "@/config/restaurant";

export function ExperienceStrip() {
  return (
    <section
      id="experience"
      className="grain-overlay relative border-t border-warm bg-espresso py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Editorial Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            La Tavola Pepenero
          </p>
          <h2 className="mb-5 font-serif text-4xl font-medium leading-[1.15] tracking-[0.02em] text-parchment sm:text-5xl">
            Signature Experiences
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mb-5 h-px w-16 bg-gold/50"
          />
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            Warm Italian hospitality shaped by unhurried rituals—from aged
            Parmigiano finished tableside to blistered dough pulled straight
            from glowing oak embers.
          </p>
        </motion.div>

        {/* 3-Card Editorial Grid */}
        <div className="mx-auto mt-14 grid max-w-2xl gap-6 md:gap-8 lg:max-w-none lg:grid-cols-3">
          {SIGNATURE_EXPERIENCES.map((experience, idx) => (
            <motion.article
              key={experience.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.65,
                delay: idx * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-sm border border-warm bg-surface transition-colors duration-500 hover:border-warm-strong"
            >
              {/* Clean Photography Frame (no overlapping text badges) */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso sm:aspect-[5/4]">
                <Image
                  src={experience.image}
                  alt={experience.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Editorial Copy with Generous Padding */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold/90">
                    {experience.eyebrow}
                  </p>
                  <span className="shrink-0 font-serif text-base tracking-[0.14em] text-gold">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-medium leading-tight tracking-[0.015em] text-parchment sm:text-[1.72rem]">
                  {experience.title}
                </h3>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  {experience.description}
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-warm pt-4 text-[11px] uppercase leading-snug tracking-[0.2em] text-parchment/75">
                  <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-terracotta" />
                  <span>{experience.note}</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
