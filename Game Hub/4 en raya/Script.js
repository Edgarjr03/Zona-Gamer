// ================================
// CONSTANTES
// ================================
const FILAS = 6;
const COLS  = 7;
const VACIO = null;
const ROJO  = 'rojo';
const BLANCO = 'blanco';

// ================================
// ESTADO
// ================================
let estado = {
  modo: null,         // '1p' o '2p'
  dificultad: 'facil',
  tablero: [],        // matriz 6x7
  turno: ROJO,        // quién juega
  jugando: false,
  scoreRojo: 0,
  scoreBlanco: 0,
};

// ================================
// UTILIDAD: mostrar pantalla
// ================================
function mostrar(id) {
  document.querySelectorAll('.pantalla').forEach(p => p.classList.add('oculto'));
  document.getElementById(id).classList.remove('oculto');
}

// ================================
// CREAR TABLERO VACÍO
// ================================
function crearTablero() {
  return Array.from({ length: FILAS }, () => Array(COLS).fill(VACIO));
}

// ================================
// MENÚ: modo
// ================================
document.getElementById('btn-1p').addEventListener('click', () => {
  estado.modo = '1p';
  document.getElementById('dificultad-box').classList.remove('oculto');
  document.querySelectorAll('.btn-modo').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-1p').classList.add('active');
});

document.getElementById('btn-2p').addEventListener('click', () => {
  estado.modo = '2p';
  document.getElementById('dificultad-box').classList.add('oculto');
  document.querySelectorAll('.btn-modo').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-2p').classList.add('active');
});

// Dificultad
document.querySelectorAll('.btn-dif').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-dif').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    estado.dificultad = btn.dataset.dif;
  });
});

// ================================
// BOTÓN JUGAR
// ================================
document.getElementById('btn-jugar').addEventListener('click', () => {
  if (!estado.modo) {
    alert('¡Elige un modo de juego!');
    return;
  }
  iniciarJuego();
});

// ================================
// INICIAR JUEGO
// ================================
function iniciarJuego() {
  estado.tablero  = crearTablero();
  estado.jugando  = true;
  estado.turno = Math.random() < 0.5 ? ROJO : BLANCO;

  // Nombres
  document.getElementById('nombre-j1').textContent = estado.modo === '1p' ? 'Tú' : 'J1 🔴';
  document.getElementById('nombre-j2').textContent = estado.modo === '1p' ? 'CPU' : 'J2 ⚪';
  document.getElementById('score-j1').textContent  = estado.scoreRojo;
  document.getElementById('score-j2').textContent  = estado.scoreBlanco;

  actualizarHeader();
  construirTablero();
  construirFlechas();
  // Mensaje inicial según quién empiece
  if (estado.turno === ROJO) {
    actualizarMensaje(
      estado.modo === '1p' ? '¡Empiezas tú!' : '¡Empieza Jugador 1 🔴!',
      'turno-rojo'
    );
  } else {
    actualizarMensaje(
      estado.modo === '1p' ? '¡Empieza la CPU!' : '¡Empieza Jugador 2 ⚪!',
      'turno-blanco'
    
    );

     if (estado.modo === '1p') {
      setTimeout(() => {
        const colCPU = elegirColCPU();
        colocarFicha(colCPU, BLANCO);
      }, 600);
    }
  }

  mostrar('pantalla-juego');
}

// ================================
// CONSTRUIR TABLERO HTML
// ================================
function construirTablero() {
  const tableroEl = document.getElementById('tablero');
  tableroEl.innerHTML = '';

  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < COLS; c++) {
      const celda = document.createElement('div');
      celda.classList.add('celda');
      celda.dataset.fila = f;
      celda.dataset.col  = c;
      if (estado.tablero[f][c]) celda.classList.add(estado.tablero[f][c]);
      celda.addEventListener('click', () => manejarClic(c));
      tableroEl.appendChild(celda);
    }
  }
}

// ================================
// CONSTRUIR FLECHAS
// ================================
function construirFlechas() {
  const flechasEl = document.getElementById('flechas');
  flechasEl.innerHTML = '';

  for (let c = 0; c < COLS; c++) {
    const flecha = document.createElement('div');
    flecha.classList.add('flecha');
    flecha.textContent = '▼';
    flecha.dataset.col = c;
    flecha.addEventListener('click', () => manejarClic(c));
    flechasEl.appendChild(flecha);
  }
}

// ================================
// MANEJAR CLIC EN COLUMNA
// ================================
function manejarClic(col) {
  if (!estado.jugando) return;
  if (estado.modo === '1p' && estado.turno === BLANCO) return; // turno CPU

  colocarFicha(col, estado.turno);
}

