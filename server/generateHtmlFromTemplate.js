const fs = require('fs');
const path = require('path');

/**
 * Génère le HTML final en remplissant le template avec les données
 * @param {Object} data - Données structurées du CV
 * @returns {string} - HTML généré
 */
function generateHtmlFromTemplate(data) {
  try {
    // Lecture du template
    const templatePath = path.join(__dirname, 'template.html');
    let html = fs.readFileSync(templatePath, 'utf-8');

    // Remplacement des données de base
    html = html.replace(/{{INITIALES}}/g, escapeHtml(data.identite.initiales));
    html = html.replace(/{{TITRE}}/g, escapeHtml(data.identite.titre));
    html = html.replace(/{{ANNEES_EXPERIENCE}}/g, data.identite.annees_experience);

    // Génération des formations
    const formationsHtml = generateFormationsHtml(data.formations);
    html = replaceConditional(html, 'formations', data.formations.length > 0);
    html = html.replace(/{{FORMATIONS}}/g, formationsHtml);

    // Génération des compétences techniques
    const competencesTechniquesHtml = generateCompetencesTechniquesHtml(data.competences.techniques);
    html = html.replace(/{{COMPETENCES_TECHNIQUES}}/g, competencesTechniquesHtml);

    // Génération des compétences fonctionnelles
    const competencesFonctionnellesHtml = generateCompetencesFonctionnellesHtml(
      data.competences.fonctionnelles
    );
    html = replaceConditional(
      html,
      'competences_fonctionnelles',
      data.competences.fonctionnelles.length > 0
    );
    html = html.replace(/{{COMPETENCES_FONCTIONNELLES}}/g, competencesFonctionnellesHtml);

    // Génération des langues
    const languesHtml = generateLanguesHtml(data.langues);
    html = replaceConditional(html, 'langues', data.langues.length > 0);
    html = html.replace(/{{LANGUES}}/g, languesHtml);

    // Génération des expériences
    const experiencesHtml = generateExperiencesHtml(data.experiences);
    html = replaceConditional(html, 'experiences', data.experiences.length > 0);
    html = html.replace(/{{EXPERIENCES}}/g, experiencesHtml);

    return html;
  } catch (error) {
    console.error('Erreur lors de la génération du HTML:', error);
    throw new Error(`Erreur de génération HTML: ${error.message}`);
  }
}

/**
 * Gère les conditionnels {{#if condition}} dans le template
 */
function replaceConditional(html, condition, show) {
  const regexStart = new RegExp(`{{#if ${condition}}}`, 'g');
  const regexEnd = /{{\/if}}/g;

  if (show) {
    html = html.replace(regexStart, '');
    html = html.replace(regexEnd, '');
  } else {
    const pattern = new RegExp(`{{#if ${condition}}}[\\s\\S]*?{{/if}}`, 'g');
    html = html.replace(pattern, '');
  }

  return html;
}

/**
 * Génère le HTML pour les formations
 */
function generateFormationsHtml(formations) {
  return formations
    .map(
      formation => `
    <div class="formation-item">
      <div class="titre-formation">${escapeHtml(formation.intitule)}</div>
      <div class="ecole">${escapeHtml(formation.ecole)}</div>
      <div class="annee">${escapeHtml(formation.annee)}</div>
    </div>
  `
    )
    .join('');
}

/**
 * Génère le HTML pour les compétences techniques (par catégories)
 */
function generateCompetencesTechniquesHtml(techniques) {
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

  return categories
    .filter(cat => techniques[cat] && techniques[cat].length > 0)
    .map(
      cat => `
    <div class="competence-categorie">
      <div class="categorie-nom">${cat}</div>
      <div class="competences-list">${escapeHtml(techniques[cat].join(', '))}</div>
    </div>
  `
    )
    .join('');
}

/**
 * Génère le HTML pour les compétences fonctionnelles
 */
function generateCompetencesFonctionnellesHtml(fonctionnelles) {
  return fonctionnelles
    .map(comp => `<li>${escapeHtml(comp)}</li>`)
    .join('');
}

/**
 * Génère le HTML pour les langues
 */
function generateLanguesHtml(langues) {
  return langues
    .map(
      langue => `
    <div class="langue-item">
      <div class="langue-nom">${escapeHtml(langue.langue)}</div>
      <div class="langue-niveau">${escapeHtml(langue.niveau)}</div>
    </div>
  `
    )
    .join('');
}

/**
 * Génère le HTML pour les expériences professionnelles
 */
function generateExperiencesHtml(experiences) {
  return experiences
    .map(
      exp => `
    <div class="experience-item">
      <div class="experience-header">
        <div class="periode">${escapeHtml(exp.periode)}</div>
        <div class="client">${escapeHtml(exp.client)}</div>
        <div class="poste">${escapeHtml(exp.poste)}</div>
      </div>
      ${
        exp.contexte
          ? `<div class="experience-contexte">${escapeHtml(exp.contexte)}</div>`
          : ''
      }
      ${
        exp.responsabilites && exp.responsabilites.length > 0
          ? `
      <div class="experience-responsabilites">
        <div class="label">Responsabilités :</div>
        <ul>
          ${exp.responsabilites.map(resp => `<li>${escapeHtml(resp)}</li>`).join('')}
        </ul>
      </div>
      `
          : ''
      }
      ${
        exp.environnement
          ? `
      <div class="experience-environnement">
        <span class="label">Environnement technique :</span>
        <span class="env-text">${escapeHtml(exp.environnement)}</span>
      </div>
      `
          : ''
      }
    </div>
  `
    )
    .join('');
}

/**
 * Échappe les caractères HTML pour éviter les injections
 */
function escapeHtml(text) {
  if (typeof text !== 'string') {
    return text;
  }
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

module.exports = generateHtmlFromTemplate;
