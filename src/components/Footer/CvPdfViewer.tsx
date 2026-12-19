import { useLayoutEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import { EXTERNAL_LINKS } from '../../constants/externalLinks';
import { useTranslation } from '../../i18n';
import './CvPdfViewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

const CvPdfViewer = () => {
  const { t } = useTranslation();
  const [numPages, setNumPages] = useState<number>();
  const [pageWidth, setPageWidth] = useState(720);
  const documentRef = useRef<HTMLDivElement>(null);
  const annotationNames = useRef(new Map<string, string>());

  useLayoutEffect(() => {
    const documentElement = documentRef.current;
    if (!documentElement) return;

    const updatePageWidth = () => {
      const availableWidth = Math.floor(documentElement.getBoundingClientRect().width);
      if (availableWidth > 0) setPageWidth(Math.min(720, availableWidth));
    };

    updatePageWidth();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePageWidth);
    observer?.observe(documentElement);
    window.addEventListener('resize', updatePageWidth);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePageWidth);
    };
  }, []);

  return (
    <Document
      inputRef={documentRef}
      file={EXTERNAL_LINKS.cv}
      onLoadSuccess={({ numPages: loadedPages }: { numPages: number }) => setNumPages(loadedPages)}
      loading={t('common.loadingCv')}
      error={t('common.errorCv')}
    >
      {Array.from(new Array(numPages || 0), (_, index) => (
        <Page
          key={`cv-page-${index + 1}`}
          pageNumber={index + 1}
          width={pageWidth}
          renderTextLayer
          renderAnnotationLayer
          onGetAnnotationsSuccess={(annotations: unknown[]) => {
            for (const annotation of annotations) {
              if (typeof annotation !== 'object' || annotation === null
                || !('id' in annotation) || typeof annotation.id !== 'string'
                || !('overlaidText' in annotation) || typeof annotation.overlaidText !== 'string') continue;
              const name = annotation.overlaidText.trim();
              if (name) annotationNames.current.set(`${index + 1}:${annotation.id}`, name);
            }
          }}
          onRenderAnnotationLayerSuccess={() => {
            const page = documentRef.current?.querySelector<HTMLElement>(`[data-page-number="${index + 1}"]`);
            page?.querySelectorAll<HTMLAnchorElement>('.linkAnnotation a[href]').forEach((link) => {
              if (link.getAttribute('aria-label')?.trim() || link.textContent?.trim() || link.title.trim()) return;
              const id = link.getAttribute('data-element-id');
              const href = link.getAttribute('href');
              const name = (id ? annotationNames.current.get(`${index + 1}:${id}`) : undefined)
                ?? (href && href !== '#' ? href.replace(/^mailto:/i, '') : t('common.cvLink'));
              link.setAttribute('aria-label', name);
            });
          }}
          inputRef={(element) => {
            if (!element) return;
            element.setAttribute('role', 'group');
            element.setAttribute('aria-label', t('common.cvPage', { page: index + 1, total: numPages ?? 0 }));
          }}
        />
      ))}
    </Document>
  );
};

export default CvPdfViewer;
