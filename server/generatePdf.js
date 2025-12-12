const puppeteer = require('puppeteer-core');
const { execSync } = require('child_process');
const fs = require('fs');

/**
 * Trouve le chemin de Chrome/Chromium sur le système
 * @returns {Promise<string>} - Chemin vers l'exécutable Chrome
 */
async function findChrome() {
  // Chemins courants selon l'OS
  const possiblePaths = [
    // Linux
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    // macOS
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    // Variables d'environnement
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
  ];

  // Vérifie les chemins
  for (const path of possiblePaths) {
    if (path && fs.existsSync(path)) {
      return path;
    }
  }

  // Essaie avec 'which' sur Linux/macOS
  try {
    const chromePath = execSync('which google-chrome || which chromium || which chromium-browser', {
      encoding: 'utf8',
    }).trim();
    if (chromePath) {
      return chromePath;
    }
  } catch (error) {
    // Ignore
  }

  throw new Error(
    'Chrome/Chromium introuvable. Solutions:\n' +
    '  1. Installez Chrome: sudo apt-get install chromium-browser\n' +
    '  2. Définissez CHROME_PATH dans .env\n' +
    '  3. Utilisez le format DOCX à la place de PDF'
  );
}

/**
 * Génère un PDF à partir du HTML
 * @param {string} html - HTML à convertir en PDF
 * @returns {Promise<Buffer>} - Buffer du PDF généré
 */
async function generatePdf(html) {
  let browser;

  try {
    console.log('Lancement de Puppeteer pour générer le PDF...');

    // Trouve le chemin de Chrome
    const executablePath = await findChrome();
    console.log(`Chrome trouvé: ${executablePath}`);

    browser = await puppeteer.launch({
      executablePath,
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
