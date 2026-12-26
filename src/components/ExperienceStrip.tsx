"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SIGNATURE_EXPERIENCES } from "@/config/restaurant";

export function ExperienceStrip() {
  return (
    <section
      id="experience"
      className="grain-overlay relative border-t border-warm bg-espresso py-24 sm:py-28 lg:py-32"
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
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            La Tavola Pepenero
          </p>
          <h2 className="mt-4 font-serif text-4xl font-medium tracking-[0.02em] text-parchment sm:text-5xl">
            Signature Experiences
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto my-6 h-px w-16 bg-gold/50"
          />
          <p className="text-sm leading-relaxed text-muted sm:text-[0.95rem]">
            Warm Italian hospitality shaped by unhurried rituals—from aged
            Parmigiano finished tableside to blistered dough pulled straight
            from glowing oak embers.
          </p>
        </motion.div>

        {/* 3-Card Editorial Grid */}
        <div className="mx-auto mt-16 grid max-w-2xl gap-8 lg:max-w-none lg:grid-cols-3 lg:gap-9">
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
              {/* Photography Frame */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso sm:aspect-[5/4]">
                <Image
                  src={experience.image}
                  alt={experience.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-surface via-surface/15 to-transparent"
                />
                <span className="absolute left-5 top-5 font-serif text-lg tracking-[0.12em] text-gold drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                  0{idx + 1}
                </span>
              </div>

              {/* Editorial Copy */}
              <div className="flex flex-1 flex-col px-6 pb-7 pt-5 sm:px-7">
                <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold/90">
                  {experience.eyebrow}
                </p>
                <h3 className="mt-2.5 font-serif text-2xl font-medium leading-snug tracking-[0.015em] text-parchment sm:text-[1.68rem]">
                  {experience.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                  {experience.description}
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-warm pt-4 text-[11px] uppercase tracking-[0.2em] text-parchment/70">
                  <span className="h-1 w-1 rotate-45 bg-terracotta" />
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
