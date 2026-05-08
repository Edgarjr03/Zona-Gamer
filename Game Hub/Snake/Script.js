// ================================
// CANVAS: el lienzo donde dibujamos
// ================================
 
const canvas  = document.getElementById('canvas');
const ctx     = canvas.getContext('2d'); // ctx = "contexto", con él dibujamos
 
// Tamaño de cada celda del grid
const CELDA   = 20;
// Cuántas celdas caben (400 / 20 = 20 celdas)
const FILAS   = canvas.height / CELDA;
const COLS    = canvas.width  / CELDA;
 
 
// ================================
// ELEMENTOS DEL DOM
// ================================
const spanPuntos  = document.getElementById('puntos');
const spanMejor   = document.getElementById('mejor');
const spanNivel   = document.getElementById('nivel');
const overlay     = document.getElementById('overlay');
const overlayTit  = document.getElementById('overlay-titulo');
const overlayMsg  = document.getElementById('overlay-msg');
const overlayScore= document.getElementById('overlay-score');
const btnJugar    = document.getElementById('btn-jugar');
 
 
// ================================
// ESTADO DEL JUEGO
// ================================
let serpiente, direccion, proximaDireccion, comida;
let puntos, nivel, velocidad;
let intervalo;          // El loop del juego
let jugando  = false;
let pausado  = false;
let mejor    = Number(localStorage.getItem('snake-mejor')) || 0;
 
