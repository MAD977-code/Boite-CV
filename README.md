# I Love HIGHFI - Transformateur de CV

Application web professionnelle pour transformer des CV en dossiers de compétences au format HIGHFI.

## Description

Cette application Node.js + Express permet d'uploader un CV (PDF ou Word), de l'analyser avec OpenAI GPT-4, puis de générer un CV reformaté selon le template HIGHFI avec export PDF ou Word.

## Fonctionnalités

- **Upload de CV** : Supporte les formats PDF, .doc et .docx
- **Analyse IA** : Utilise GPT-4 pour extraire et structurer les informations
- **Anonymisation** : Remplace automatiquement les noms par des initiales
- **Classification automatique** : Organise les compétences techniques par catégories
- **Export multiple** : Génération en PDF ou Word selon vos besoins
- **Template HIGHFI** : Design professionnel avec charte graphique HIGHFI
- **Rate Limiting** : Protection contre les abus (10 requêtes / 15 min par IP)
- **Retry automatique** : Système de retry avec backoff exponentiel pour GPT-4
- **Validation stricte** : Validation de la configuration et des données au démarrage
- **Nettoyage automatique** : Suppression automatique des fichiers temporaires

## Structure du projet

```
Boite-CV/
├── server/
│   ├── app.js                          # Serveur Express principal + rate limiting
│   ├── validateConfig.js               # Validation configuration au démarrage
│   ├── parseCvFile.js                  # Extraction texte PDF/Word
│   ├── llm.js                          # Appel OpenAI GPT-4 + retry logic
│   ├── mapToTemplateStructure.js       # Normalisation données
│   ├── generateHtmlFromTemplate.js     # Génération HTML
│   ├── generatePdf.js                  # Génération PDF (Puppeteer-core)
│   ├── generateDocx.js                 # Génération Word
│   └── template.html                   # Template HTML du CV
├── public/
│   ├── index.html                      # Interface utilisateur
│   ├── script.js                       # Logique frontend
│   └── style.css                       # Styles CSS
├── uploads/                            # Fichiers temporaires
├── package.json
├── .env                                # Configuration (non versionné)
├── .gitignore
└── README.md
```

## Installation

### Prérequis

- Node.js >= 18.0.0
- npm
- Une clé API OpenAI

### Étapes d'installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd Boite-CV
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   Créer un fichier `.env` à la racine du projet :
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   ```

4. **Démarrer l'application**
   ```bash
   npm start
   ```

5. **Accéder à l'interface**

   Ouvrir votre navigateur : `http://localhost:3000`

## Utilisation

1. Accédez à l'interface web
2. Sélectionnez votre fichier CV (PDF ou Word)
3. Choisissez le format de sortie (PDF ou DOCX)
4. Cliquez sur "Transformer le CV"
5. Attendez le traitement (peut prendre 1-2 minutes)
6. Le fichier transformé se télécharge automatiquement

## API

### POST /api/transform

Transforme un CV au format HIGHFI.

**Paramètres (multipart/form-data):**
- `cvFile` (file, required) : Fichier CV (PDF, .doc ou .docx)
- `outputFormat` (string, required) : Format de sortie ("pdf" ou "docx")

**Réponse:**
- Content-Type: application/pdf ou application/vnd.openxmlformats-officedocument.wordprocessingml.document
- Content-Disposition: attachment avec nom de fichier

### GET /api/health

Vérification de l'état de l'API.

**Réponse:**
```json
{
  "status": "OK",
  "message": "I love HIGHFI - API opérationnelle",
  "timestamp": "2025-12-12T14:00:00.000Z"
}
```

## Template HIGHFI

### Design

**Couleurs:**
- Rouge accent : #DC2626
- Bordeaux foncé : #991B1B
- Noir texte : #000000
- Gris clair backgrounds : #f8fafc

**Structure du CV:**
1. EN-TÊTE : Logo HIGHFI
2. IDENTITÉ : Initiales + Titre + Années d'expérience
3. FORMATIONS ET CERTIFICATIONS
4. COMPÉTENCES
   - Techniques (par catégories)
   - Fonctionnelles (liste à puces)
5. LANGUES
6. EXPÉRIENCES PROFESSIONNELLES

### Catégories de compétences techniques

- Langages
- IDE / Outils
- BDD / Gestion
- CI/CD
- API / Testing
- Connexion / Réseaux
- Versioning
- Outils de gestion de projet
- Méthodologie

## Technologies utilisées

- **Backend:** Node.js, Express
- **Upload:** Multer 2.x (version sécurisée)
- **Parsing:** pdf-parse, mammoth
- **IA:** OpenAI GPT-4 (gpt-4o)
- **PDF:** Puppeteer-core + Chrome système
- **Word:** docx
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Sécurité:** express-rate-limit, validation stricte

## Sécurité et Fiabilité

### Mesures de sécurité
- **Validation des fichiers** : Types et tailles (10 MB max)
- **Rate limiting** : 10 requêtes / 15 minutes par IP
- **Validation au démarrage** : Vérification de la clé OpenAI et configuration
- **Échappement HTML** : Prévention des injections XSS
- **Anonymisation** : Protection des données personnelles
- **Nettoyage automatique** : Suppression fichiers > 1h toutes les 30 min

### Améliorations de fiabilité
- **Retry automatique** : 3 tentatives avec backoff exponentiel pour GPT-4
- **Validation stricte** : Validation JSON et structure des données retournées
- **Timeout configuré** : 2 minutes pour les appels GPT-4
- **Gestion d'erreurs** : Messages d'erreur clairs et détaillés
- **Chrome système** : Utilisation de Puppeteer-core avec détection automatique de Chrome
- **Logs détaillés** : Suivi complet du processus de transformation

### Dépendances sécurisées
- ✅ **0 vulnérabilité** connue
- Multer 2.x (correction des failles de Multer 1.x)
- Puppeteer-core (pas de téléchargement automatique de Chrome)
- Dépendances à jour (Express 4.21+, OpenAI 4.73+)

## Règles GPT-4

L'application utilise des règles strictes pour GPT-4 :

- ❌ **INTERDICTION DE MODIFIER LE CONTENU**
- ❌ Ne reformule jamais
- ❌ Ne paraphrase jamais
- ❌ Ne résume jamais
- ✅ Copie exactement le texte tel quel (mot pour mot)
- ✅ Correction orthographe/grammaire uniquement

## Limitations

- Nécessite une connexion internet pour l'API OpenAI
- Le traitement peut prendre 1-2 minutes selon la taille du CV
- Taille maximale des fichiers : 10 MB

## Développement

### Mode développement avec nodemon

```bash
npm install -g nodemon
nodemon server/app.js
```

### Debug

Les logs détaillés sont affichés dans la console du serveur.

## Support

Pour toute question ou problème :
- Vérifier que la clé OpenAI est valide
- Consulter les logs du serveur
- S'assurer que le port 3000 est disponible

## Licence

© 2025 HIGHFI - Tous droits réservés

## Auteur

Développé pour HIGHFI
