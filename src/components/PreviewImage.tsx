import { type ImgHTMLAttributes, useState } from 'react';

// Only derive display URLs. The editor and upload fields retain the source URL.
export function previewUrl(src: string | undefined, width: number) {
  if (!src || /[?#]/.test(src)) return src;
  try {
    const url = new URL(src);
    if (
      url.protocol === 'https:' &&
      url.host === 'image.xylxf.xyz' &&
      !url.username &&
      !url.password &&
      /\.(png|jpe?g|webp)$/i.test(url.pathname)
    ) {
      return `${src}?imageView2/2/w/${width}/q/80/format/webp`;
    }
  } catch {
    // Relative paths and temporary editor URLs pass through unchanged.
  }
  return src;
}

type Props = ImgHTMLAttributes<HTMLImageElement> & { cover?: boolean };

export function PreviewImage({ src, cover, ...props }: Props) {
  const [failed, setFailed] = useState<string>();
  const preview = previewUrl(src, cover ? 240 : 768);
  const optimized = preview !== src && failed !== src;
  return (
    <img
      {...props}
      alt={props.alt ?? ''}
      loading="lazy"
      decoding="async"
      srcSet={
        optimized && !cover
          ? `${preview} 768w, ${previewUrl(src, 1200)} 1200w`
          : undefined
      }
      sizes={
        optimized && !cover ? '(max-width: 768px) 100vw, 768px' : undefined
      }
      src={optimized ? preview : src}
      onError={optimized ? () => setFailed(src) : undefined}
    />
  );
}

export const previewComponents = {
  img: ({ src, alt, title }: ImgHTMLAttributes<HTMLImageElement>) => (
    <PreviewImage key={src} src={src} alt={alt} title={title} />
  ),
};
