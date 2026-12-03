import { useEffect, useRef, useState } from 'react';

const PEOPLE = Array.from({ length: 15 }, (_, index) =>
  `/login-crowd/person-${String((index % 15) + 1).padStart(2, '0')}.svg`,
);

const WALKERS = Array.from({ length: 15 }, (_, index) => makeWalker(index));

function makeWalker(index) {
  const lane = (index * 7) % 20;
  const direction = index % 2 === 0 ? 1 : -1;
  return {
    direction,
    depth: 0.12 + (lane % 7) / 8,
    image: PEOPLE[(index * 7) % PEOPLE.length],
    speed: 0.035 + (index % 5) * 0.009,
    x: ((index * 0.217) % 1.08) - 0.04,
    y: 12 + (lane % 7) * 13,
  };
}

export default function LoginCrowd() {
  const crowdRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setReducedMotion(media.matches);
    updateMotionPreference();
    media.addEventListener('change', updateMotionPreference);
    return () => media.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    const crowd = crowdRef.current;
    if (!crowd) return undefined;

    const walkers = WALKERS.map((walker) => ({ ...walker }));
    const pointer = { current: 0, target: 0 };
    let frame = 0;
    let lastTime = performance.now();
    let panelWidth = crowd.clientWidth;

    walkers.forEach((walker, index) => {
      const person = crowd.children[index];
      if (!person) return;
      person.style.left = '0';
      person.style.transform = `translate3d(${(walker.x * panelWidth).toFixed(1)}px, 0, 0) translate(-50%, -50%)`;
    });
    const resize = () => {
      panelWidth = crowd.clientWidth;
      walkers.forEach((walker, index) => {
        const person = crowd.children[index];
        if (person) person.style.transform = `translate3d(${(walker.x * panelWidth).toFixed(1)}px, 0, 0) translate(-50%, -50%)`;
      });
    };
    if (reducedMotion) {
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
    const movePointer = (event) => {
      const bounds = crowd.getBoundingClientRect();
      pointer.target = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
    };
    const resetPointer = () => {
      pointer.target = 0;
    };

    const animate = (now) => {
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      pointer.current += (pointer.target - pointer.current) * 0.06;

      walkers.forEach((walker, index) => {
        const person = crowd.children[index];
        const figure = person?.firstElementChild;
        if (!person || !figure) return;

        walker.x += walker.direction * walker.speed * delta;
        if (walker.x > 1.06) walker.x = -0.06;
        if (walker.x < -0.06) walker.x = 1.06;

        person.style.transform = `translate3d(${(walker.x * panelWidth).toFixed(1)}px, 0, 0) translate(-50%, -50%)`;
        figure.style.transform = `translate3d(${(-pointer.current * walker.depth * 28).toFixed(1)}px, 0, 0)`;
      });

      frame = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', movePointer, { passive: true });
    window.addEventListener('blur', resetPointer);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', movePointer);
      window.removeEventListener('blur', resetPointer);
    };
  }, [reducedMotion]);

  return (
    <div ref={crowdRef} className="auth-crowd" aria-hidden="true">
      {WALKERS.map((walker, index) => {
        const height = 36 + walker.depth * 50;
        return (
          <span
            key={walker.image}
            className="auth-crowd-person"
            style={{
              top: `${walker.y}%`,
              width: `${(height * 240) / 324}px`,
              height: `${height}px`,
              zIndex: Math.round(walker.y),
              left: `${walker.x * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span className="auth-crowd-person-inner">
              <img src={walker.image} alt="" draggable="false" />
            </span>
          </span>
        );
      })}
    </div>
  );
}
