// ESCRIBE AQUÍ EL NOMBRE DE TU CANCIÓN
const CANCION = 'Elvis Presley - Cant Help Falling in Love (Lyrics) - 7clouds.mp3';

const canvas = document.getElementById('fuegos');
const ctx = canvas.getContext('2d');
const musica = document.getElementById('musica');
const aviso = document.getElementById('aviso');

const COLORES = ['#ff2e88', '#ff4d4d', '#ffe14d', '#4de1ff', '#b56bff', '#ffffff'];
const PIXEL = 5; // tamaño de cada "pixel" de los fuegos

let cohetes = [];
let particulas = [];

function ajustar() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustar);
ajustar();

const azar = (min, max) => Math.random() * (max - min) + min;
const color = () => COLORES[Math.floor(Math.random() * COLORES.length)];

function lanzar(x = azar(0.1, 0.9) * canvas.width, y = azar(0.1, 0.55) * canvas.height) {
  cohetes.push({ x, y: canvas.height, destino: y, color: color() });
}

function explotar(x, y, tono) {
  const tam = azar(0.25, 0.42) * Math.min(1, canvas.width / 600 + 0.3);
  const total = 70;
  for (let i = 0; i < total; i++) {
    const t = (i / total) * Math.PI * 2;
    // Fórmula que dibuja un corazón
    const hx = 16 * Math.sin(t) ** 3;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    particulas.push({ x, y, vx: hx * tam, vy: hy * tam, vida: 1, color: tono });
  }
}

function dibujarPixel(x, y) {
  ctx.fillRect(Math.round(x / PIXEL) * PIXEL, Math.round(y / PIXEL) * PIXEL, PIXEL, PIXEL);
}

function animar() {
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'; // deja una estela
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  cohetes = cohetes.filter(c => {
    c.y -= Math.max(5, (c.y - c.destino) * 0.05);
    ctx.fillStyle = c.color;
    dibujarPixel(c.x, c.y);
    if (c.y > c.destino + 6) return true;
    explotar(c.x, c.destino, c.color);
    return false;
  });

  particulas = particulas.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.93;
    p.vy = p.vy * 0.93 + 0.03; // gravedad suave
    p.vida -= 0.012;
    if (p.vida <= 0) return false;
    ctx.globalAlpha = p.vida;
    ctx.fillStyle = p.color;
    dibujarPixel(p.x, p.y);
    return true;
  });

  requestAnimationFrame(animar);
}

animar();
lanzar();
setInterval(() => { if (!document.hidden) lanzar(); }, 900);

// Clic o toque en la pantalla = un corazón extra
canvas.addEventListener('pointerdown', e => lanzar(e.clientX, e.clientY));

// --- Música ---
musica.src = CANCION;

function reproducir() {
  musica.play()
    .then(() => { aviso.hidden = true; })
    .catch(error => {
      // El navegador bloqueó el sonido automático
      if (error.name === 'NotAllowedError') aviso.hidden = false;
    });
}

reproducir(); // apenas carga la página

// Respaldo: si fue bloqueado, suena con el primer toque o tecla
['pointerdown', 'touchend', 'keydown'].forEach(evento =>
  document.addEventListener(evento, () => { if (musica.paused) reproducir(); })
);