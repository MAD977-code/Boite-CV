/**
 * Valide la configuration de l'application au démarrage
 */
function validateConfig() {
  const errors = [];
  const warnings = [];

  // Validation de la clé OpenAI (obligatoire)
  if (!process.env.OPENAI_API_KEY) {
    errors.push('OPENAI_API_KEY manquante dans le fichier .env');
  } else if (process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    errors.push('OPENAI_API_KEY doit être remplacée par une vraie clé API OpenAI dans .env');
  } else if (!process.env.OPENAI_API_KEY.startsWith('sk-')) {
    warnings.push('OPENAI_API_KEY ne commence pas par "sk-", vérifiez qu\'elle est valide');
  }

  // Validation du port (optionnel avec valeur par défaut)
  const port = process.env.PORT || 3000;
  const portNum = parseInt(port, 10);
  if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
    errors.push(`PORT invalide: ${port}. Doit être entre 1 et 65535`);
  }

  // Vérification de l'existence du dossier uploads
  const fs = require('fs');
  const path = require('path');
  const uploadsDir = path.join(__dirname, '../uploads');

  if (!fs.existsSync(uploadsDir)) {
    try {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('✓ Dossier uploads/ créé');
    } catch (error) {
      errors.push(`Impossible de créer le dossier uploads/: ${error.message}`);
    }
  }

  // Affichage des résultats
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║     VALIDATION DE LA CONFIGURATION        ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  if (warnings.length > 0) {
    console.log('⚠️  AVERTISSEMENTS:');
    warnings.forEach(warning => console.log(`   - ${warning}`));
    console.log('');
  }

  if (errors.length > 0) {
    console.log('❌ ERREURS DE CONFIGURATION:');
    errors.forEach(error => console.log(`   - ${error}`));
    console.log('\n💡 Solution:');
    console.log('   1. Créez ou modifiez le fichier .env à la racine du projet');
    console.log('   2. Ajoutez: OPENAI_API_KEY=sk-votre-cle-ici');
    console.log('   3. Obtenez votre clé sur: https://platform.openai.com/api-keys\n');
    process.exit(1);
  }

  console.log('✅ Configuration valide');
  console.log(`   - OpenAI API Key: ${maskApiKey(process.env.OPENAI_API_KEY)}`);
  console.log(`   - Port: ${portNum}`);
  console.log(`   - Uploads: ${uploadsDir}`);
  console.log('');
}

/**
 * Masque la clé API pour l'affichage
 */
function maskApiKey(key) {
  if (!key) return 'non définie';
  if (key.length < 10) return '***';
  return `${key.substring(0, 7)}...${key.substring(key.length - 4)}`;
}

module.exports = validateConfig;
