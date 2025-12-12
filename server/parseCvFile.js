const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Parse un fichier CV (PDF ou Word) et extrait le texte
 * @param {string} filePath - Chemin vers le fichier CV
 * @param {string} mimetype - Type MIME du fichier
 * @returns {Promise<string>} - Texte extrait du CV
 */
async function parseCvFile(filePath, mimetype) {
  try {
    let extractedText = '';

    if (mimetype === 'application/pdf') {
      // Extraction PDF
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword'
    ) {
      // Extraction Word (.docx ou .doc)
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else {
      throw new Error(`Type de fichier non supporté: ${mimetype}`);
    }

    // Nettoyage basique du texte
    extractedText = extractedText
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!extractedText || extractedText.length < 50) {
      throw new Error('Le fichier semble vide ou le texte n\'a pas pu être extrait correctement');
    }

    return extractedText;
  } catch (error) {
    console.error('Erreur lors du parsing du fichier:', error);
    throw new Error(`Impossible de parser le fichier: ${error.message}`);
  }
}

module.exports = parseCvFile;
