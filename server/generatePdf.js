const puppeteer = require('puppeteer');

/**
 * Génère un PDF à partir du HTML
 * @param {string} html - HTML à convertir en PDF
 * @returns {Promise<Buffer>} - Buffer du PDF généré
 */
async function generatePdf(html) {
  let browser;

  try {
    console.log('Lancement de Puppeteer pour générer le PDF...');

    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    const page = await browser.newPage();

    // Configuration de la page
    await page.setContent(html, {
      waitUntil: 'networkidle0',
    });

    // Génération du PDF avec options optimisées
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0.5cm',
        right: '0.5cm',
        bottom: '0.5cm',
        left: '0.5cm',
      },
      preferCSSPageSize: false,
    });

    console.log('PDF généré avec succès');

    return pdfBuffer;
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw new Error(`Erreur de génération PDF: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = generatePdf;
