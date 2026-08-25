// iconosImages.js
(() => {

  const SELECTOR = [
    '.icono-inv[data-icono]',
    '.icono-padrinos[data-icono]',
    '.icono-inv-novios[data-icono]',
    '.icono-itinerario[data-icono]',
    '.icono-centro[data-icono]',
    '[data-icono][data-icon-base]'
  ].join(', ');


  const DEFAULT_BASES = {
    'icono-padrinos': './',
    'icono-itinerario': './',
    'icono-centro': './',
    'icono-inv': './',
    'icono-inv-novios': './'
  };


  function normalizeBase(base) {
    if (!base) return '';

    return /\/$/.test(base)
      ? base
      : `${base}/`;
  }


  function resolveBase(el) {

    // Base directamente en el elemento
    const own = el.getAttribute('data-icon-base');

    if (own) {
      return normalizeBase(own);
    }


    // Base de algún padre
    const ancestor = el.parentElement?.closest('[data-icon-base]');

    if (ancestor) {
      return normalizeBase(
        ancestor.getAttribute('data-icon-base')
      );
    }


    // Base del body
    const bodyBase = document.body?.getAttribute(
      'data-icon-base'
    );

    if (bodyBase) {
      return normalizeBase(bodyBase);
    }


    // Base según la clase
    for (const [className, base] of Object.entries(DEFAULT_BASES)) {

      if (el.classList.contains(className)) {
        return normalizeBase(base);
      }

    }


    return '';
  }


  function applyImage(el) {

    if (!(el instanceof Element)) return;


    const iconName = (
      el.getAttribute('data-icono') || ''
    ).trim();


    if (!iconName) return;


    const base = resolveBase(el);

    if (!base) return;


    const imagePath = `${base}${iconName}.png`;


    // Si ya existe la imagen, solo actualiza src
    let img = el.querySelector(':scope > img.icono-img');


    if (!img) {

      img = document.createElement('img');

      img.className = 'icono-img';

      img.alt = '';

      img.draggable = false;

      el.appendChild(img);

    }


    // Solo cambia si la ruta cambió
    if (img.dataset.srcResolved !== imagePath) {

      img.src = imagePath;

      img.dataset.srcResolved = imagePath;

    }


    // Clase para CSS
    el.classList.add('icono-con-imagen');

  }


  function applyImages(root = document) {

    root.querySelectorAll?.(SELECTOR).forEach(
      applyImage
    );


    if (root.matches?.(SELECTOR)) {
      applyImage(root);
    }

  }


  function initObserver() {

    if (
      !('MutationObserver' in window) ||
      !document.body
    ) return;


    const observer = new MutationObserver(
      (mutations) => {

        mutations.forEach((mutation) => {


          // Elementos nuevos
          mutation.addedNodes.forEach((node) => {

            if (node.nodeType === 1) {
              applyImages(node);
            }

          });


          // Si cambia el icono dinámicamente
          if (

            mutation.type === 'attributes' &&

            mutation.target instanceof Element &&

            [
              'data-icono',
              'data-icon-base'
            ].includes(mutation.attributeName)

          ) {

            applyImage(mutation.target);

          }

        });

      }
    );


    observer.observe(document.body, {

      childList: true,

      subtree: true,

      attributes: true,

      attributeFilter: [
        'data-icono',
        'data-icon-base'
      ]

    });

  }


  function init() {

    applyImages(document);

    initObserver();

  }


  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      init,
      { once: true }
    );

  } else {

    init();

  }

})();