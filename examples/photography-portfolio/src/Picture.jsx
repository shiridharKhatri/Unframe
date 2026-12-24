import { large, small, src } from './plates.js';

export default function Picture({ plate, sizes, eager, alt = plate.alt, ...rest }) {
  const [l, s] = [large(plate), small(plate)];
  return (
    <img
      src={src(plate.id, l)}
      srcSet={`${src(plate.id, s)} ${s}w, ${src(plate.id, l)} ${l}w`}
      sizes={sizes}
      width={plate.size[0]}
      height={plate.size[1]}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...rest}
    />
  );
}
