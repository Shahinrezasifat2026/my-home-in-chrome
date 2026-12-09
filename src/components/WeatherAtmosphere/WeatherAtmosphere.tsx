import React, { useEffect, useRef } from 'react';

export type WeatherScene = 'clear-day' | 'clear-night' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'snow';

export function getWeatherScene(code: number, isDay: boolean): WeatherScene {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (code === 2 || code === 3) return 'cloudy';
  return isDay ? 'clear-day' : 'clear-night';
}

/** Realistic celestial / cloud centerpiece placed right above the clock & date */
export const WeatherHeroEmblem: React.FC<{ scene: WeatherScene }> = ({ scene }) => {
  switch (scene) {
    case 'clear-day':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          {/* Outer solar corona */}
          <div
            className="absolute w-36 h-36 rounded-full blur-2xl opacity-70"
            style={{
              background: 'radial-gradient(circle, rgba(255,183,3,0.65) 0%, rgba(251,133,0,0.28) 45%, transparent 72%)',
            }}
          />
          {/* Inner flare */}
          <div
            className="absolute w-20 h-20 rounded-full blur-md opacity-85"
            style={{
              background: 'radial-gradient(circle, #FFF8DC 0%, #FFB703 55%, rgba(251,133,0,0) 100%)',
            }}
          />
          {/* Realistic Sun sphere */}
          <div
            className="relative w-14 h-14 rounded-full shadow-[0_0_40px_rgba(255,183,3,0.8)]"
            style={{
              background: 'radial-gradient(circle at 38% 35%, #FFFDF2 0%, #FFD166 28%, #FFB703 68%, #FB8500 100%)',
            }}
          />
        </div>
      );

    case 'clear-night':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          {/* Lunar halo */}
          <div
            className="absolute w-32 h-32 rounded-full blur-2xl opacity-45"
            style={{
              background: 'radial-gradient(circle, rgba(142,202,230,0.45) 0%, rgba(33,158,188,0.15) 55%, transparent 75%)',
            }}
          />
          {/* Realistic textured Moon */}
          <svg className="relative w-14 h-14 drop-shadow-[0_0_18px_rgba(142,202,230,0.45)]" viewBox="0 0 64 64">
            <defs>
              <radialGradient id="moonSurface" cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#F8FCFF" />
                <stop offset="45%" stopColor="#D7EEFA" />
                <stop offset="82%" stopColor="#8ECAE6" />
                <stop offset="100%" stopColor="#4A8DAC" />
              </radialGradient>
              <clipPath id="moonClip">
                <circle cx="32" cy="32" r="24" />
              </clipPath>
            </defs>
            <g clipPath="url(#moonClip)">
              <circle cx="32" cy="32" r="24" fill="url(#moonSurface)" />
              {/* Realistic lunar maria & craters */}
              <ellipse cx="24" cy="24" rx="6" ry="4.5" fill="#7AB4CF" opacity="0.35" transform="rotate(-18 24 24)" />
              <ellipse cx="38" cy="22" rx="4.5" ry="3.5" fill="#7AB4CF" opacity="0.28" />
              <circle cx="29" cy="38" r="5" fill="#6BA8C4" opacity="0.3" />
              <circle cx="42" cy="35" r="3" fill="#6BA8C4" opacity="0.32" />
              <circle cx="20" cy="36" r="2.2" fill="#5D99B5" opacity="0.3" />
              <circle cx="35" cy="46" r="2.4" fill="#5D99B5" opacity="0.28" />
              {/* Soft terminator shadow */}
              <path d="M36 8a24 24 0 010 48 18 24 0 000-48z" fill="#023047" opacity="0.22" />
            </g>
          </svg>
        </div>
      );

    case 'cloudy':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          <div
            className="absolute w-36 h-20 rounded-full blur-2xl opacity-45"
            style={{ background: 'radial-gradient(circle, rgba(142,202,230,0.45) 0%, transparent 75%)' }}
          />
          <svg className="relative w-24 h-14 drop-shadow-[0_8px_18px_rgba(2,48,71,0.28)]" viewBox="0 0 96 56">
            <defs>
              <linearGradient id="cloudBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F2FAFF" />
                <stop offset="60%" stopColor="#CBE8F7" />
                <stop offset="100%" stopColor="#8ECAE6" />
              </linearGradient>
              <linearGradient id="cloudBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B8E0F4" />
                <stop offset="100%" stopColor="#65B0D1" />
              </linearGradient>
            </defs>
            {/* Subtle sun peeking */}
            <circle cx="64" cy="20" r="10" fill="#FFB703" opacity="0.85" />
            {/* Back cloud */}
            <path
              d="M24 44h48a11 11 0 002-21.8 14 14 0 00-27-3.4 12 12 0 00-21 7.2A10 10 0 0024 44z"
              fill="url(#cloudBack)"
              opacity="0.7"
            />
            {/* Front volumetric cloud */}
            <path
              d="M20 48h52a10 10 0 001.6-19.8A13 13 0 0048.5 22a11 11 0 00-20 6.5A9.5 9.5 0 0020 48z"
              fill="url(#cloudBody)"
            />
          </svg>
        </div>
      );

    case 'fog':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          <svg className="relative w-24 h-14 drop-shadow-[0_6px_14px_rgba(2,48,71,0.2)]" viewBox="0 0 96 56">
            <defs>
              <linearGradient id="fogCloud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E1F3FC" />
                <stop offset="100%" stopColor="#8ECAE6" />
              </linearGradient>
            </defs>
            <path
              d="M22 36h48a9 9 0 001.5-17.8 12 12 0 00-23-4.2 10 10 0 00-18.5 5.8A8.5 8.5 0 0022 36z"
              fill="url(#fogCloud)"
              opacity="0.9"
            />
            <rect x="16" y="40" width="60" height="3.2" rx="1.6" fill="#8ECAE6" opacity="0.7" />
            <rect x="24" y="46.5" width="48" height="3" rx="1.5" fill="#8ECAE6" opacity="0.45" />
          </svg>
        </div>
      );

    case 'rain':
    case 'storm':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          <svg className="relative w-24 h-16 drop-shadow-[0_10px_22px_rgba(2,48,71,0.45)]" viewBox="0 0 96 64">
            <defs>
              <linearGradient id="rainCloudGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8ECAE6" />
                <stop offset="55%" stopColor="#468FAF" />
                <stop offset="100%" stopColor="#1D5C7A" />
              </linearGradient>
            </defs>
            <path
              d="M20 40h52a10 10 0 001.6-19.8A13 13 0 0048.5 14a11 11 0 00-20 6.5A9.5 9.5 0 0020 40z"
              fill="url(#rainCloudGrad)"
            />
            {scene === 'storm' ? (
              <path d="M47 40l-6 11h6l-3 9 11-13h-6l4-7z" fill="#FFB703" />
            ) : (
              <g stroke="#8ECAE6" strokeWidth="2" strokeLinecap="round" opacity="0.85">
                <line x1="32" y1="45" x2="29" y2="54" />
                <line x1="46" y1="45" x2="43" y2="56" />
                <line x1="60" y1="45" x2="57" y2="54" />
              </g>
            )}
          </svg>
        </div>
      );

    case 'snow':
      return (
        <div className="relative flex items-center justify-center mb-3 pointer-events-none">
          <svg className="relative w-24 h-16 drop-shadow-[0_8px_18px_rgba(2,48,71,0.25)]" viewBox="0 0 96 64">
            <defs>
              <linearGradient id="snowCloudGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#BCE4F7" />
              </linearGradient>
            </defs>
            <path
              d="M20 40h52a10 10 0 001.6-19.8A13 13 0 0048.5 14a11 11 0 00-20 6.5A9.5 9.5 0 0020 40z"
              fill="url(#snowCloudGrad)"
            />
            <circle cx="32" cy="49" r="2.2" fill="#E3F4FC" />
            <circle cx="46" cy="53" r="2.5" fill="#FFFFFF" />
            <circle cx="60" cy="48" r="2.1" fill="#E3F4FC" />
          </svg>
        </div>
      );
  }
};

