import { useState } from 'react';
import { DOSEN, MAHASISWA, type Member } from '../data/team';
import { Reveal, RevealItem } from './Reveal';

/** Perkiraan lebar kartu foto pada tiap breakpoint, dipakai browser untuk memilih varian gambar. */
const SIZES = '(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 92vw';

function MemberPhoto({ member }: { member: Member }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-2">
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-surface-2 motion-reduce:animate-none" aria-hidden="true" />
      )}
      <picture>
        <source
          type="image/webp"
          srcSet={`${member.photo}-320.webp 320w, ${member.photo}-640.webp 640w`}
          sizes={SIZES}
        />
        <img
          ref={(element) => {
            if (element?.complete && element.naturalWidth > 0) setLoaded(true);
          }}
          src={`${member.photo}-640.jpg`}
          srcSet={`${member.photo}-320.jpg 320w, ${member.photo}-640.jpg 640w`}
          sizes={SIZES}
          width={640}
          height={800}
          loading="lazy"
          decoding="async"
          alt={`Foto ${member.name}`}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-[opacity,scale] duration-500 group-hover:scale-[1.04] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </picture>
    </div>
  );
}

function MemberCard({ member, delay }: { member: Member; delay: number }) {
  return (
    <RevealItem
      delay={delay}
      className="card group flex flex-col overflow-hidden transition-[translate,border-color] duration-200 hover:-translate-y-1 hover:border-line-strong"
    >
      <MemberPhoto member={member} />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-semibold tracking-wide text-brand-ink uppercase">{member.role}</p>
        <h4 className="mt-1 min-h-[2.75rem] font-display text-lg leading-snug font-medium text-balance text-ink">
          {member.name}
        </h4>

        <dl className="mt-3 space-y-2.5 border-t border-line pt-3 text-sm">
          <div className="grid grid-cols-[5.75rem_1fr] items-start gap-x-3">
            <dt className="text-xs font-medium tracking-wide text-ink-3 uppercase">{member.idLabel}</dt>
            <dd className="tabular-nums text-ink-2">{member.idNumber}</dd>
          </div>
          <div className="grid grid-cols-[5.75rem_1fr] items-start gap-x-3">
            <dt className="text-xs font-medium tracking-wide text-ink-3 uppercase">Unit kerja</dt>
            <dd className="leading-relaxed text-ink-2">{member.unit}</dd>
          </div>
          {member.field && (
            <div className="grid grid-cols-[5.75rem_1fr] items-start gap-x-3">
              <dt className="text-xs font-medium tracking-wide text-ink-3 uppercase">Bidang ilmu</dt>
              <dd className="leading-relaxed text-ink-2">{member.field}</dd>
            </div>
          )}
        </dl>
      </div>
    </RevealItem>
  );
}

interface TeamSectionProps {
  headingId: string;
  description?: string;
  /** Bila false, section tidak memakai container sendiri karena induknya sudah memakai container. */
  contained?: boolean;
}

export function TeamSection({ headingId, description, contained = true }: TeamSectionProps) {
  return (
    <section className={contained ? 'container-page py-12 sm:py-16' : 'py-12 sm:py-16'} aria-labelledby={headingId}>
      <Reveal className="max-w-2xl space-y-3">
        <p className="eyebrow">Kelompok 30</p>
        <h2 id={headingId} className="font-display text-3xl leading-tight font-medium text-ink">
          Anggota kelompok
        </h2>
        <p className="text-base leading-relaxed text-ink-2">
          {description ?? 'Dosen dan mahasiswa Universitas Bhakti Kencana yang mengerjakan AskaraFakta.'}
        </p>
      </Reveal>

      <div className="mt-10 space-y-10">
        <div>
          <h3 className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">Dosen</h3>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {DOSEN.map((member, index) => (
              <MemberCard key={member.idNumber} member={member} delay={index * 0.07} />
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold tracking-wide text-ink-3 uppercase">Mahasiswa</h3>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MAHASISWA.map((member, index) => (
              <MemberCard key={member.idNumber} member={member} delay={index * 0.07} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
