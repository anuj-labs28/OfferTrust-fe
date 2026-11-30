import React from 'react';

interface OfferTrustLogoProps {
  size?: 'sm' | 'md' | 'lg';
  darkText?: boolean;
}

export const OfferTrustLogo: React.FC<OfferTrustLogoProps> = ({ size = 'md', darkText = false }) => {
  const iconDims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textDims =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src="/logo-icon.png"
        alt=""
        aria-hidden="true"
        className={`${iconDims} shrink-0 object-contain`}
      />
      <span
        className={`${textDims} font-extrabold tracking-tight ${
          darkText ? 'text-slate-900 dark:text-white' : 'text-white'
        }`}
      >
        Offer<span className="text-orange-500">Trust</span>
      </span>
    </span>
  );
};
