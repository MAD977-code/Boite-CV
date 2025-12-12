// Configuration API
const API_URL = '/api/transform';

// Éléments DOM
const uploadForm = document.getElementById('uploadForm');
const cvFileInput = document.getElementById('cvFile');
const fileLabel = document.getElementById('fileLabel');
const fileInfo = document.getElementById('fileInfo');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const btnLoader = document.getElementById('btnLoader');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const messageSection = document.getElementById('messageSection');

// État de l'application
let selectedFile = null;

// Event Listeners
cvFileInput.addEventListener('change', handleFileSelect);
uploadForm.addEventListener('submit', handleFormSubmit);

// Gestion de la sélection de fichier
function handleFileSelect(event) {
  selectedFile = event.target.files[0];

  if (selectedFile) {
    // Validation du fichier
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    const maxSize = 10 * 1024 * 1024; // 10 MB

    if (!validTypes.includes(selectedFile.type)) {
      showMessage('Type de fichier non supporté. Utilisez PDF ou Word (.doc, .docx)', 'error');
      cvFileInput.value = '';
      selectedFile = null;
      return;
    }

    if (selectedFile.size > maxSize) {
      showMessage('Fichier trop volumineux. Maximum 10 MB', 'error');
      cvFileInput.value = '';
      selectedFile = null;
      return;
    }

    // Affichage des informations du fichier
    fileLabel.textContent = selectedFile.name;
    fileInfo.innerHTML = `
      <strong>Fichier sélectionné :</strong> ${selectedFile.name}<br>
      <strong>Taille :</strong> ${formatFileSize(selectedFile.size)}<br>
      <strong>Type :</strong> ${getFileTypeLabel(selectedFile.type)}
    `;
    fileInfo.classList.add('show');
  }
}

// Gestion de la soumission du formulaire
async function handleFormSubmit(event) {
  event.preventDefault();

  if (!selectedFile) {
    showMessage('Veuillez sélectionner un fichier CV', 'error');
    return;
  }

  // Récupération du format de sortie
  const outputFormat = document.querySelector('input[name="outputFormat"]:checked').value;

  // Préparation des données
  const formData = new FormData();
  formData.append('cvFile', selectedFile);
  formData.append('outputFormat', outputFormat);

  // Désactivation du bouton et affichage du loader
  submitBtn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'block';

  // Affichage de la barre de progression
  progressSection.style.display = 'block';
  messageSection.innerHTML = '';

  try {
    // Simulation de progression
    let progress = 0;
    const progressInterval = setInterval(() => {
      if (progress < 90) {
        progress += Math.random() * 15;
        if (progress > 90) progress = 90;
        updateProgress(progress, getProgressMessage(progress));
      }
    }, 800);

    // Envoi de la requête
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
    });

    clearInterval(progressInterval);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.details || errorData.error || 'Erreur lors de la transformation');
    }

    // Téléchargement du fichier
    updateProgress(100, 'Téléchargement en cours...');

    const blob = await response.blob();
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = `HIGHFI_CV.${outputFormat}`;

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
      if (filenameMatch) {
        filename = filenameMatch[1].replace(/"/g, '');
      }
    }

    // Création du lien de téléchargement
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    // Affichage du message de succès
    showMessage(`✅ CV transformé avec succès ! Le fichier "${filename}" a été téléchargé.`, 'success');

    // Réinitialisation du formulaire
    setTimeout(() => {
      resetForm();
    }, 3000);

  } catch (error) {
    console.error('Erreur:', error);
    showMessage(`❌ Erreur : ${error.message}`, 'error');
    progressSection.style.display = 'none';
  } finally {
    // Réactivation du bouton
    submitBtn.disabled = false;
    btnText.style.display = 'block';
    btnLoader.style.display = 'none';
  }
}

// Mise à jour de la progression
function updateProgress(percent, message) {
  progressFill.style.width = `${percent}%`;
  progressText.textContent = message;
}

// Messages de progression
function getProgressMessage(percent) {
  if (percent < 20) return '📄 Extraction du texte du CV...';
  if (percent < 40) return '🤖 Analyse avec GPT-4...';
  if (percent < 60) return '🔄 Normalisation des données...';
  if (percent < 80) return '🎨 Génération du template HIGHFI...';
  if (percent < 95) return '📝 Création du fichier final...';
  return '✨ Finalisation...';
}

// Affichage des messages
function showMessage(message, type = 'success') {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message message-${type}`;
  messageDiv.textContent = message;

  messageSection.innerHTML = '';
  messageSection.appendChild(messageDiv);

  // Auto-suppression après 10 secondes pour les messages de succès
  if (type === 'success') {
    setTimeout(() => {
      messageDiv.remove();
    }, 10000);
  }
}

// Réinitialisation du formulaire
function resetForm() {
  uploadForm.reset();
  selectedFile = null;
  fileLabel.textContent = 'Choisir un fichier CV (PDF ou Word)';
  fileInfo.classList.remove('show');
  fileInfo.innerHTML = '';
  progressSection.style.display = 'none';
  progressFill.style.width = '0%';
}

// Formatage de la taille du fichier
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Label du type de fichier
function getFileTypeLabel(mimeType) {
  const types = {
    'application/pdf': 'PDF',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word (.docx)',
    'application/msword': 'Word (.doc)'
  };
  return types[mimeType] || 'Inconnu';
}

// Drag & Drop (bonus)
const fileLabel_element = document.querySelector('.file-label');

fileLabel_element.addEventListener('dragover', (e) => {
  e.preventDefault();
  fileLabel_element.style.borderColor = 'var(--color-primary)';
  fileLabel_element.style.background = 'white';
});

fileLabel_element.addEventListener('dragleave', (e) => {
  e.preventDefault();
  fileLabel_element.style.borderColor = 'var(--color-gray-300)';
  fileLabel_element.style.background = 'var(--color-gray-50)';
});

fileLabel_element.addEventListener('drop', (e) => {
  e.preventDefault();
  fileLabel_element.style.borderColor = 'var(--color-gray-300)';
  fileLabel_element.style.background = 'var(--color-gray-50)';

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    cvFileInput.files = files;
    handleFileSelect({ target: cvFileInput });
  }
});

// Log de démarrage
console.log('🚀 I Love HIGHFI - Application chargée');
