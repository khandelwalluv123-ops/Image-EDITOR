import { editImageWithGemini } from './services/geminiService';

// --- State Management ---
const state = {
  file: null as File | null,
  base64: null as string | null,
  mimeType: null as string | null,
  isGenerating: false,
  generatedImage: null as string | null,
};

// --- DOM Elements ---
const uploadZone = document.getElementById('upload-zone') as HTMLDivElement;
const fileInput = document.getElementById('file-input') as HTMLInputElement;
const previewContainer = document.getElementById('preview-container') as HTMLDivElement;
const previewImage = document.getElementById('preview-image') as HTMLImageElement;
const replaceBtn = document.getElementById('replace-btn') as HTMLButtonElement;
const clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;
const controlsSection = document.getElementById('controls-section') as HTMLDivElement;
const promptInput = document.getElementById('prompt-input') as HTMLTextAreaElement;
const suggestionsContainer = document.getElementById('suggestions-container') as HTMLDivElement;
const generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
const errorMessage = document.getElementById('error-message') as HTMLDivElement;
const errorText = document.getElementById('error-text') as HTMLSpanElement;
const emptyState = document.getElementById('empty-state') as HTMLDivElement;
const loadingState = document.getElementById('loading-state') as HTMLDivElement;
const resultImageContainer = document.getElementById('result-image-container') as HTMLDivElement;
const resultImage = document.getElementById('result-image') as HTMLImageElement;
const downloadBtn = document.getElementById('download-btn') as HTMLButtonElement;

// --- Constants ---
const SUGGESTED_PROMPTS = [
  "Remove the background and make it white",
  "Add a soft shadow and studio lighting",
  "Place the product on a wooden table",
  "Make it look like a vintage film photo",
  "Add a neon cyberpunk glow effect",
  "Clean up the image and enhance colors"
];

// --- Initialization ---
function init() {
  renderSuggestions();
  setupEventListeners();
}

function renderSuggestions() {
  if (!suggestionsContainer) return;
  suggestionsContainer.innerHTML = '';
  SUGGESTED_PROMPTS.forEach(prompt => {
    const btn = document.createElement('button');
    btn.className = "text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full border border-slate-200 transition-colors text-left";
    btn.textContent = prompt;
    btn.onclick = () => {
      promptInput.value = prompt;
      updateGenerateButton();
    };
    suggestionsContainer.appendChild(btn);
  });
}

function setupEventListeners() {
  // File Upload
  uploadZone?.addEventListener('click', () => fileInput.click());
  replaceBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });
  
  fileInput?.addEventListener('change', handleFileSelect);

  // Drag and Drop
  uploadZone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('border-indigo-500', 'bg-indigo-50');
  });
  uploadZone?.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('border-indigo-500', 'bg-indigo-50');
  });
  uploadZone?.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('border-indigo-500', 'bg-indigo-50');
    if (e.dataTransfer?.files?.[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  });

  // Clear
  clearBtn?.addEventListener('click', resetState);

  // Prompt
  promptInput?.addEventListener('input', updateGenerateButton);

  // Generate
  generateBtn?.addEventListener('click', handleGenerate);

  // Download
  downloadBtn?.addEventListener('click', handleDownload);
}

function handleFileSelect(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files?.[0]) {
    processFile(target.files[0]);
  }
}

function processFile(file: File) {
  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    state.file = file;
    state.base64 = e.target?.result as string;
    state.mimeType = file.type;
    state.generatedImage = null; // Reset result

    updateUIForFileLoaded();
  };
  reader.readAsDataURL(file);
}

function updateUIForFileLoaded() {
  if (!state.base64) return;

  // Update Preview
  previewImage.src = state.base64;
  uploadZone.classList.add('hidden');
  previewContainer.classList.remove('hidden');
  clearBtn.classList.remove('hidden');

  // Enable Controls
  controlsSection.classList.remove('opacity-50', 'pointer-events-none');
  controlsSection.classList.add('opacity-100');
  
  // Reset Result Area
  resetResultArea();
}

function resetState() {
  state.file = null;
  state.base64 = null;
  state.mimeType = null;
  state.generatedImage = null;
  promptInput.value = '';
  fileInput.value = '';

  // Reset UI
  uploadZone.classList.remove('hidden');
  previewContainer.classList.add('hidden');
  clearBtn.classList.add('hidden');
  controlsSection.classList.add('opacity-50', 'pointer-events-none');
  controlsSection.classList.remove('opacity-100');
  
  resetResultArea();
}

function resetResultArea() {
  emptyState.classList.remove('hidden');
  loadingState.classList.add('hidden');
  resultImageContainer.classList.add('hidden');
  downloadBtn.classList.add('hidden');
  hideError();
}

function updateGenerateButton() {
  const hasPrompt = promptInput.value.trim().length > 0;
  const hasImage = !!state.base64;
  
  generateBtn.disabled = !hasPrompt || !hasImage || state.isGenerating;
  generateBtn.textContent = state.isGenerating ? 'Generating...' : 'Generate New Image';
}

async function handleGenerate() {
  const prompt = promptInput.value.trim();
  if (!prompt || !state.base64 || !state.mimeType) return;

  state.isGenerating = true;
  updateGenerateButton();
  hideError();

  // Show loading
  emptyState.classList.add('hidden');
  resultImageContainer.classList.add('hidden');
  loadingState.classList.remove('hidden');

  try {
    const resultUrl = await editImageWithGemini(state.base64, state.mimeType, prompt);
    state.generatedImage = resultUrl;
    showResult(resultUrl);
  } catch (err) {
    console.error(err);
    showError("Failed to generate image. Please try a different prompt.");
    resetResultArea(); // Go back to empty or keep previous? Let's go back to empty/previous
    // If we had a previous image, we lost it in the UI during loading. 
    // Simple approach: just show error and empty state.
  } finally {
    state.isGenerating = false;
    updateGenerateButton();
  }
}

function showResult(url: string) {
  loadingState.classList.add('hidden');
  resultImage.src = url;
  resultImageContainer.classList.remove('hidden');
  downloadBtn.classList.remove('hidden');
}

function showError(msg: string) {
  errorText.textContent = msg;
  errorMessage.classList.remove('hidden');
}

function hideError() {
  errorMessage.classList.add('hidden');
}

function handleDownload() {
  if (!state.generatedImage) return;
  const link = document.createElement('a');
  link.href = state.generatedImage;
  link.download = `edited-image-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Start the app
init();
