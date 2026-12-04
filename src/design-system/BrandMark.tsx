import type { ReactNode } from 'react';

const brandBase = import.meta.env.BASE_URL + 'brand/';

export function brandAsset(name: string) {
  return brandBase + name;
}

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true">
    <img className="brand-light" src={brandAsset('logo-light.svg')} width={44} height={44} alt="" />
    <img className="brand-dark" src={brandAsset('logo-dark.svg')} width={44} height={44} alt="" />
  </span>;
}

export function BrandedLoading({ children }: { children: ReactNode }) {
  return <p className="shell content-section branded-loading" role="status"><BrandMark />{children}</p>;
}
