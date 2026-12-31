/**
 * MediaSave — Direct Public Media Frontend Logic
 * ----------------------------------------------
 * Handles:
 *  1. Mobile navigation menu
 *  2. Clipboard "Paste Link" button (with manual fallback)
 *  3. Real-time URL validation & direct file detection
 *  4. Honest error messages for restricted social pages & invalid links
 *  5. Live Video / Audio / Image preview
 *  6. Real browser blob download to Downloads (with Open Direct Link fallback)
 *  7. FAQ accordion & About / Contact / Privacy Policy modals
 */

(() => {
  'use strict';

  const config = window.MEDIASAVE_CONFIG;

  // --- DOM References ---
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  const mediaForm = document.getElementById('mediaForm');
  const mediaUrlInput = document.getElementById('mediaUrlInput');
  const clearBtn = document.getElementById('clearBtn');
  const pasteBtn = document.getElementById('pasteBtn');
  const fetchBtn = document.getElementById('fetchBtn');
  const fetchBtnLabel = document.getElementById('fetchBtnLabel');
  const btnSpinner = fetchBtn.querySelector('.btn-spinner');
  const btnArrow = fetchBtn.querySelector('.btn-arrow');

  const detectedBadge = document.getElementById('detectedBadge');
  const detectedPlatformText = document.getElementById('detectedPlatformText');

  const statusMessage = document.getElementById('statusMessage');
  const statusIcon = document.getElementById('statusIcon');
  const statusText = document.getElementById('statusText');

  const sampleFileBtn = document.getElementById('sampleFileBtn');

  const emptyState = document.getElementById('emptyState');
  const loadingState = document.getElementById('loadingState');
  const loadingSubtitle = document.getElementById('loadingSubtitle');
  const resultState = document.getElementById('resultState');

  const previewThumbnail = document.getElementById('previewThumbnail');
  const previewVideo = document.getElementById('previewVideo');
  const previewAudioWrap = document.getElementById('previewAudioWrap');
  const previewAudio = document.getElementById('previewAudio');
  const previewPlatformPill = document.getElementById('previewPlatformPill');
  const previewHost = document.getElementById('previewHost');
  const previewTitle = document.getElementById('previewTitle');
  const previewAuthor = document.getElementById('previewAuthor');
  const previewNote = document.getElementById('previewNote');
  const previewUrlText = document.getElementById('previewUrlText');
  const downloadOptionsList = document.getElementById('downloadOptionsList');

  const faqButtons = document.querySelectorAll('.faq-question');

  const appToast = document.getElementById('appToast');
  const toastMessage = document.getElementById('toastMessage');
  const toastClose = document.getElementById('toastClose');

  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');
  const currentYearEl = document.getElementById('currentYear');

  let activeFetchTimer = null;
  let toastTimer = null;

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // --- SVG Status Icons ---
  const ICONS = {
    error: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 8V12.5M12 16H12.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    success: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M8.5 12.2L10.8 14.5L15.8 9.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M12 11V16M12 8H12.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
  };

  // --- Helper: Normalize & Parse URL ---
  function parseMediaUrl(rawValue) {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return { ok: false, reason: 'empty' };
    }

    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

    let parsed;
    try {
      parsed = new URL(withProtocol);
    } catch {
      return { ok: false, reason: 'invalid' };
    }

    if (!parsed.hostname.includes('.') || /\s/.test(trimmed)) {
      return { ok: false, reason: 'invalid' };
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, reason: 'invalid' };
    }

    return { ok: true, url: parsed, formatted: parsed.href };
  }

  // --- Helper: Check if URL belongs to a restricted social platform ---
  function findRestrictedPlatform(hostname) {
    const host = hostname.toLowerCase();
    const list = config.restrictedPlatforms || [];
    return (
      list.find((platform) =>
        platform.hostnames.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
      ) || null
    );
  }

  // --- Helper: Detect Direct Public Media File URL ---
  function detectDirectMedia(parsedUrl) {
    const pathname = parsedUrl.pathname.toLowerCase();
    const extGroups = config.directMediaExtensions || {};

    for (const [kind, extensions] of Object.entries(extGroups)) {
      const matchedExt = extensions.find((ext) => pathname.endsWith(ext));
      if (matchedExt) {
        return {
          kind,
          ext: matchedExt.replace('.', '').toUpperCase(),
          label: `${matchedExt.replace('.', '').toUpperCase()} ${kind.charAt(0).toUpperCase()}${kind.slice(1)}`
        };
      }
    }

    return null;
  }

  function extractFileName(parsedUrl, fallbackExt) {
    const lastPart = parsedUrl.pathname.split('/').filter(Boolean).pop();
    if (lastPart) {
      return decodeURIComponent(lastPart);
    }
    return `mediasave-file.${(fallbackExt || 'mp4').toLowerCase()}`;
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function resetLivePlayers() {
    previewVideo.pause();
    previewVideo.removeAttribute('src');
    previewVideo.onerror = null;
    previewVideo.load();
    previewVideo.hidden = true;

    previewAudio.pause();
    previewAudio.removeAttribute('src');
    previewAudio.onerror = null;
    previewAudio.load();
    previewAudioWrap.hidden = true;

    previewThumbnail.onerror = null;
    previewThumbnail.removeAttribute('src');
    previewThumbnail.hidden = true;
  }

  // --- Helper: Status Message ---
  function showStatus(type, message) {
    statusMessage.dataset.type = type;
    statusIcon.innerHTML = ICONS[type] || ICONS.info;
    statusText.textContent = message;
    statusMessage.hidden = false;
  }

  function hideStatus() {
    statusMessage.hidden = true;
    statusText.textContent = '';
  }

  // --- Helper: Toast Notification ---
  function showToast(message) {
    clearTimeout(toastTimer);
    toastMessage.textContent = message;
    appToast.hidden = false;
    toastTimer = setTimeout(() => {
      appToast.hidden = true;
    }, 5000);
  }

  toastClose.addEventListener('click', () => {
    clearTimeout(toastTimer);
    appToast.hidden = true;
  });

  // --- Helper: Live Detection Badge ---
  function updateLiveDetection() {
    const value = mediaUrlInput.value;
    clearBtn.hidden = value.length === 0;
    if (sampleFileBtn) sampleFileBtn.classList.remove('is-active');

    const parsed = parseMediaUrl(value);
    if (!parsed.ok) {
      detectedBadge.hidden = true;
      detectedBadge.removeAttribute('data-platform');
      return null;
    }

    const directMedia = detectDirectMedia(parsed.url);
    if (directMedia) {
      detectedBadge.dataset.platform = 'direct';
      detectedPlatformText.textContent = directMedia.label;
      detectedBadge.hidden = false;
      if (sampleFileBtn) sampleFileBtn.classList.add('is-active');
      return { type: 'direct', directMedia };
    }

    detectedBadge.hidden = true;
    detectedBadge.removeAttribute('data-platform');
    return null;
  }

  // --- Helper: Toggle Loading State ---
  function setLoading(isLoading) {
    fetchBtn.disabled = isLoading;
    pasteBtn.disabled = isLoading;
    btnSpinner.hidden = !isLoading;
    btnArrow.hidden = isLoading;
    fetchBtnLabel.textContent = isLoading ? 'Fetching...' : 'Fetch Media';
  }

  // --- Helper: Real File Download ---
  async function downloadDirectFile(url, fileName, buttonEl, openLinkEl, saveNoteEl) {
    const labelSpan = buttonEl.querySelector('span');
    const originalText = labelSpan ? labelSpan.textContent : 'Download File';

    buttonEl.disabled = true;
    if (labelSpan) labelSpan.textContent = 'Downloading...';

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const sizeText = formatFileSize(blob.size);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
      showToast(
        sizeText
          ? `Downloaded: ${fileName} (${sizeText}). Check File Manager → Downloads.`
          : `Downloaded: ${fileName}. Check File Manager → Downloads.`
      );
      if (saveNoteEl) {
        saveNoteEl.classList.remove('is-cors');
        saveNoteEl.innerHTML =
          '<strong>Download started!</strong> Open your phone’s <strong>File Manager → Downloads</strong> folder to find the file.';
      }
    } catch {
      if (openLinkEl) {
        openLinkEl.classList.add('option-btn-highlight');
        openLinkEl.focus();
      }
      if (saveNoteEl) {
        saveNoteEl.classList.add('is-cors');
        saveNoteEl.innerHTML =
          '<strong>Auto-download was blocked by the remote server.</strong> Tap <strong>Open Direct Link</strong> above, then long-press the media (or tap Chrome <strong>⋮ → Download</strong>) to save it into <strong>Downloads</strong>.';
      }
      showToast(
        `Remote server blocked auto-download for ${fileName}. Tap "Open Direct Link" to save it from Chrome.`
      );
    } finally {
      buttonEl.disabled = false;
      if (labelSpan) labelSpan.textContent = originalText;
    }
  }

  // --- Helper: Render Real Direct Media Preview ---
  function renderDirectMediaPreview(directMedia, parsedUrl) {
    resetLivePlayers();

    const fileName = extractFileName(parsedUrl, directMedia.ext);

    const handleMediaError = () => {
      previewNote.textContent =
        'Could not load an inline preview for this link (it may be broken, private, or block embedding). You can still try Open Direct Link below.';
    };

    if (directMedia.kind === 'video') {
      previewVideo.onerror = handleMediaError;
      previewVideo.src = parsedUrl.href;
      previewVideo.hidden = false;
    } else if (directMedia.kind === 'audio') {
      previewAudio.onerror = handleMediaError;
      previewAudio.src = parsedUrl.href;
      previewAudioWrap.hidden = false;
    } else {
      previewThumbnail.onerror = handleMediaError;
      previewThumbnail.src = parsedUrl.href;
      previewThumbnail.alt = `Preview of ${fileName}`;
      previewThumbnail.hidden = false;
    }

    previewPlatformPill.textContent = directMedia.label;
    previewPlatformPill.dataset.platform = 'direct';
    previewHost.textContent = parsedUrl.hostname.replace(/^www\./i, '');

    previewTitle.textContent = fileName;
    previewAuthor.textContent = `${directMedia.ext} public media file`;
    previewNote.textContent =
      'Loaded straight from your file URL in the browser. Tap Download File below to save it to your device.';
    previewUrlText.textContent = parsedUrl.href;

    downloadOptionsList.innerHTML = '';

    const row = document.createElement('div');
    row.className = 'option-row';

    const meta = document.createElement('div');
    meta.className = 'option-meta';

    const badge = document.createElement('span');
    badge.className = `option-format-badge${directMedia.kind === 'audio' ? ' is-audio' : ''}`;
    badge.textContent = directMedia.ext;

    const info = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'option-title';
    title.textContent = `Original ${directMedia.kind.toUpperCase()} File`;

    const subtitle = document.createElement('p');
    subtitle.className = 'option-subtitle';
    subtitle.textContent = fileName;

    info.appendChild(title);
    info.appendChild(subtitle);
    meta.appendChild(badge);
    meta.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'option-actions';

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.className = 'option-btn option-btn-primary';
    downloadBtn.id = 'directDownloadBtn';
    downloadBtn.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4V15M12 15L7.5 10.5M12 15L16.5 10.5M5 19H19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Download File</span>
    `;

    const openLink = document.createElement('a');
    openLink.className = 'option-btn';
    openLink.id = 'openDirectLinkBtn';
    openLink.href = parsedUrl.href;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.download = fileName;
    openLink.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 4H20V10M20 4L10 14M18 14V18C18 19.1046 17.1046 20 16 20H6C4.89543 20 4 19.1046 4 18V8C4 6.89543 4.89543 6 6 6H10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Open Direct Link</span>
    `;

    const saveNote = document.createElement('p');
    saveNote.className = 'mobile-save-note';
    saveNote.innerHTML =
      '<strong>Mobile tip:</strong> After tapping <strong>Download File</strong>, check <strong>File Manager → Downloads</strong>. If the remote server blocks auto-download, tap <strong>Open Direct Link</strong> and use long-press or Chrome <strong>⋮ → Download</strong>.';

    downloadBtn.addEventListener('click', () => {
      downloadDirectFile(parsedUrl.href, fileName, downloadBtn, openLink, saveNote);
    });

    actions.appendChild(downloadBtn);
    actions.appendChild(openLink);
    row.appendChild(meta);
    row.appendChild(actions);
    downloadOptionsList.appendChild(row);
    downloadOptionsList.appendChild(saveNote);

    emptyState.hidden = true;
    loadingState.hidden = true;
    resultState.hidden = false;
  }

  // --- Event: Input typing & clear ---
  mediaUrlInput.addEventListener('input', () => {
    updateLiveDetection();
    if (!statusMessage.hidden) {
      hideStatus();
    }
  });

  clearBtn.addEventListener('click', () => {
    clearTimeout(activeFetchTimer);
    setLoading(false);
    resetLivePlayers();
    mediaUrlInput.value = '';
    updateLiveDetection();
    hideStatus();
    loadingState.hidden = true;
    resultState.hidden = true;
    emptyState.hidden = false;
    mediaUrlInput.focus();
  });

  // --- Event: Paste Link Button ---
  pasteBtn.addEventListener('click', async () => {
    hideStatus();

    if (!navigator.clipboard || !navigator.clipboard.readText) {
      mediaUrlInput.focus();
      showStatus(
        'info',
        'Automatic clipboard reading is unavailable in this browser. Please press Ctrl+V (or long-press Paste) inside the input box.'
      );
      return;
    }

    try {
      const clipboardText = await navigator.clipboard.readText();
      const cleaned = clipboardText.trim();

      if (!cleaned) {
        showStatus('info', 'Your clipboard is empty. Copy a direct media file link first, then tap Paste Link.');
        mediaUrlInput.focus();
        return;
      }

      mediaUrlInput.value = cleaned;
      const detected = updateLiveDetection();
      const parsed = parseMediaUrl(cleaned);

      if (!parsed.ok) {
        showStatus(
          'error',
          'That clipboard text does not look like a valid URL. Paste a direct .mp4, .mp3, .jpg, or .png link.'
        );
      } else if (detected && detected.type === 'direct') {
        showStatus(
          'success',
          `${detected.directMedia.label} link pasted! Tap "Fetch Media" to preview and download.`
        );
      } else {
        const restricted = findRestrictedPlatform(parsed.url.hostname);
        if (restricted) {
          showStatus(
            'error',
            `${restricted.name} page links cannot be downloaded directly in the browser without an authorized official API. Please paste a direct file URL (.mp4, .mp3, .jpg, .png).`
          );
        } else {
          showStatus(
            'error',
            `That link does not end with a supported media extension (.mp4, .webm, .mp3, .wav, .jpg, .png, etc.).`
          );
        }
      }

      mediaUrlInput.focus();
    } catch {
      mediaUrlInput.focus();
      showStatus(
        'info',
        'Clipboard permission was blocked. Please paste your link manually using Ctrl+V (or long-press Paste on mobile).'
      );
    }
  });

  // --- Event: Try Sample File Button (Real downloadable file) ---
  if (sampleFileBtn) {
    sampleFileBtn.addEventListener('click', () => {
      const sampleUrl = new URL(config.directSamplePath, window.location.href).href;
      mediaUrlInput.value = sampleUrl;
      updateLiveDetection();
      showStatus(
        'success',
        'Sample image file loaded. Tap "Fetch Media" to preview and save it to your Downloads folder.'
      );
      mediaUrlInput.focus();
    });
  }

  // --- Event: Form Submit ("Fetch Media") ---
  mediaForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(activeFetchTimer);
    hideStatus();

    const parsed = parseMediaUrl(mediaUrlInput.value);

    if (!parsed.ok) {
      resetLivePlayers();
      resultState.hidden = true;
      loadingState.hidden = true;
      emptyState.hidden = false;

      if (parsed.reason === 'empty') {
        showStatus('error', 'Please enter or paste a direct media file link first.');
      } else {
        showStatus(
          'error',
          'Invalid URL format. Please enter a valid direct link like https://example.com/video.mp4.'
        );
      }
      mediaUrlInput.focus();
      return;
    }

    const restricted = findRestrictedPlatform(parsed.url.hostname);
    if (restricted) {
      resetLivePlayers();
      resultState.hidden = true;
      loadingState.hidden = true;
      emptyState.hidden = false;
      showStatus(
        'error',
        `${restricted.name} links cannot be downloaded directly in the browser without an authorized official API. Please paste a direct public file URL (.mp4, .webm, .mp3, .jpg, .png).`
      );
      return;
    }

    const directMedia = detectDirectMedia(parsed.url);
    if (!directMedia) {
      resetLivePlayers();
      resultState.hidden = true;
      loadingState.hidden = true;
      emptyState.hidden = false;
      showStatus(
        'error',
        `Unsupported link (${parsed.url.hostname}). Paste a direct media file URL ending in .mp4, .webm, .mp3, .wav, .jpg, .png, or .webp.`
      );
      return;
    }

    mediaUrlInput.value = parsed.formatted;
    updateLiveDetection();
    setLoading(true);

    emptyState.hidden = true;
    resultState.hidden = true;
    loadingSubtitle.textContent = `Loading ${directMedia.label} preview…`;
    loadingState.hidden = false;

    if (window.innerWidth < 768) {
      loadingState.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    activeFetchTimer = setTimeout(() => {
      setLoading(false);
      renderDirectMediaPreview(directMedia, parsed.url);
      showStatus(
        'success',
        `${directMedia.label} ready! Preview it below and tap "Download File" to save it.`
      );
    }, config.fetchTransitionMs);
  });

  // --- Mobile Navigation Toggle ---
  function closeMobileNav() {
    mobileNav.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  mobileNav.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', closeMobileNav);
  });

  // --- FAQ Accordion ---
  faqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const panelId = btn.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);

      faqButtons.forEach((otherBtn) => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(otherBtn.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      btn.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  });

  // --- Accessible Modals ---
  let activeModal = null;
  let lastFocusedTrigger = null;

  function openModal(modalId, triggerEl) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    lastFocusedTrigger = triggerEl || document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.style.overflow = '';
    activeModal = null;
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.openModal, btn);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeModal();
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) {
      closeModal();
    }
  });

  // --- Contact Form Validation ---
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !message) {
      contactFeedback.classList.remove('is-success');
      contactFeedback.textContent = 'Please fill in your name, email, and message.';
      contactFeedback.hidden = false;
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactFeedback.classList.remove('is-success');
      contactFeedback.textContent = 'Please enter a valid email address.';
      contactFeedback.hidden = false;
      return;
    }

    contactFeedback.classList.add('is-success');
    contactFeedback.textContent = `Thanks, ${name}! Your message was validated locally (no email backend is connected yet).`;
    contactFeedback.hidden = false;
    contactForm.reset();
  });
})();