// ================================
// COLOCAR FICHA
// ================================
function colocarFicha(col, jugador) {
  // Encontrar la fila más baja disponible en esa columna
  let filaLibre = -1;
  for (let f = FILAS - 1; f >= 0; f--) {
    if (estado.tablero[f][col] === VACIO) {
      filaLibre = f;
      break;
    }
  }

  // Columna llena
  if (filaLibre === -1) return;

  // Colocar ficha
  estado.tablero[filaLibre][col] = jugador;

  // Actualizar celda en el DOM
  const celda = document.querySelector(`.celda[data-fila="${filaLibre}"][data-col="${col}"]`);
  celda.classList.add(jugador);

  // Verificar si columna está llena → deshabilitar flecha
  if (estado.tablero[0][col] !== VACIO) {
    const flecha = document.querySelector(`.flecha[data-col="${col}"]`);
    if (flecha) flecha.classList.add('deshabilitada');
  }

  // Verificar ganador
  const ganadoras = verificarGanador(filaLibre, col, jugador);
  if (ganadoras) {
    estado.jugando = false;
    // Marcar celdas ganadoras
    ganadoras.forEach(([f, c]) => {
      document.querySelector(`.celda[data-fila="${f}"][data-col="${c}"]`).classList.add('ganadora');
    });

    if (jugador === ROJO) {
      estado.scoreRojo++;
      document.getElementById('score-j1').textContent = estado.scoreRojo;
      const nombre = estado.modo === '1p' ? '¡Ganaste! 🏆' : '¡Jugador 1 gana! 🏆';
      actualizarMensaje(nombre, 'gana-rojo');
      setTimeout(() => mostrarResultado(jugador), 1200);
    } else {
      estado.scoreBlanco++;
      document.getElementById('score-j2').textContent = estado.scoreBlanco;
      const nombre = estado.modo === '1p' ? '¡CPU gana! 💀' : '¡Jugador 2 gana! 🏆';
      actualizarMensaje(nombre, 'gana-blanco');
      setTimeout(() => mostrarResultado(jugador), 1200);
    }
    return;
  }

  // Verificar empate
  if (estado.tablero[0].every(c => c !== VACIO)) {
    estado.jugando = false;
    actualizarMensaje('¡Empate! 🤝', 'empate');
    setTimeout(() => mostrarResultado(null), 1200);
    return;
  }

  // Cambiar turno
  estado.turno = jugador === ROJO ? BLANCO : ROJO;
  actualizarHeader();

  if (estado.turno === ROJO) {
    actualizarMensaje(estado.modo === '1p' ? '¡Tu turno!' : '¡Turno J1 🔴!', 'turno-rojo');
  } else {
    actualizarMensaje(estado.modo === '1p' ? '🤖 CPU pensando...' : '¡Turno J2 ⚪!', 'turno-blanco');
  }

  // Si es CPU, jugar después de un pequeño delay
  if (estado.modo === '1p' && estado.turno === BLANCO) {
    deshabilitarFlechas(true);
    setTimeout(() => {
      const colCPU = elegirColCPU();
      deshabilitarFlechas(false);
      colocarFicha(colCPU, BLANCO);
    }, 600);
  }
}

// ================================
// DESHABILITAR/HABILITAR FLECHAS
// ================================
function deshabilitarFlechas(deshabilitar) {
  document.querySelectorAll('.flecha').forEach(f => {
    if (!f.classList.contains('deshabilitada')) {
      f.style.pointerEvents = deshabilitar ? 'none' : 'auto';
    }
  });
}

// ================================
// ACTUALIZAR HEADER
// ================================
function actualizarHeader() {
  const fichaTurno = document.getElementById('ficha-turno');
  fichaTurno.className = `ficha-mini ${estado.turno}`;

  document.getElementById('box-j1').classList.toggle('activo', estado.turno === ROJO);
  document.getElementById('box-j2').classList.toggle('activo', estado.turno === BLANCO);
}

// ================================
// ACTUALIZAR MENSAJE
// ================================
function actualizarMensaje(texto, clase) {
  const msg = document.getElementById('mensaje');
  msg.textContent = texto;
  msg.className = `mensaje ${clase}`;
}

