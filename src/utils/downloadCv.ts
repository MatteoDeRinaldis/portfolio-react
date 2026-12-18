import { EXTERNAL_LINKS } from '../constants/externalLinks';

export const downloadCv = async () => {
  const response = await fetch(EXTERNAL_LINKS.cv);

  if (!response.ok) {
    throw new Error('Failed to download CV');
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  try {
    link.href = url;
    link.download = 'Matteo_De_Rinaldis_Senior_Frontend_Engineer_CV.pdf';
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    URL.revokeObjectURL(url);
  }
};
