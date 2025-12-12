const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Validation de la configuration au démarrage
const validateConfig = require('./validateConfig');
validateConfig();

const parseCvFile = require('./parseCvFile');
const analyzeCvWithGPT4 = require('./llm');
const mapToTemplateStructure = require('./mapToTemplateStructure');
const generateHtmlFromTemplate = require('./generateHtmlFromTemplate');
const generatePdf = require('./generatePdf');
const generateDocx = require('./generateDocx');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Rate limiting pour prévenir les abus et contrôler les coûts OpenAI
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Maximum 10 transformations par 15 minutes par IP
  message: {
    error: 'Trop de requêtes, veuillez réessayer dans 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/transform', apiLimiter);

// Configuration Multer pour l'upload de fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non supporté. Utilisez PDF ou Word (.doc, .docx)'));
    }
  },
});

// Route principale de transformation
app.post('/api/transform', upload.single('cvFile'), async (req, res) => {
  const uploadedFile = req.file;
  const outputFormat = req.body.outputFormat || 'pdf';

  console.log('\n=== NOUVELLE DEMANDE DE TRANSFORMATION ===');
  console.log(`Fichier: ${uploadedFile?.originalname}`);
  console.log(`Format de sortie: ${outputFormat}`);

  try {
    // 1. Validation du fichier
    if (!uploadedFile) {
      return res.status(400).json({ error: 'Aucun fichier uploadé' });
    }

    // 2. Extraction du texte du CV
    console.log('\n[1/6] Extraction du texte du CV...');
    const cvText = await parseCvFile(uploadedFile.path, uploadedFile.mimetype);
    console.log(`✓ Texte extrait (${cvText.length} caractères)`);

    // 3. Analyse avec GPT-4
    console.log('\n[2/6] Analyse avec GPT-4...');
    const gptData = await analyzeCvWithGPT4(cvText);
    console.log('✓ Analyse GPT-4 terminée');

    // 4. Normalisation des données
    console.log('\n[3/6] Normalisation des données...');
    const structuredData = mapToTemplateStructure(gptData);
    console.log('✓ Données normalisées');

    // 5. Génération du HTML
    console.log('\n[4/6] Génération du HTML...');
    const html = generateHtmlFromTemplate(structuredData);
    console.log('✓ HTML généré');

    let fileBuffer;
    let contentType;

    // 6. Génération du fichier final (PDF ou DOCX)
    if (outputFormat === 'pdf') {
      console.log('\n[5/6] Génération du PDF...');
      fileBuffer = await generatePdf(html);
      contentType = 'application/pdf';
      console.log('✓ PDF généré');
    } else if (outputFormat === 'docx') {
      console.log('\n[5/6] Génération du document Word...');
      fileBuffer = await generateDocx(structuredData);
      contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      console.log('✓ Document Word généré');
    } else {
      throw new Error('Format de sortie invalide');
    }

    // 7. Nettoyage du fichier temporaire
    console.log('\n[6/6] Nettoyage...');
    fs.unlinkSync(uploadedFile.path);
    console.log('✓ Fichier temporaire supprimé');

    // 8. Préparation de la réponse
    const initiales = structuredData.identite.initiales || 'XXX';
    const annee = new Date().getFullYear();
    const filename = `HIGHFI_DC_${initiales}_${annee}.${outputFormat === 'pdf' ? 'pdf' : 'docx'}`;

    console.log(`\n✅ TRANSFORMATION RÉUSSIE: ${filename}`);
    console.log('===========================================\n');

    // 9. Envoi du fichier
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(fileBuffer);

  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    console.error(error.stack);

    // Nettoyage en cas d'erreur
    if (uploadedFile && fs.existsSync(uploadedFile.path)) {
      fs.unlinkSync(uploadedFile.path);
    }

    res.status(500).json({
      error: 'Erreur lors de la transformation du CV',
      details: error.message,
    });
  }
});

// Route de test
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'I love HIGHFI - API opérationnelle',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Nettoie les fichiers temporaires du dossier uploads
 * Supprime les fichiers de plus de 1 heure
 */
function cleanUpOldFiles() {
  const uploadsDir = path.join(__dirname, '../uploads');
  const maxAge = 60 * 60 * 1000; // 1 heure en millisecondes

  try {
    const files = fs.readdirSync(uploadsDir);
    let cleanedCount = 0;

    files.forEach(file => {
      if (file === '.gitkeep') return;

      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      const age = Date.now() - stats.mtimeMs;

      if (age > maxAge) {
        fs.unlinkSync(filePath);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      console.log(`🧹 ${cleanedCount} fichier(s) temporaire(s) supprimé(s)`);
    }
  } catch (error) {
    console.error('Erreur lors du nettoyage des fichiers temporaires:', error.message);
  }
}

// Nettoyage au démarrage
cleanUpOldFiles();

// Nettoyage automatique toutes les 30 minutes
setInterval(cleanUpOldFiles, 30 * 60 * 1000);

// Démarrage du serveur
app.listen(PORT, () => {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║                                           ║');
  console.log('║        🚀 I LOVE HIGHFI - API 🚀          ║');
  console.log('║                                           ║');
  console.log('╚═══════════════════════════════════════════╝');
  console.log(`\n✓ Serveur démarré sur le port ${PORT}`);
  console.log(`✓ Interface: http://localhost:${PORT}`);
  console.log(`✓ API Health: http://localhost:${PORT}/api/health`);
  console.log(`✓ Endpoint principal: POST http://localhost:${PORT}/api/transform`);
  console.log(`✓ Rate limit: 10 requêtes / 15 minutes par IP`);
  console.log(`✓ Nettoyage automatique: toutes les 30 minutes\n`);
});

// Gestion des erreurs globales
process.on('uncaughtException', (error) => {
  console.error('❌ Erreur non gérée:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse rejetée non gérée:', reason);
  process.exit(1);
});

// Nettoyage à l'arrêt du serveur
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt du serveur...');
  cleanUpOldFiles();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Arrêt du serveur...');
  cleanUpOldFiles();
  process.exit(0);
});
