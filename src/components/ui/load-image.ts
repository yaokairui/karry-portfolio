export function loadImage(image: HTMLImageElement) {
  const { src, srcset } = image.dataset;
  if (!src) return;
  // Let the browser choose one candidate before assigning the fallback URL.
  const source = image.previousElementSibling;
  if (source instanceof HTMLSourceElement && source.dataset.srcset) {
    source.srcset = source.dataset.srcset;
    delete source.dataset.srcset;
  }
  if (srcset) {
    image.srcset = srcset;
    delete image.dataset.srcset;
  }
  image.src = src;
  delete image.dataset.src;
}
