/* ==========================================================================
   CONFIGURACIÓN DEL EVENTO
   Actualizá estas constantes con los datos reales antes de publicar.
   ========================================================================== */
const EVENT_DATE_ISO = '2027-11-14T19:00:00-03:00'; // Formato ISO con zona horaria (-03:00 Argentina)
const RSVP_SCRIPT_URL = 'https://script.google.com/macros/s/REEMPLAZAR_CON_TU_ID/exec';
const WHATSAPP_FALLBACK_URL = 'https://wa.me/54911XXXXXXXX?text=Hola%2C%20tuve%20un%20inconveniente%20para%20confirmar%20por%20la%20web.%20Mi%20nombre%20es%20';

document.addEventListener('DOMContentLoaded', () => {
  initSlideNavigation();
  initCountdown();
  initGiftModal();
  initRsvpForm();
});

/* ==========================================================================
   1. NAVEGACIÓN POR DIAPOSITIVAS (SWIPE + FLECHAS + PUNTOS + TECLADO)
   ========================================================================== */
function initSlideNavigation() {
  const shell = document.getElementById('invitation-shell');
  const track = document.getElementById('slides-track');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const dots = Array.from(document.querySelectorAll('.slide-dot'));
  const slides = track ? Array.from(track.querySelectorAll('.slide')) : [];

  if (!track || !slides.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    track.scrollTo({
      left: clamped * track.clientWidth,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function updateControls(index) {
    activeIndex = index;
    dots.forEach((dot, i) => {
      const isCurrent = i === index;
      dot.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === slides.length - 1;
    if (shell) shell.classList.toggle('is-last-slide', index === slides.length - 1);
  }

  // Detecta qué diapositiva está visible tras deslizar con el dedo
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = slides.indexOf(entry.target);
            if (idx !== -1) updateControls(idx);
          }
        });
      },
      { root: track, threshold: 0.6 }
    );
    slides.forEach((slide) => observer.observe(slide));
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.getAttribute('data-index'));
      if (!Number.isNaN(targetIndex)) {
        goToSlide(targetIndex);
      }
    });
  });

  // Navegación con flechas del teclado (sin interferir al escribir en el formulario)
  document.addEventListener('keydown', (event) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowRight') {
      goToSlide(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      goToSlide(activeIndex - 1);
    }
  });

  updateControls(0);
}

/* ==========================================================================
   2. CUENTA REGRESIVA EN VIVO
   ========================================================================== */