spanMejor.textContent = mejor;
 
 
// ================================
// INICIAR / REINICIAR JUEGO
// ================================
function iniciar() {
  // La serpiente empieza en el centro con 3 segmentos
  serpiente = [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 }
  ];
 
  direccion       = { x: 1, y: 0 }; // Va hacia la derecha
  proximaDireccion= { x: 1, y: 0 };
  puntos          = 0;
  nivel           = 1;
  velocidad       = 150; // milisegundos entre cada movimiento (menos = más rápido)
 
  spanPuntos.textContent = 0;
  spanNivel.textContent  = 1;
 
  generarComida();
  overlay.classList.add('oculto');
 
  // Limpiamos el intervalo anterior si existe
  clearInterval(intervalo);
 
  // El loop del juego: se ejecuta cada X milisegundos
  intervalo = setInterval(tick, velocidad);
  jugando   = true;
  pausado   = false;
}
 
 
// ================================
// TICK: un "frame" del juego
// ================================
function tick() {
  mover();
  if (jugando) dibujar();
}
 
 
// ================================
// MOVER LA SERPIENTE
// ================================
function mover() {
  // Aplicamos la dirección que el jugador eligió
  direccion = { ...proximaDireccion };
 
  // La nueva cabeza es la cabeza actual + la dirección
  const cabeza = {
    x: serpiente[0].x + direccion.x,
    y: serpiente[0].y + direccion.y
  };
 
  // VERIFICAR COLISIONES
  // 1. Choca con las paredes
  if (
    cabeza.x < 0 || cabeza.x >= COLS ||
    cabeza.y < 0 || cabeza.y >= FILAS
  ) {
    gameOver();
    return;
  }
 
  // 2. Choca consigo misma
  for (let segmento of serpiente) {
    if (cabeza.x === segmento.x && cabeza.y === segmento.y) {
      gameOver();
      return;
    }
  }
 
  // Agregamos la nueva cabeza al frente
  serpiente.unshift(cabeza);
 
  // ¿Comió la comida?
  if (cabeza.x === comida.x && cabeza.y === comida.y) {
    // Sumar puntos (NO quitamos la cola → la serpiente crece)
    puntos += nivel * 10;
    spanPuntos.textContent = puntos;
 
    // Subir de nivel cada 5 comidas
    if (puntos >= nivel * 50) {
      nivel++;
      spanNivel.textContent = nivel;
 
      // Aumentar velocidad
      velocidad = Math.max(60, 150 - (nivel - 1) * 15);
      clearInterval(intervalo);
      intervalo = setInterval(tick, velocidad);
    }
 
    generarComida();
  } else {
    // Si NO comió, quitamos la cola (la serpiente se mueve sin crecer)
    serpiente.pop();
  }
}
 
 
// ================================
// GENERAR COMIDA EN POSICIÓN RANDOM
// ================================
function generarComida() {
  let pos;
 
  // Nos aseguramos que no aparezca ENCIMA de la serpiente
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * FILAS)
    };
  } while (serpiente.some(s => s.x === pos.x && s.y === pos.y));
 
  comida = pos;
}
 
 
// ================================
// DIBUJAR EN EL CANVAS
// ================================
function dibujar() {
  // 1. Limpiar el canvas (fondo negro)
  ctx.fillStyle = '#0d0d0d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
 
  // 2. Dibujar el grid (opcional, se ve bonito)
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < FILAS; j++) {
      ctx.strokeRect(i * CELDA, j * CELDA, CELDA, CELDA);
    }
  }
 
  // 3. Dibujar la serpiente
  serpiente.forEach(function(segmento, index) {
    if (index === 0) {
      // La cabeza es más brillante
      ctx.fillStyle = '#ff4444';
    } else {
      // El cuerpo va oscureciéndose hacia la cola
      const opacidad = 1 - (index / serpiente.length) * 0.5;
      ctx.fillStyle = `rgba(230, 48, 48, ${opacidad})`;
    }
 
    // Dibujamos cada segmento con bordes redondeados
    const x = segmento.x * CELDA + 1;
    const y = segmento.y * CELDA + 1;
    const s = CELDA - 2;
 
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 4);
    ctx.fill();
  });
 
  // 4. Dibujar los ojos en la cabeza
  dibujarOjos();
 
  // 5. Dibujar la comida
  const fx = comida.x * CELDA + CELDA / 2;
  const fy = comida.y * CELDA + CELDA / 2;
 
  // Brillo detrás de la comida
  ctx.fillStyle = 'rgba(230, 48, 48, 0.15)';
  ctx.beginPath();
  ctx.arc(fx, fy, CELDA / 2, 0, Math.PI * 2);
  ctx.fill();
 
  // La manzana
  ctx.fillStyle = '#e63030';
  ctx.beginPath();
  ctx.arc(fx, fy, CELDA / 2 - 3, 0, Math.PI * 2);
  ctx.fill();
 
  // Brillo de la manzana
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.arc(fx - 3, fy - 3, 3, 0, Math.PI * 2);
  ctx.fill();
 
  // 6. Si está pausado, mostramos texto
  if (pausado) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSADO', canvas.width / 2, canvas.height / 2);
    ctx.font = '14px Arial';
    ctx.fillStyle = '#888';
    ctx.fillText('Presiona P para continuar', canvas.width / 2, canvas.height / 2 + 30);
  }
}
 
 
// ================================
// DIBUJAR OJOS EN LA CABEZA
// ================================
function dibujarOjos() {
  const cabeza = serpiente[0];
  const cx = cabeza.x * CELDA + CELDA / 2;
  const cy = cabeza.y * CELDA + CELDA / 2;
 
  // Posición de los ojos según la dirección
  let ojo1, ojo2;
  if (direccion.x === 1) {       // Derecha
    ojo1 = { x: cx + 4, y: cy - 4 };
    ojo2 = { x: cx + 4, y: cy + 4 };
  } else if (direccion.x === -1) { // Izquierda
    ojo1 = { x: cx - 4, y: cy - 4 };
    ojo2 = { x: cx - 4, y: cy + 4 };
  } else if (direccion.y === -1) { // Arriba
    ojo1 = { x: cx - 4, y: cy - 4 };
    ojo2 = { x: cx + 4, y: cy - 4 };
  } else {                         // Abajo
    ojo1 = { x: cx - 4, y: cy + 4 };
    ojo2 = { x: cx + 4, y: cy + 4 };
  }
 
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(ojo1.x, ojo1.y, 2.5, 0, Math.PI * 2);
  ctx.arc(ojo2.x, ojo2.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
 
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(ojo1.x, ojo1.y, 1.2, 0, Math.PI * 2);
  ctx.arc(ojo2.x, ojo2.y, 1.2, 0, Math.PI * 2);
  ctx.fill();
}
 
 
// ================================
// GAME OVER
// ================================
function gameOver() {
  clearInterval(intervalo);
  jugando = false;
 
  // Guardar mejor puntuación
  if (puntos > mejor) {
    mejor = puntos;
    localStorage.setItem('snake-mejor', mejor);
    spanMejor.textContent = mejor;
  }
 
  // Mostrar overlay
  overlayTit.textContent       = '💀 Game Over';
  overlayMsg.textContent       = '¿Quieres intentarlo de nuevo?';
  overlayScore.style.display   = 'block';
  overlayScore.textContent     = `Puntos: ${puntos} | Nivel: ${nivel}`;
  overlay.classList.remove('oculto');
}
 
 
// ================================
// CONTROLES: teclado
// ================================
document.addEventListener('keydown', function(e) {
 
  // Prevenir que las flechas hagan scroll en la página
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
    e.preventDefault();
  }
 
  // Pausa con P
  if (e.key === 'p' || e.key === 'P') {
    if (!jugando) return;
    pausado = !pausado;
    if (pausado) {
      clearInterval(intervalo);
      dibujar(); // Dibujamos el estado pausado
    } else {
      intervalo = setInterval(tick, velocidad);
    }
    return;
  }
 
  if (!jugando || pausado) return;
 
  // Cambiar dirección (no puede ir en dirección opuesta)
  switch(e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      if (direccion.y !== 1) proximaDireccion = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      if (direccion.y !== -1) proximaDireccion = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      if (direccion.x !== 1) proximaDireccion = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      if (direccion.x !== -1) proximaDireccion = { x: 1, y: 0 };
      break;
  }
});
 
 
// ================================
// BOTÓN JUGAR
// ================================
btnJugar.addEventListener('click', iniciar);