// script.js
window.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  const container = document.getElementById('cards-container');
  if (!container) return;

  const basePath = container.dataset.base || '';
  const photosAttr = container.dataset.photos || '';
  const scrollStep = Number(container.dataset.scrollStep) || 400;
  const bottomOverlap = Number(container.dataset.bottomOverlap) || 18;

  const fotos = photosAttr
    .split(',')
    .map(name => name.trim())
    .filter(Boolean);

  if (!fotos.length) return;

  const imageReadyPromises = [];

  fotos.forEach((fileName, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'card-wrapper';

    const contents = document.createElement('div');
    contents.className = 'card-contents polaroid';

    const img = document.createElement('img');
    img.src = basePath + fileName;
    img.alt = `Foto ${index + 1}`;

    const imageReady = new Promise(resolve => {
      if (img.complete) {
        resolve();
        return;
      }
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    });

    imageReadyPromises.push(imageReady);

    contents.appendChild(img);
    wrapper.appendChild(contents);
    container.appendChild(wrapper);
  });

  const cards = gsap.utils.toArray('#cards-container .card-wrapper');
  if (!cards.length) return;

  let timeline = null;
  let resizeRaf = null;

  const getLayoutWidth = (el) => {
    return el?.clientWidth || el?.offsetWidth || el?.scrollWidth || 0;
  };

  const getLayoutHeight = (el) => {
    return el?.offsetHeight || el?.clientHeight || el?.scrollHeight || 0;
  };

  const buildAlbum = () => {
    if (timeline) {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      timeline = null;
    }

    gsap.killTweensOf(cards);
    gsap.set(cards, {
      clearProps: 'xPercent,yPercent,y,rotation,opacity,transformOrigin'
    });

    cards.forEach((card, i) => {
      card.style.zIndex = i + 1;
    });

    const containerWidth = getLayoutWidth(container) || window.innerWidth || 0;
    const cardWidth = Math.round(Math.max(280, containerWidth * 0.80));

    container.style.setProperty('--album-card-width', `${cardWidth}px`);

    const firstCard = cards[0].querySelector('.card-contents');
    const cardHeight = getLayoutHeight(firstCard);

    const step = Math.round(Math.max(54, Math.min(cardHeight * 0.20, 96)));
    const compactOffset = step * Math.max(cards.length - 1, 0);
    const finalVisibleHeight = Math.max(cardHeight, 0) + compactOffset + 24;
    const scrollDistance = Math.max(cards.length * scrollStep, cards.length * step * 3);

    container.style.setProperty('--album-visible-height', `${Math.round(finalVisibleHeight)}px`);
    container.style.setProperty('--album-offset-bottom', `${-compactOffset}px`);
    container.style.setProperty('--album-bottom-overlap', `${bottomOverlap}px`);

    timeline = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top 90%',
        end: `+=${Math.round(scrollDistance)}`,
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    cards.forEach((card, index) => {
      const finalY = index * -step;
      const finalRotation = gsap.utils.random(-5, 5);
      const entraDesdeDerecha = index % 2 !== 0;

      const fromConfig = entraDesdeDerecha
        ? {
            xPercent: 40,
            yPercent: 25,
            rotation: 25,
            transformOrigin: 'bottom right',
            opacity: 1,
            y: 0
          }
        : {
            xPercent: -40,
            yPercent: 25,
            rotation: -25,
            transformOrigin: 'bottom left',
            opacity: 1,
            y: 0
          };

      gsap.set(card, fromConfig);

      timeline.to(
        card,
        {
          xPercent: 0,
          yPercent: 0,
          rotation: finalRotation,
          opacity: 1,
          y: finalY,
          duration: 2.5,
          ease: 'power3.out'
        },
        index
      );
    });

    ScrollTrigger.refresh();
  };

  Promise.all(imageReadyPromises).then(buildAlbum);

  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(buildAlbum);
  });
});