function initCountdown() {
  const gridEl = document.getElementById('countdown-grid');
  const finishedEl = document.getElementById('countdown-finished');
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');

  if (!gridEl || !finishedEl) return;

  const targetTime = new Date(EVENT_DATE_ISO).getTime();
  if (Number.isNaN(targetTime)) return;

  const pad = (num) => String(num).padStart(2, '0');
  let timerId = null;

  function update() {
    const diff = targetTime - Date.now();

    if (diff <= 0) {
      gridEl.classList.add('hidden');
      finishedEl.classList.remove('hidden');
      if (timerId) clearInterval(timerId);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  update();
  timerId = setInterval(update, 1000);
}

/* ==========================================================================
   3. MODAL DE REGALOS Y COPIA AL PORTAPAPELES
   ========================================================================== */
function initGiftModal() {
  const modal = document.getElementById('gift-modal');
  const openBtn = document.getElementById('open-gift-modal');
  const closeBtn = document.getElementById('close-gift-modal');
  const copyStatus = document.getElementById('copy-status');
  const copyButtons = document.querySelectorAll('.copy-btn');

  if (!modal || !openBtn || !closeBtn) return;

  openBtn.addEventListener('click', () => {
    modal.showModal();
  });

  closeBtn.addEventListener('click', () => {
    modal.close();
  });

  // Cerrar haciendo clic en el backdrop exterior
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;

      const textToCopy = targetEl.textContent.trim();
      const copied = await copyToClipboard(textToCopy);

      if (copied) {
        const originalText = btn.textContent;
        btn.textContent = '¡Copiado!';
        btn.disabled = true;
        if (copyStatus) {
          copyStatus.textContent = `${textToCopy} copiado al portapapeles.`;
        }

        setTimeout(() => {
          btn.textContent = originalText;
          btn.disabled = false;
        }, 1800);
      }
    });
  });
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continúa al fallback si el navegador bloquea la API
    }
  }

  // Fallback compatible con navegadores antiguos o contextos no HTTPS
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  let success = false;
  try {
    success = document.execCommand('copy');
  } catch {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

/* ==========================================================================
   4. FORMULARIO DE CONFIRMACIÓN (RSVP)
   ========================================================================== */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const submitBtn = document.getElementById('rsvp-submit');
  const feedbackEl = document.getElementById('rsvp-feedback');
  const companionsGroup = document.getElementById('companions-group');
  const companionsInput = document.getElementById('rsvp-companions');
  const dietGroup = document.getElementById('diet-group');
  const dietSelect = document.getElementById('rsvp-diet');
  const dietOtherGroup = document.getElementById('diet-other-group');
  const dietOtherInput = document.getElementById('rsvp-diet-other');
  const attendanceRadios = document.querySelectorAll('input[name="asistencia"]');

  if (!form || !submitBtn || !feedbackEl) return;

  // Mostrar u ocultar campos según asistencia
  attendanceRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const attends = radio.value === 'Sí' && radio.checked;
      companionsGroup.classList.toggle('hidden', !attends);
      dietGroup.classList.toggle('hidden', !attends);

      if (!attends) {
        companionsInput.value = '';
        dietSelect.value = 'Ninguna';
        dietOtherGroup.classList.add('hidden');
        dietOtherInput.value = '';
      }
    });
  });

  // Mostrar campo libre si elige "Otra" restricción alimentaria
  dietSelect.addEventListener('change', () => {
    const isOther = dietSelect.value === 'Otra';
    dietOtherGroup.classList.toggle('hidden', !isOther);
    if (!isOther) {
      dietOtherInput.value = '';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFeedback(feedbackEl);

    const nombre = document.getElementById('rsvp-name').value.trim();
    const asistenciaEl = form.querySelector('input[name="asistencia"]:checked');
    const asistencia = asistenciaEl ? asistenciaEl.value : '';

    if (!nombre) {
      showFeedback(feedbackEl, 'Por favor ingresá tu nombre y apellido.', 'error');
      document.getElementById('rsvp-name').focus();
      return;
    }

    if (!asistencia) {
      showFeedback(feedbackEl, 'Por favor indicá si vas a asistir.', 'error');
      return;
    }

    const restriccion =
      dietSelect.value === 'Otra' && dietOtherInput.value.trim()
        ? `Otra: ${dietOtherInput.value.trim()}`
        : dietSelect.value;

    const payload = {
      nombre,
      asistencia,
      acompanantes: companionsInput.value.trim(),
      restriccion: asistencia === 'Sí' ? restriccion : 'No aplica',
      comentarios: document.getElementById('rsvp-comments').value.trim(),
      fechaEnvio: new Date().toISOString(),
    };

    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      // Google Apps Script suele responder mejor con text/plain para evitar preflight CORS
      const response = await fetch(RSVP_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      showFeedback(
        feedbackEl,
        asistencia === 'Sí'
          ? '¡Gracias por confirmar! Nos alegra muchísimo contar con vos.'
          : 'Gracias por avisarnos. Te vamos a extrañar, ¡gracias por tus buenos deseos!',
        'success'
      );
      form.reset();
      companionsGroup.classList.add('hidden');
      dietOtherGroup.classList.add('hidden');
    } catch {
      const waLink = `${WHATSAPP_FALLBACK_URL}${encodeURIComponent(nombre)}`;
      showFeedback(
        feedbackEl,
        `No pudimos registrar tu confirmación en este momento. Por favor <a href="${waLink}" target="_blank" rel="noopener noreferrer">confirmá por WhatsApp haciendo clic acá</a>.`,
        'error',
        true
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });
}

function showFeedback(element, message, type, allowHtml = false) {
  element.className = `form-feedback form-feedback--${type}`;
  if (allowHtml) {
    element.innerHTML = message;
  } else {
    element.textContent = message;
  }
  element.classList.remove('hidden');
}

function clearFeedback(element) {
  element.className = 'form-feedback hidden';
  element.textContent = '';
}