/** Full-display realistic weather environment (sky, clouds, sunrays, rain, lightning, snow, stars) */
export const WeatherAtmosphere: React.FC<{ scene: WeatherScene }> = ({ scene }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (scene === 'rain' || scene === 'storm') {
      // Multi-depth rain layers + bottom splash ripples + lightning in storm
      const dropCount = scene === 'storm' ? 160 : 110;
      const drops = Array.from({ length: dropCount }, () => {
        const depth = Math.random(); // 0 = far, 1 = near
        return {
          x: Math.random() * (width + 120),
          y: Math.random() * height,
          len: 10 + depth * 20,
          speed: (scene === 'storm' ? 10 : 7.5) + depth * 8,
          wind: -1.6 - depth * 1.4,
          width: 0.7 + depth * 0.9,
          opacity: 0.12 + depth * 0.28,
        };
      });

      const ripples: Array<{ x: number; y: number; r: number; maxR: number; alpha: number }> = [];
      let flashAlpha = 0;
      let boltPoints: Array<{ x: number; y: number }> | null = null;
      let nextFlash = Date.now() + 2600 + Math.random() * 4500;

      const buildBolt = () => {
        const startX = width * (0.2 + Math.random() * 0.6);
        const pts: Array<{ x: number; y: number }> = [{ x: startX, y: 0 }];
        let curX = startX;
        let curY = 0;
        const targetY = height * (0.35 + Math.random() * 0.25);
        while (curY < targetY) {
          curY += 18 + Math.random() * 26;
          curX += (Math.random() - 0.5) * 38;
          pts.push({ x: curX, y: curY });
        }
        return pts;
      };

      const drawRain = () => {
        ctx.clearRect(0, 0, width, height);

        if (scene === 'storm') {
          const now = Date.now();
          if (now > nextFlash) {
            flashAlpha = 0.24;
            boltPoints = buildBolt();
            nextFlash = now + 3800 + Math.random() * 6200;
          }
          if (flashAlpha > 0.006) {
            ctx.fillStyle = `rgba(142, 202, 230, ${flashAlpha * 0.55})`;
            ctx.fillRect(0, 0, width, height);
            if (boltPoints && flashAlpha > 0.08) {
              ctx.save();
              ctx.strokeStyle = `rgba(255, 248, 220, ${Math.min(1, flashAlpha * 4)})`;
              ctx.shadowColor = '#8ECAE6';
              ctx.shadowBlur = 16;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              boltPoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
              ctx.stroke();
              ctx.restore();
            }
            flashAlpha *= 0.87;
          }
        }

        ctx.lineCap = 'round';
        for (const d of drops) {
          ctx.strokeStyle = `rgba(142, 202, 230, ${d.opacity})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.wind * 1.4, d.y + d.len);
          ctx.stroke();

          d.x += d.wind;
          d.y += d.speed;
          if (d.y > height - 6) {
            if (Math.random() < 0.28 && ripples.length < 35) {
              ripples.push({
                x: d.x,
                y: height - 4 - Math.random() * 14,
                r: 1,
                maxR: 6 + Math.random() * 8,
                alpha: 0.35,
              });
            }
            d.y = -d.len;
            d.x = Math.random() * (width + 120);
          }
        }

        // Draw bottom raindrop splashes
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          ctx.strokeStyle = `rgba(142, 202, 230, ${rp.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
          rp.r += 0.45;
          rp.alpha *= 0.91;
          if (rp.r >= rp.maxR || rp.alpha < 0.02) {
            ripples.splice(i, 1);
          }
        }

        animId = requestAnimationFrame(drawRain);
      };
      drawRain();
    } else if (scene === 'snow') {
      const flakes = Array.from({ length: 85 }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + depth * 3.2,
          speedY: 0.7 + depth * 1.6,
          drift: (Math.random() - 0.5) * 0.5,
          opacity: 0.2 + depth * 0.5,
        };
      });

      const drawSnow = () => {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.opacity})`);
          grad.addColorStop(1, 'rgba(142, 202, 230, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
          ctx.fill();

          f.y += f.speedY;
          f.x += f.drift + Math.sin(f.y * 0.012) * 0.45;
          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
        }
        animId = requestAnimationFrame(drawSnow);
      };
      drawSnow();
    } else if (scene === 'clear-night') {
      const stars = Array.from({ length: 75 }, () => ({
        x: Math.random() * width,
        y: Math.random() * (height * 0.72),
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025,
      }));
      let tick = 0;
      const drawStars = () => {
        ctx.clearRect(0, 0, width, height);
        tick += 1;
        for (const s of stars) {
          const alpha = 0.16 + 0.38 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
          ctx.fillStyle = `rgba(220, 244, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        animId = requestAnimationFrame(drawStars);
      };
      drawStars();
    } else if (scene === 'cloudy' || scene === 'fog') {
      // Drifting volumetric mist / cloud puffs across the sky
      const puffs = Array.from({ length: scene === 'fog' ? 14 : 9 }, (_, i) => ({
        x: (i / 9) * width + Math.random() * 120,
        y: scene === 'fog' ? height * (0.15 + Math.random() * 0.7) : height * (0.04 + Math.random() * 0.34),
        rx: 180 + Math.random() * 220,
        ry: scene === 'fog' ? 55 + Math.random() * 45 : 70 + Math.random() * 55,
        speed: 0.15 + Math.random() * 0.25,
        alpha: scene === 'fog' ? 0.08 + Math.random() * 0.08 : 0.07 + Math.random() * 0.09,
      }));

      const drawClouds = () => {
        ctx.clearRect(0, 0, width, height);
        for (const c of puffs) {
          const grad = ctx.createRadialGradient(c.x, c.y, c.ry * 0.15, c.x, c.y, c.rx);
          grad.addColorStop(0, `rgba(142, 202, 230, ${c.alpha})`);
          grad.addColorStop(0.55, `rgba(142, 202, 230, ${c.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(142, 202, 230, 0)');
          ctx.fillStyle = grad;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.scale(1, c.ry / c.rx);
          ctx.beginPath();
          ctx.arc(0, 0, c.rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          c.x += c.speed;
          if (c.x - c.rx > width) {
            c.x = -c.rx;
          }
        }
        animId = requestAnimationFrame(drawClouds);
      };
      drawClouds();
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [scene]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700">
      {/* Full-viewport atmospheric sky wash */}
      {scene === 'clear-day' && (
        <>
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              background:
                'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(255,183,3,0.22) 0%, rgba(251,133,0,0.09) 38%, rgba(142,202,230,0.06) 72%, transparent 100%)',
            }}
          />
          {/* Subtle sunbeams */}
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[520px] opacity-25 blur-2xl"
            style={{
              background:
                'conic-gradient(from 160deg at 50% 10%, transparent 0deg, rgba(255,183,3,0.35) 16deg, transparent 34deg, rgba(255,183,3,0.28) 52deg, transparent 74deg)',
            }}
          />
        </>
      )}

      {scene === 'clear-night' && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(33,158,188,0.22) 0%, rgba(2,48,71,0.38) 60%, transparent 100%)',
          }}
        />
      )}

      {(scene === 'cloudy' || scene === 'fog') && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              scene === 'fog'
                ? 'linear-gradient(180deg, rgba(142,202,230,0.18) 0%, rgba(33,158,188,0.10) 55%, rgba(142,202,230,0.16) 100%)'
                : 'linear-gradient(180deg, rgba(142,202,230,0.16) 0%, rgba(33,158,188,0.08) 50%, transparent 100%)',
          }}
        />
      )}

      {(scene === 'rain' || scene === 'storm') && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              scene === 'storm'
                ? 'linear-gradient(180deg, rgba(2,48,71,0.55) 0%, rgba(2,48,71,0.35) 55%, rgba(33,158,188,0.15) 100%)'
                : 'linear-gradient(180deg, rgba(2,48,71,0.35) 0%, rgba(33,158,188,0.14) 55%, rgba(2,48,71,0.22) 100%)',
          }}
        />
      )}

      {scene === 'snow' && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              'linear-gradient(180deg, rgba(142,202,230,0.18) 0%, rgba(33,158,188,0.08) 60%, rgba(142,202,230,0.14) 100%)',
          }}
        />
      )}

      {/* Full-screen weather particle / cloud canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
