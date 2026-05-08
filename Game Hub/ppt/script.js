// ================================
// ELEMENTOS DEL DOM
// ================================
const modos         = document.querySelectorAll('.modo');
const botonesJ1     = document.querySelectorAll('.btn-jugada:not(.j2)');
const botonesJ2     = document.querySelectorAll('.btn-jugada.j2');
const controlesJ2   = document.getElementById('controles-j2');
const eleccionJ1    = document.getElementById('eleccion-j1');
const eleccionJ2    = document.getElementById('eleccion-j2');
const resultado     = document.getElementById('resultado');
const scoreJ1       = document.getElementById('score-j1');
const scoreJ2       = document.getElementById('score-j2');
const scoreEmpates  = document.getElementById('score-empates');
const nombreJ1      = document.getElementById('nombre-j1');
const nombreJ2      = document.getElementById('nombre-j2');
const labelJ1       = document.getElementById('label-j1');
const labelJ2       = document.getElementById('label-j2');
const labelTurno    = document.getElementById('label-turno');
const btnReset      = document.getElementById('btn-reset');
 
 
// ================================
// ESTADO DEL JUEGO
// ================================
let modoActual  = 'cpu';   // 'cpu' o 'pvp'
let jugadaJ1    = null;    // Guarda la jugada del jugador 1 en PVP
let esperandoJ2 = false;   // true cuando J1 ya eligió y esperamos a J2
 
// Emojis de cada jugada
const emojis = {
  piedra: '✊',
  papel:  '🖐',
  tijera: '✌️'
};
 
// Opciones posibles para la CPU
const opciones = ['piedra', 'papel', 'tijera'];
 
 
// ================================
// LÓGICA: ¿Quién gana?
// ================================
// Retorna: 'j1', 'j2', o 'empate'
 
