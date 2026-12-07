import type { ReactNode } from 'react';

const illustrations = {
  votes: <>
    <path d="M25 67 120 22l95 45H25ZM40 76h160M47 125h146M36 132h168M25 139h190"/>
    <path d="M55 80v41m8-41v41m27-41v41m8-41v41m44-41v41m8-41v41m27-41v41m8-41v41"/>
    <path d="M108 121V98a12 12 0 0 1 24 0v23M103 54h34M113 47h14"/>
    <circle cx="120" cy="40" r="2" fill="currentColor" stroke="none"/>
  </>,
  news: <>
    <path d="M54 43h133v92H64c-6 0-10-4-10-10V43Zm0 17H39v65c0 6 4 10 10 10h15m9-73h96"/>
    <path d="M73 80h35v35H73Zm49 2h47m-47 15h47m-47 15h34M73 126h96"/>
  </>,
  compare: <>
    <path d="M48 132h144M53 109h134M53 86h134M53 63h134" opacity=".55"/>
    <rect x="65" y="91" width="23" height="41" rx="3"/>
    <rect x="108" y="54" width="23" height="78" rx="3"/>
    <rect x="151" y="74" width="23" height="58" rx="3"/>
  </>,
  personal: <>
    <path d="M86 46h68v90l-34-22-34 22V46Z"/>
    <path d="M75 132V38h67m-77 82V30h68M99 62h42m-42 14h42m-42 14h30"/>
  </>,
};

export function SectionHero({ title, kicker, lines, description, art, coverage, metrics }: {
  title: string; kicker: string; lines: readonly [string, string]; description: string;
  art: keyof typeof illustrations; coverage?: ReactNode;
  metrics?: { label: string; values: readonly { label: string; value: ReactNode }[] };
}) {
  return <header className="vote-index-header vote-home-hero section-hero" data-section-hero={art}>
    <p className="vote-home-kicker">{kicker}</p>
    <svg className="vote-home-art" viewBox="0 0 240 156" width="240" height="156" fill="none" aria-hidden="true" focusable="false">
      <g className="vote-home-art-orbits" stroke="currentColor" strokeWidth="1">
        <path d="M37 139a100 100 0 0 1 166 0M14 139a124 124 0 0 1 212 0"/>
        <path d="M120 12v13M17 51l11 8M212 59l11-8"/>
      </g>
      <g className="vote-home-art-building" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        {illustrations[art]}
      </g>
      <path className="vote-home-art-baseline" d="M12 146h216" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
    </svg>
    <div className="vote-home-copy">
      <p className="vote-tagline"><span>{lines[0]}</span>{' '}<span>{lines[1]}</span></p>
      <div className="vote-home-rule" aria-hidden="true"/>
      <h1>{title}</h1>
      <p className="vote-index-description">{description}</p>
    </div>
    {metrics && <dl className="vote-home-metrics" aria-label={metrics.label}>
      {metrics.values.map(({label,value}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>}
    {coverage && <p className="vote-coverage vote-home-coverage">{coverage}</p>}
  </header>;
}
