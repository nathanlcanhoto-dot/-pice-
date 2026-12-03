import React, { useEffect, useState } from 'react';
import { getPhotoObjectUrl } from '../../utils/photoVault';

interface VaultImageProps {
  photoId: string;
  fallbackDataUrl?: string;
  alt: string;
  className?: string;
}

export const VaultImage: React.FC<VaultImageProps> = ({
  photoId,
  fallbackDataUrl,
  alt,
  className,
}) => {
  const [src, setSrc] = useState<string | undefined>(fallbackDataUrl);

  useEffect(() => {
    let active = true;
    getPhotoObjectUrl(photoId).then((url) => {
      if (active && url) {
        setSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [photoId]);

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#0A182E] text-xs text-[#6E89B4] ${
          className || ''
        }`}
      >
        Foto local
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
};
