import { fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import {
  PreviewImage,
  previewComponents,
  previewUrl,
} from '../../src/components/PreviewImage';

const src = 'https://image.xylxf.xyz/sample.PNG';

it('only resizes ordinary images on the blog CDN', () => {
  expect(previewUrl(src, 100)).toBe(
    `${src}?imageView2/2/w/100/q/80/format/webp`,
  );
  for (const url of [
    undefined,
    '/relative.png',
    'blob:https://example.org/x',
    'blob:https://image.xylxf.xyz/temporary.png',
    'https://example.org/pic.jpg',
    'https://image.xylxf.xyz.other.test/pic.jpg',
    'https://user@image.xylxf.xyz/pic.jpg',
    'http://image.xylxf.xyz/pic.jpg',
    `${src}?token=secret`,
    `${src}?imageView2/2/w/100`,
    `${src}#x`,
    `${src}.gif`,
    `${src}.svg`,
  ]) {
    expect(previewUrl(url, 240)).toBe(url);
  }
});

it('renders lazy previews and only falls back for the failed image', () => {
  const view = (url: string) =>
    createElement(previewComponents.img, { src: url, alt: '图' });
  const { getByRole, rerender } = render(view(src));
  const img = getByRole('img');
  expect(img.getAttribute('loading')).toBe('lazy');
  expect(img.getAttribute('src')).toBe(previewUrl(src, 768));
  expect(img.getAttribute('srcset')).toContain('1200w');
  fireEvent.error(img);
  expect(img.getAttribute('srcset')).toBeNull();
  expect(img.getAttribute('src')).toBe(src);
  fireEvent.error(img);
  expect(img.getAttribute('src')).toBe(src);
  rerender(view(`${src}.jpg`));
  expect(getByRole('img').getAttribute('src')).toBe(
    previewUrl(`${src}.jpg`, 768),
  );
  rerender(createElement(PreviewImage, { src, cover: true, alt: 'cover' }));
  expect(getByRole('img').getAttribute('src')).toBe(previewUrl(src, 240));
  expect(getByRole('img').getAttribute('srcset')).toBeNull();
});