// ================================
// VERIFICAR GANADOR
// ================================
// Retorna array de celdas ganadoras o null
function verificarGanador(fila, col, jugador) {
  const direcciones = [
    [[0,1],[0,-1]],   // horizontal
    [[1,0],[-1,0]],   // vertical
    [[1,1],[-1,-1]],  // diagonal /
    [[1,-1],[-1,1]],  // diagonal \
  ];

  for (const [dir1, dir2] of direcciones) {
    const celdas = [[fila, col]];

    // Buscar en dir1
    let f = fila + dir1[0], c = col + dir1[1];
    while (f >= 0 && f < FILAS && c >= 0 && c < COLS && estado.tablero[f][c] === jugador) {
      celdas.push([f, c]);
      f += dir1[0]; c += dir1[1];
    }

    // Buscar en dir2
    f = fila + dir2[0]; c = col + dir2[1];
    while (f >= 0 && f < FILAS && c >= 0 && c < COLS && estado.tablero[f][c] === jugador) {
      celdas.push([f, c]);
      f += dir2[0]; c += dir2[1];
    }

    if (celdas.length >= 4) return celdas;
  }

  return null;
}

// ================================
// IA DE LA CPU
// ================================
function elegirColCPU() {
  const colsDisponibles = [];
  for (let c = 0; c < COLS; c++) {
    if (estado.tablero[0][c] === VACIO) colsDisponibles.push(c);
  }

  if (estado.dificultad === 'facil') {
    // Fácil: elige al azar
    return colsDisponibles[Math.floor(Math.random() * colsDisponibles.length)];
  }

  if (estado.dificultad === 'medio') {
    // Medio: intenta ganar o bloquear, si no azar
    const ganar   = buscarMovimiento(BLANCO, colsDisponibles);
    if (ganar !== -1) return ganar;
    const bloquear = buscarMovimiento(ROJO, colsDisponibles);
    if (bloquear !== -1) return bloquear;
    return colsDisponibles[Math.floor(Math.random() * colsDisponibles.length)];
  }

  // Difícil: gana > bloquea > centro > azar
  const ganar   = buscarMovimiento(BLANCO, colsDisponibles);
  if (ganar !== -1) return ganar;
  const bloquear = buscarMovimiento(ROJO, colsDisponibles);
  if (bloquear !== -1) return bloquear;
  // Preferir columna central
  if (colsDisponibles.includes(3)) return 3;
  // Preferir columnas cercanas al centro
  const orden = [3, 2, 4, 1, 5, 0, 6];
  for (const c of orden) {
    if (colsDisponibles.includes(c)) return c;
  }
  return colsDisponibles[0];
}

// Busca una columna donde el jugador pueda ganar en 1 movimiento
function buscarMovimiento(jugador, colsDisponibles) {
  for (const col of colsDisponibles) {
    // Simular colocar ficha
    let filaLibre = -1;
    for (let f = FILAS - 1; f >= 0; f--) {
      if (estado.tablero[f][col] === VACIO) { filaLibre = f; break; }
    }
    if (filaLibre === -1) continue;

    estado.tablero[filaLibre][col] = jugador;
    const gana = verificarGanador(filaLibre, col, jugador);
    estado.tablero[filaLibre][col] = VACIO; // deshacer

    if (gana) return col;
  }
  return -1;
}

// ================================
// MOSTRAR RESULTADO
// ================================
function mostrarResultado(ganador) {
  let emoji, titulo, msg;

  if (!ganador) {
    emoji  = '🤝';
    titulo = '¡Empate!';
    msg    = 'Nadie pudo conectar 4. ¡Intenten de nuevo!';
  } else if (ganador === ROJO) {
    emoji  = '🏆';
    titulo = estado.modo === '1p' ? '¡Ganaste!' : '¡Jugador 1 gana!';
    msg    = estado.modo === '1p' ? '¡Le ganaste a la CPU! 🔴' : '¡El Jugador 1 conectó 4! 🔴';
  } else {
    emoji  = estado.modo === '1p' ? '💀' : '🏆';
    titulo = estado.modo === '1p' ? '¡CPU gana!' : '¡Jugador 2 gana!';
    msg    = estado.modo === '1p' ? '¡La CPU te venció! Inténtalo de nuevo.' : '¡El Jugador 2 conectó 4! ⚪';
  }

  document.getElementById('resultado-emoji').textContent  = emoji;
  document.getElementById('resultado-titulo').textContent = titulo;
  document.getElementById('resultado-msg').textContent    = msg;
  mostrar('pantalla-resultado');
}

// ================================
// BOTONES
// ================================
document.getElementById('btn-reiniciar').addEventListener('click', iniciarJuego);

document.getElementById('btn-menu').addEventListener('click', () => {
  estado.scoreRojo   = 0;
  estado.scoreBlanco = 0;
  mostrar('pantalla-menu');
});

document.getElementById('btn-jugar-nuevo').addEventListener('click', iniciarJuego);

document.getElementById('btn-res-menu').addEventListener('click', () => {
  estado.scoreRojo   = 0;
  estado.scoreBlanco = 0;
  mostrar('pantalla-menu');
});