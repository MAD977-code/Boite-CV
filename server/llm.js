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
 * @returns {Promise<Object>} - Données structurées du CV
 */
async function analyzeCvWithGPT4(cvText) {
  try {
    console.log('Envoi du CV à GPT-4 pour analyse...');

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
    });

    const response = completion.choices[0].message.content;
    console.log('Réponse GPT-4 reçue avec succès');

    // Parse le JSON retourné
    const structuredData = JSON.parse(response);

    // Validation basique
    if (!structuredData.identite || !structuredData.experiences) {
      throw new Error('Structure de données invalide retournée par GPT-4');
    }

    return structuredData;
  } catch (error) {
    console.error('Erreur lors de l\'appel à GPT-4:', error);
    throw new Error(`Erreur d'analyse GPT-4: ${error.message}`);
  }
}

module.exports = analyzeCvWithGPT4;
