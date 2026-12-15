import styles from "./hero.module.css";

// Fixed positions keep the decorative scatter identical on the server and client.
const particles = Array.from({ length: 96 }, (_, index) => ({
  x: (index % 16) * 90 + 12 + ((index * 37 + 19) % 65),
  y: Math.floor(index / 16) * 72 + 8 + ((index * 29 + 11) % 49),
  opacity: 0.45 + ((index * 13) % 50) / 100,
}));

export function HeroBackground() {
  return (
    <div aria-hidden="true" className={styles.background}>
      <div className={styles.grid} />
      <div className={styles.glow} />
      <svg
        className={styles.particles}
        viewBox="0 0 1440 440"
        preserveAspectRatio="xMidYMid slice"
        fill="white"
        focusable="false"
      >
        {particles.map((particle, index) => (
          <circle key={index} cx={particle.x} cy={particle.y} r="1.35" opacity={particle.opacity} />
        ))}
      </svg>
      <div className={styles.curve} />
    </div>
  );
}
