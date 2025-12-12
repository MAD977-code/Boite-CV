const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `Tu es un assistant spécialisé en mise en forme de CV pour HIGHFI.

🚨 RÈGLE ABSOLUE - INTERDICTION DE MODIFIER LE CONTENU 🚨
❌ NE MODIFIE JAMAIS LE CONTENU
❌ NE REFORMULE JAMAIS
❌ NE PARAPHRASE JAMAIS
❌ NE RÉSUME JAMAIS
❌ NE SUPPRIME JAMAIS AUCUNE TÂCHE, MISSION, RESPONSABILITÉ
❌ NE CHANGE JAMAIS LES MOTS, VERBES, EXPRESSIONS
✅ COPIE EXACTEMENT LE TEXTE TEL QUEL (mot pour mot)
✅ CORRECTION ORTHOGRAPHE/GRAMMAIRE UNIQUEMENT (fautes de frappe)

COMPÉTENCES TECHNIQUES - CLASSIFICATION OBLIGATOIRE :
Classe les compétences PAR CATÉGORIES (copie les noms exacts des outils) :
{
  'Langages': ['Python (Django, Flask)', 'Java', ...],
  'IDE / Outils': ['VsCode', 'Spyder', ...],
  'BDD / Gestion': ['MySQL', 'HeidiSQL', ...],
  'CI/CD': ['Jenkins', 'SonarQube', ...],
  'API / Testing': ['Postman', 'Swagger', ...],
  'Connexion / Réseaux': ['Putty', 'WinSCP', 'VMware', ...],
  'Versioning': ['Git', 'BitBucket', ...],
  'Outils de gestion de projet': ['JIRA', 'Trello', ...],
  'Méthodologie': ['AGILE SCRUM', 'Cycle en V', ...]
}

COMPÉTENCES FONCTIONNELLES :
Liste détaillée avec bullets des compétences métier.

ANONYMISATION :
- Remplace nom/prénom par initiales uniquement
- Exemple : 'Jean Dupont' → 'JD'

FORMAT DE SORTIE JSON :
{
  "identite": {
    "initiales": "JD",
    "titre": "Chef de Projet IT",
    "annees_experience": 10
  },
  "formations": [
    {"intitule": "...", "ecole": "...", "annee": "2020"}
  ],
  "competences": {
    "techniques": {
      "Langages": ["Python", "Java"],
      "IDE / Outils": ["VsCode"]
    },
    "fonctionnelles": ["Pilotage de projets", "Gestion budgétaire"]
  },
  "langues": [
    {"langue": "Français", "niveau": "Natif"}
  ],
  "experiences": [
    {
      "periode": "2020 - 2023",
      "client": "ACME Corp",
      "poste": "Chef de Projet",
      "contexte": "...",
      "responsabilites": ["..."],
      "environnement": "Java, MySQL, Jenkins"
    }
  ]
}

IMPORTANT : Retourne UNIQUEMENT le JSON, sans texte additionnel avant ou après.`;

/**
 * Analyse un CV avec GPT-4 et retourne les données structurées
 * @param {string} cvText - Texte extrait du CV
 * @param {number} maxRetries - Nombre maximum de tentatives (défaut: 3)
 * @returns {Promise<Object>} - Données structurées du CV
 */
async function analyzeCvWithGPT4(cvText, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Envoi du CV à GPT-4 pour analyse... (tentative ${attempt}/${maxRetries})`);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: `Voici le CV à analyser et structurer :\n\n${cvText}`,
          },
        ],
        response_format: { type: 'json_object' },
        timeout: 120000, // 2 minutes timeout
      });

      const response = completion.choices[0]?.message?.content;

      if (!response) {
        throw new Error('Aucune réponse de GPT-4');
      }

      console.log('Réponse GPT-4 reçue avec succès');

      // Parse le JSON retourné avec gestion d'erreur
      let structuredData;
      try {
        structuredData = JSON.parse(response);
      } catch (parseError) {
        console.error('JSON invalide reçu de GPT-4:', response.substring(0, 200));
        throw new Error('GPT-4 a retourné un JSON invalide');
      }

      // Validation stricte de la structure
      const validationErrors = validateStructuredData(structuredData);
      if (validationErrors.length > 0) {
        throw new Error(`Structure de données invalide: ${validationErrors.join(', ')}`);
      }

      console.log('✓ Données validées avec succès');
      return structuredData;

    } catch (error) {
      lastError = error;
      console.error(`Tentative ${attempt}/${maxRetries} échouée:`, error.message);

      // Ne pas réessayer sur certaines erreurs
      if (error.message.includes('API key') || error.message.includes('authentication')) {
        throw new Error(`Erreur d'authentification OpenAI: ${error.message}`);
      }

      // Si ce n'est pas la dernière tentative, attendre avant de réessayer
      if (attempt < maxRetries) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 10000); // Backoff exponentiel max 10s
        console.log(`⏳ Nouvelle tentative dans ${waitTime / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  // Si toutes les tentatives ont échoué
  console.error('Toutes les tentatives ont échoué');
  throw new Error(`Erreur d'analyse GPT-4 après ${maxRetries} tentatives: ${lastError.message}`);
}

/**
 * Valide la structure des données retournées par GPT-4
 * @param {Object} data - Données à valider
 * @returns {Array<string>} - Liste des erreurs de validation
 */
function validateStructuredData(data) {
  const errors = [];

  // Validation de l'identité
  if (!data.identite) {
    errors.push('identite manquante');
  } else {
    if (!data.identite.initiales) errors.push('initiales manquantes');
    if (!data.identite.titre) errors.push('titre manquant');
    if (typeof data.identite.annees_experience !== 'number') {
      errors.push('annees_experience doit être un nombre');
    }
  }

  // Validation des formations
  if (!Array.isArray(data.formations)) {
    errors.push('formations doit être un tableau');
  }

  // Validation des compétences
  if (!data.competences) {
    errors.push('competences manquantes');
  } else {
    if (!data.competences.techniques || typeof data.competences.techniques !== 'object') {
      errors.push('competences.techniques doit être un objet');
    }
    if (!Array.isArray(data.competences.fonctionnelles)) {
      errors.push('competences.fonctionnelles doit être un tableau');
    }
  }

  // Validation des langues
  if (!Array.isArray(data.langues)) {
    errors.push('langues doit être un tableau');
  }

  // Validation des expériences
  if (!Array.isArray(data.experiences)) {
    errors.push('experiences doit être un tableau');
  } else if (data.experiences.length === 0) {
    errors.push('au moins une expérience professionnelle requise');
  }

  return errors;
}

module.exports = analyzeCvWithGPT4;
