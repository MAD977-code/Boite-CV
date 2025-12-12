const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = require('docx');

/**
 * Génère un document Word à partir des données structurées
 * @param {Object} data - Données structurées du CV
 * @returns {Promise<Buffer>} - Buffer du document Word généré
 */
async function generateDocx(data) {
  try {
    console.log('Génération du document Word...');

    const sections = [];

    // EN-TÊTE LOGO HIGHFI
    sections.push(
      new Paragraph({
        text: 'HIGHFI',
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
        border: {
          bottom: {
            color: 'DC2626',
            space: 1,
            style: BorderStyle.SINGLE,
            size: 24,
          },
        },
      })
    );

    // SECTION IDENTITÉ
    sections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: data.identite.initiales,
            bold: true,
            size: 56,
            color: '991B1B',
          }),
        ],
        spacing: { before: 200, after: 100 },
        shading: { fill: 'f8fafc' },
        border: {
          left: {
            color: 'DC2626',
            space: 1,
            style: BorderStyle.SINGLE,
            size: 48,
          },
        },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: data.identite.titre,
            bold: true,
            size: 32,
          }),
        ],
        spacing: { after: 50 },
        shading: { fill: 'f8fafc' },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `${data.identite.annees_experience} ans d'expérience`,
            size: 24,
            color: 'DC2626',
            bold: true,
          }),
        ],
        spacing: { after: 300 },
        shading: { fill: 'f8fafc' },
      })
    );

    // FORMATIONS ET CERTIFICATIONS
    if (data.formations && data.formations.length > 0) {
      sections.push(
        new Paragraph({
          text: 'FORMATIONS ET CERTIFICATIONS',
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 150 },
          border: {
            bottom: {
              color: 'DC2626',
              space: 1,
              style: BorderStyle.SINGLE,
              size: 12,
            },
          },
        })
      );

      data.formations.forEach(formation => {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: formation.intitule, bold: true }),
            ],
            spacing: { after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: formation.ecole, italics: true, color: 'DC2626' }),
            ],
            spacing: { after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: formation.annee, size: 18, color: '666666' }),
            ],
            spacing: { after: 150 },
          })
        );
      });
    }

    // COMPÉTENCES
    sections.push(
      new Paragraph({
        text: 'COMPÉTENCES',
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 150 },
        border: {
          bottom: {
            color: 'DC2626',
            space: 1,
            style: BorderStyle.SINGLE,
            size: 12,
          },
        },
      })
    );

    // Compétences Techniques
    sections.push(
      new Paragraph({
        text: 'Compétences Techniques',
        bold: true,
        spacing: { before: 100, after: 100 },
      })
    );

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

    categories.forEach(cat => {
      if (data.competences.techniques[cat] && data.competences.techniques[cat].length > 0) {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${cat}: `, bold: true, color: '991B1B' }),
              new TextRun({ text: data.competences.techniques[cat].join(', ') }),
            ],
            spacing: { after: 100 },
          })
        );
      }
    });

    // Compétences Fonctionnelles
    if (data.competences.fonctionnelles && data.competences.fonctionnelles.length > 0) {
      sections.push(
        new Paragraph({
          text: 'Compétences Fonctionnelles',
          bold: true,
          spacing: { before: 150, after: 100 },
        })
      );

      data.competences.fonctionnelles.forEach(comp => {
        sections.push(
          new Paragraph({
            text: `• ${comp}`,
            spacing: { after: 50 },
          })
        );
      });
    }

    // LANGUES
    if (data.langues && data.langues.length > 0) {
      sections.push(
        new Paragraph({
          text: 'LANGUES',
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 150 },
          border: {
            bottom: {
              color: 'DC2626',
              space: 1,
              style: BorderStyle.SINGLE,
              size: 12,
            },
          },
        })
      );

      data.langues.forEach(langue => {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: langue.langue, bold: true }),
              new TextRun({ text: ` - ${langue.niveau}`, color: '666666' }),
            ],
            spacing: { after: 100 },
          })
        );
      });
    }

    // EXPÉRIENCES PROFESSIONNELLES
    if (data.experiences && data.experiences.length > 0) {
      sections.push(
        new Paragraph({
          text: 'EXPÉRIENCES PROFESSIONNELLES',
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 150 },
          border: {
            bottom: {
              color: 'DC2626',
              space: 1,
              style: BorderStyle.SINGLE,
              size: 12,
            },
          },
        })
      );

      data.experiences.forEach(exp => {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: exp.periode, bold: true, color: 'DC2626' }),
            ],
            spacing: { before: 150, after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: exp.client, bold: true, size: 24, color: '991B1B' }),
            ],
            spacing: { after: 50 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: exp.poste, bold: true }),
            ],
            spacing: { after: 100 },
          })
        );

        if (exp.contexte) {
          sections.push(
            new Paragraph({
              children: [
                new TextRun({ text: exp.contexte, italics: true, color: '333333' }),
              ],
              spacing: { after: 100 },
              shading: { fill: 'f8fafc' },
            })
          );
        }

        if (exp.responsabilites && exp.responsabilites.length > 0) {
          sections.push(
            new Paragraph({
              children: [
                new TextRun({ text: 'Responsabilités :', bold: true, color: '991B1B' }),
              ],
              spacing: { before: 100, after: 50 },
            })
          );

          exp.responsabilites.forEach(resp => {
            sections.push(
              new Paragraph({
                text: `• ${resp}`,
                spacing: { after: 50 },
              })
            );
          });
        }

        if (exp.environnement) {
          sections.push(
            new Paragraph({
              children: [
                new TextRun({ text: 'Environnement technique : ', bold: true, color: '991B1B' }),
                new TextRun({ text: exp.environnement }),
              ],
              spacing: { before: 100, after: 150 },
              shading: { fill: 'f8fafc' },
            })
          );
        }
      });
    }

    // Création du document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: sections,
        },
      ],
    });

    // Génération du buffer
    const buffer = await Packer.toBuffer(doc);
    console.log('Document Word généré avec succès');

    return buffer;
  } catch (error) {
    console.error('Erreur lors de la génération du document Word:', error);
    throw new Error(`Erreur de génération DOCX: ${error.message}`);
  }
}

module.exports = generateDocx;
