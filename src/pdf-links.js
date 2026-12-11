import {PDFArray, PDFDict, PDFDocument, PDFName, PDFRef} from '../vendor/pdf-lib.esm.min.js';

const key = name => PDFName.of(name);

export async function makeDirectContentsLinks(bytes) {
  const document = await PDFDocument.load(bytes, {updateMetadata: false});
  const destinations = document.catalog.lookupMaybe(key('Dests'), PDFDict);
  if (!destinations) return null;

  const pages = document.getPages();
  const pageRefs = new Set(pages.map(page => page.ref));
  let count = 0;
  for (const page of pages) {
    const annotations = page.node.Annots();
    if (!annotations) continue;
    for (let index = 0; index < annotations.size(); index++) {
      const link = document.context.lookup(annotations.get(index));
      if (!(link instanceof PDFDict) || link.get(key('Subtype')) !== key('Link')) continue;
      const name = link.get(key('Dest'));
      if (!(name instanceof PDFName) || !/^message-\d+$/.test(name.decodeText())) continue;

      // Chrome stores the page and position in the catalog. Put them directly on the link.
      const destination = destinations.lookup(name);
      const target = destination instanceof PDFDict ? destination.lookup(key('D')) : destination;
      const pageRef = target instanceof PDFArray && target.size() >= 2 ? target.get(0) : null;
      if (!(pageRef instanceof PDFRef) || !pageRefs.has(pageRef)) continue;
      link.set(key('Dest'), target);
      count++;
    }
  }
  if (!count) return null;

  const pdf = await document.save({useObjectStreams: false, updateFieldAppearances: false});
  return {pdf, count};
}
