/**
 * Normalise et valide les données structurées pour le template HIGHFI
 * @param {Object} gptData - Données retournées par GPT-4
 * @returns {Object} - Données normalisées prêtes pour le template
 */
function mapToTemplateStructure(gptData) {
  try {
    // Validation et normalisation des données
    const normalized = {
      identite: {
        initiales: gptData.identite?.initiales || 'XX',
        titre: gptData.identite?.titre || 'Professionnel IT',
        annees_experience: gptData.identite?.annees_experience || 0,
      },
      formations: Array.isArray(gptData.formations)
        ? gptData.formations.map(f => ({
            intitule: f.intitule || '',
            ecole: f.ecole || '',
            annee: f.annee || '',
          }))
        : [],
      competences: {
        techniques: normalizeCompetencesTechniques(gptData.competences?.techniques),
        fonctionnelles: Array.isArray(gptData.competences?.fonctionnelles)
          ? gptData.competences.fonctionnelles
          : [],
      },
      langues: Array.isArray(gptData.langues)
        ? gptData.langues.map(l => ({
            langue: l.langue || '',
            niveau: l.niveau || '',
          }))
        : [],
      experiences: Array.isArray(gptData.experiences)
        ? gptData.experiences.map(exp => ({
            periode: exp.periode || '',
            client: exp.client || '',
            poste: exp.poste || '',
            contexte: exp.contexte || '',
            responsabilites: Array.isArray(exp.responsabilites) ? exp.responsabilites : [],
            environnement: exp.environnement || '',
          }))
        : [],
    };

    return normalized;
  } catch (error) {
    console.error('Erreur lors de la normalisation des données:', error);
    throw new Error(`Erreur de normalisation: ${error.message}`);
  }
}

/**
 * Normalise les compétences techniques en s'assurant que toutes les catégories existent
 * @param {Object} techniques - Compétences techniques de GPT-4
 * @returns {Object} - Compétences techniques normalisées
 */
function normalizeCompetencesTechniques(techniques) {
  const categories = [
    'Langages',
    'IDE / Outils',
    'BDD / Gestion',
    'CI/CD',
    'API / Testing',
    'Connexion / Réseaux',
    'Versioning',
    'Outils de gestion de projet',
    'Méthodologie',
  ];

  const normalized = {};

  // Initialise toutes les catégories
  categories.forEach(cat => {
    normalized[cat] = [];
  });

  // Remplit avec les données de GPT-4
  if (techniques && typeof techniques === 'object') {
    Object.keys(techniques).forEach(key => {
      if (Array.isArray(techniques[key])) {
        normalized[key] = techniques[key];
      }
    });
  }

  return normalized;
}

module.exports = mapToTemplateStructure;