function determinarGanador(j1, j2) {
  if (j1 === j2) return 'empate';
 
  if (
    (j1 === 'piedra' && j2 === 'tijera') ||
    (j1 === 'papel'  && j2 === 'piedra') ||
    (j1 === 'tijera' && j2 === 'papel')
  ) {
    return 'j1';
  }
 
  return 'j2';
}
 
 
// ================================
// ANIMACIÓN DE LAS ELECCIONES
// ================================
function animar(elemento) {
  elemento.classList.remove('animar');
  // Forzamos re-render para que la animación se repita
  void elemento.offsetWidth;
  elemento.classList.add('animar');
}
 
 
// ================================
// MOSTRAR RESULTADO
// ================================
function mostrarResultado(ganador, nombreGanador) {
  resultado.classList.remove('gana', 'pierde', 'empate');
 
  if (ganador === 'empate') {
    resultado.textContent = '🤝 ¡Empate!';
    resultado.classList.add('empate');
    scoreEmpates.textContent = Number(scoreEmpates.textContent) + 1;
  } else if (ganador === 'j1') {
    resultado.textContent = `🏆 ¡${nombreGanador} gana!`;
    resultado.classList.add('gana');
    scoreJ1.textContent = Number(scoreJ1.textContent) + 1;
  } else {
    resultado.textContent = `💀 ¡${nombreGanador} gana!`;
    resultado.classList.add('pierde');
    scoreJ2.textContent = Number(scoreJ2.textContent) + 1;
  }
}
 
 
// ================================
// MODO CPU: jugar
// ================================
function jugarCPU(jugada) {
  // La CPU elige al azar
  const jugadaCPU = opciones[Math.floor(Math.random() * 3)];
 
  // Mostramos emojis
  eleccionJ1.textContent = emojis[jugada];
  eleccionJ2.textContent = emojis[jugadaCPU];
  animar(eleccionJ1);
  animar(eleccionJ2);
 
  // Determinamos ganador
  const ganador = determinarGanador(jugada, jugadaCPU);
  mostrarResultado(ganador, ganador === 'j1' ? 'Tú' : 'CPU');
}
 
 
// ================================
// MODO PVP: jugar en 2 turnos
// ================================
function jugarPVP(jugada, esJ2) {
 
  if (!esJ2) {
    // TURNO 1: Jugador 1 elige
    jugadaJ1 = jugada;
    esperandoJ2 = true;
 
    // Ocultamos la elección de J1 para que J2 no la vea
    eleccionJ1.textContent = '🙈';
    eleccionJ2.textContent = '❓';
    resultado.classList.remove('gana', 'pierde', 'empate');
    resultado.textContent = '👥 Ahora elige el Jugador 2';
 
    // Desactivamos botones de J1 y mostramos J2
    botonesJ1.forEach(b => b.disabled = true);
    labelTurno.textContent = 'Jugador 1 ya eligió — espera';
 
  } else {
    // TURNO 2: Jugador 2 elige
    const jugadaJ2 = jugada;
 
    // Revelamos ambas elecciones
    eleccionJ1.textContent = emojis[jugadaJ1];
    eleccionJ2.textContent = emojis[jugadaJ2];
    animar(eleccionJ1);
    animar(eleccionJ2);
 
    // Determinamos ganador
    const ganador = determinarGanador(jugadaJ1, jugadaJ2);
    mostrarResultado(ganador, ganador === 'j1' ? 'Jugador 1' : 'Jugador 2');
 
    // Reseteamos turno
    jugadaJ1 = null;
    esperandoJ2 = false;
    botonesJ1.forEach(b => b.disabled = false);
    labelTurno.textContent = 'Jugador 1 elige:';
  }
}
 
 
// ================================
// EVENTOS: Botones J1
// ================================
botonesJ1.forEach(function(btn) {
  btn.addEventListener('click', function() {
    const jugada = btn.dataset.jugada;
 
    if (modoActual === 'cpu') {
      jugarCPU(jugada);
    } else {
      if (!esperandoJ2) {
        jugarPVP(jugada, false);
      }
    }
  });
});
 
 
// ================================
// EVENTOS: Botones J2 (solo PVP)
// ================================
botonesJ2.forEach(function(btn) {
  btn.addEventListener('click', function() {
    if (esperandoJ2) {
      jugarPVP(btn.dataset.jugada, true);
    }
  });
});
 
 
// ================================
// EVENTOS: Cambio de modo
// ================================
modos.forEach(function(btn) {
  btn.addEventListener('click', function() {
    modos.forEach(m => m.classList.remove('active'));
    btn.classList.add('active');
    modoActual = btn.dataset.modo;
 
    // Resetear pantalla
    eleccionJ1.textContent = '❓';
    eleccionJ2.textContent = '❓';
    resultado.classList.remove('gana', 'pierde', 'empate');
    resultado.textContent = '¡Elige tu jugada!';
    jugadaJ1 = null;
    esperandoJ2 = false;
    botonesJ1.forEach(b => b.disabled = false);
    labelTurno.textContent = 'Elige:';
 
    if (modoActual === 'pvp') {
      // Modo PVP: mostramos controles J2 y cambiamos nombres
      controlesJ2.style.display = 'flex';
      nombreJ1.textContent = 'J1';
      nombreJ2.textContent = 'J2';
      labelJ1.textContent  = 'Jugador 1';
      labelJ2.textContent  = 'Jugador 2';
      labelTurno.textContent = 'Jugador 1 elige:';
    } else {
      // Modo CPU: ocultamos controles J2
      controlesJ2.style.display = 'none';
      nombreJ1.textContent = 'Tú';
      nombreJ2.textContent = 'CPU';
      labelJ1.textContent  = 'Tú';
      labelJ2.textContent  = 'CPU';
      labelTurno.textContent = 'Elige:';
    }
  });
});
 
 
// ================================
// EVENTO: Reiniciar marcador
// ================================
btnReset.addEventListener('click', function() {
  scoreJ1.textContent      = '0';
  scoreJ2.textContent      = '0';
  scoreEmpates.textContent = '0';
  eleccionJ1.textContent   = '❓';
  eleccionJ2.textContent   = '❓';
  resultado.classList.remove('gana', 'pierde', 'empate');
  resultado.textContent    = '¡Elige tu jugada!';
  jugadaJ1    = null;
  esperandoJ2 = false;
  botonesJ1.forEach(b => b.disabled = false);
  labelTurno.textContent = modoActual === 'pvp' ? 'Jugador 1 elige:' : 'Elige:';
});