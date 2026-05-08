// ================================
// UTILIDAD: mostrar/ocultar pantallas
// ================================
function mostrar(id) {
  document.querySelectorAll('.pantalla').forEach(p => p.classList.add('oculto'));
  document.getElementById(id).classList.remove('oculto');
}


// ================================
// ESTADO GLOBAL
// ================================
let estado = {
  modo: null,          // '1p' o '2p'
  max: 100,            // rango máximo
  intentosMax: 10,
  intentosRestantes: 10,
  numeroSecreto: 0,
  descartados: [],     // números ya eliminados
  ultimoIntento: null,
  historial: [],

  // Solo 2P
  secretoJ1: null,
  secretoJ2: null,
  turno: 1,            // 1 o 2
  tableroJ1: [],       // descartados del tablero de J1
  tableroJ2: [],
  ultimoJ1: null,
  ultimoJ2: null,
  historialJ1: [],
  historialJ2: [],
  eligiendoSecreto: 1, // qué jugador está eligiendo su secreto
};


// ================================
// ELEMENTOS
// ================================
const sliderIntentos   = document.getElementById('slider-intentos');
const valorIntentos    = document.getElementById('valor-intentos');
const sliderHint       = document.getElementById('slider-hint');
const tableroEl        = document.getElementById('tablero');
const mensajeEl        = document.getElementById('mensaje');
const intentosRestEl   = document.getElementById('intentos-restantes');
const turnoActualEl    = document.getElementById('turno-actual');
const rangoActualEl    = document.getElementById('rango-actual');
const historialEl      = document.getElementById('historial');
const tableroElegirEl  = document.getElementById('tablero-elegir');
const btnConfirmar     = document.getElementById('btn-confirmar-secreto');
const numSelTxt        = document.getElementById('num-seleccionado-txt');
const ruletaEl         = document.getElementById('ruleta');
const ruletaRes        = document.getElementById('ruleta-resultado');
const btnEmpezar2p     = document.getElementById('btn-empezar-2p');
const tituloElegir     = document.getElementById('titulo-elegir');
const subElegir        = document.getElementById('sub-elegir');


// ================================
// PANTALLA MODO
// ================================
document.getElementById('btn-1p').addEventListener('click', () => {
  estado.modo = '1p';
  mostrar('pantalla-dificultad');
});

document.getElementById('btn-2p').addEventListener('click', () => {
  estado.modo = '2p';
  mostrar('pantalla-dificultad');
});


// ================================
// PANTALLA DIFICULTAD (1P)
// ================================
document.querySelectorAll('#pantalla-dificultad .btn-modo').forEach(btn => {
  btn.addEventListener('click', () => {
    estado.max = Number(btn.dataset.max);

    if (estado.modo === '2p') {
      // En 2P no hay intentos limitados, vamos directo a elegir número secreto
      estado.eligiendoSecreto = 1;
      estado.secretoJ1 = null;
      estado.secretoJ2 = null;
      construirTableroElegir(estado.max);
      tituloElegir.textContent = '👤 Jugador 1 — Elige tu número secreto';
      subElegir.textContent    = 'El Jugador 2 no debe ver la pantalla';
      mostrar('pantalla-elegir');
    } else {
      // En 1P vamos al slider de intentos
      const minInt = Number(btn.dataset.minInt);
      const maxInt = Number(btn.dataset.maxInt);
      sliderIntentos.min   = minInt;
      sliderIntentos.max   = maxInt;
      sliderIntentos.value = Math.round((minInt + maxInt) / 2);
      valorIntentos.textContent = sliderIntentos.value;
      sliderHint.textContent = `Mínimo ${minInt} — Máximo ${maxInt} intentos`;
      mostrar('pantalla-intentos');
    }
  });
});

document.getElementById('back-dificultad').addEventListener('click', () => mostrar('pantalla-modo'));
document.getElementById('back-intentos').addEventListener('click', () => mostrar('pantalla-dificultad'));

sliderIntentos.addEventListener('input', () => {
  valorIntentos.textContent = sliderIntentos.value;
});


// ================================
// INICIAR JUEGO 1P
// ================================
document.getElementById('btn-iniciar-1p').addEventListener('click', () => {
  estado.intentosMax       = Number(sliderIntentos.value);
  estado.intentosRestantes = estado.intentosMax;
  estado.numeroSecreto     = Math.floor(Math.random() * estado.max) + 1;
  estado.descartados       = [];
  estado.ultimoIntento     = null;
  estado.historial         = [];

  rangoActualEl.textContent    = `1-${estado.max}`;
  turnoActualEl.textContent    = 'Tú';
  intentosRestEl.textContent   = estado.intentosRestantes;
  mensajeEl.textContent        = '¡Selecciona un número del tablero!';
  mensajeEl.className          = 'mensaje';
  historialEl.innerHTML        = '';

  construirTablero(estado.max, estado.descartados, estado.ultimoIntento, null, manejarClic1P);
  mostrar('pantalla-juego');
});


// ================================
// CONSTRUIR TABLERO DE JUEGO
// ================================
function construirTablero(max, descartados, ultimo, correcto, manejador) {
  tableroEl.innerHTML = '';
  for (let i = 1; i <= max; i++) {
    const div = document.createElement('div');
    div.classList.add('num');
    div.textContent = i;
    div.dataset.num = i;

    if (i === correcto) {
      div.classList.add('correcto');
    } else if (descartados.includes(i)) {
      div.classList.add('descartado');
    } else if (i === ultimo) {
      div.classList.add('ultimo');
    } else {
      div.addEventListener('click', () => manejador(i));
    }

    tableroEl.appendChild(div);
  }
}


// ================================
// MANEJAR CLIC 1P
// ================================
function manejarClic1P(num) {
  estado.ultimoIntento = num;
  estado.intentosRestantes--;
  intentosRestEl.textContent = estado.intentosRestantes;

  let tipo = '';
  let pista = '';

  if (num === estado.numeroSecreto) {
    // ¡GANÓ!
    tipo  = 'gana';
    pista = `✅ ¡Correcto! El número era ${num}`;
    estado.historial.push({ num, tipo: 'correcto' });
    agregarHistorial({ num, tipo: 'correcto' });
    construirTablero(estado.max, estado.descartados, null, num, () => {});
    setTimeout(() => mostrarResultado(true, `¡Adivinaste en ${estado.intentosMax - estado.intentosRestantes} intento(s)!`, '🏆', '¡Ganaste!'), 800);

  } else if (num < estado.numeroSecreto) {
    // MUY BAJO — descartar todo lo menor al intento
    tipo  = 'bajo';
    pista = `🔼 ¡Muy bajo! El número es mayor que ${num}`;
    for (let i = 1; i <= num; i++) {
      if (!estado.descartados.includes(i)) estado.descartados.push(i);
    }
    estado.historial.push({ num, tipo: 'bajo' });
    agregarHistorial({ num, tipo: 'bajo' });

  } else {
    // MUY ALTO — descartar todo lo mayor al intento
    tipo  = 'alto';
    pista = `🔽 ¡Muy alto! El número es menor que ${num}`;
    for (let i = num; i <= estado.max; i++) {
      if (!estado.descartados.includes(i)) estado.descartados.push(i);
    }
    estado.historial.push({ num, tipo: 'alto' });
    agregarHistorial({ num, tipo: 'alto' });
  }

  mensajeEl.textContent = pista;
  mensajeEl.className   = `mensaje ${tipo}`;

  if (num !== estado.numeroSecreto) {
    if (estado.intentosRestantes === 0) {
      // Se acabaron los intentos
      construirTablero(estado.max, estado.descartados, null, estado.numeroSecreto, () => {});
      setTimeout(() => mostrarResultado(false, `El número secreto era ${estado.numeroSecreto}`, '💀', '¡Perdiste!'), 600);
    } else {
      construirTablero(estado.max, estado.descartados, estado.ultimoIntento, null, manejarClic1P);
    }
  }
}


// ================================
// AGREGAR AL HISTORIAL
// ================================
function agregarHistorial(item) {
  const span = document.createElement('span');
  span.classList.add('historial-item', item.tipo);
  const iconos = { bajo: '🔼', alto: '🔽', correcto: '✅' };
  span.textContent = `${iconos[item.tipo]} ${item.num}`;
  historialEl.appendChild(span);
  historialEl.scrollTop = historialEl.scrollHeight;
}


// ================================
// CONSTRUIR TABLERO ELEGIR (2P)
// ================================
function construirTableroElegir(max) {
  tableroElegirEl.innerHTML = '';
  btnConfirmar.classList.add('oculto');
  numSelTxt.style.display = 'none';
  let seleccionado = null;

  for (let i = 1; i <= max; i++) {
    const div = document.createElement('div');
    div.classList.add('num-elegir');
    div.textContent = i;

    div.addEventListener('click', () => {
      // Quitar selección anterior
      tableroElegirEl.querySelectorAll('.num-elegir').forEach(d => d.classList.remove('elegido'));
      div.classList.add('elegido');
      seleccionado = i;
      numSelTxt.style.display = 'block';
      numSelTxt.textContent   = `Número seleccionado: ${i} 🔒`;
      btnConfirmar.classList.remove('oculto');

      // Guardar referencia para confirmar
      btnConfirmar._seleccionado = i;
    });

    tableroElegirEl.appendChild(div);
  }
}


// ================================
// CONFIRMAR NÚMERO SECRETO 2P
// ================================
btnConfirmar.addEventListener('click', () => {
  const num = btnConfirmar._seleccionado;
  if (!num) return;

  if (estado.eligiendoSecreto === 1) {
    estado.secretoJ1 = num;
    estado.eligiendoSecreto = 2;
    construirTableroElegir(100);
    tituloElegir.textContent = '👤 Jugador 2 — Elige tu número secreto';
    subElegir.textContent    = 'El Jugador 1 no debe ver la pantalla';

  } else {
    estado.secretoJ2 = num;
    // Ir a la ruleta
    ruletaRes.textContent = '';
    ruletaEl.classList.remove('girando');
    btnEmpezar2p.classList.add('oculto');
    mostrar('pantalla-ruleta');
    setTimeout(() => girarRuleta(), 500);
  }
});


// ================================
// RULETA
// ================================
function girarRuleta() {
  ruletaEl.classList.add('girando');
  ruletaRes.textContent = '';

  setTimeout(() => {
    ruletaEl.classList.remove('girando');
    estado.turno = Math.random() < 0.5 ? 1 : 2;
    ruletaEl.textContent = estado.turno === 1 ? '1️⃣' : '2️⃣';
    ruletaRes.textContent = `¡Empieza el Jugador ${estado.turno}!`;
    btnEmpezar2p.classList.remove('oculto');
  }, 1600);
}

btnEmpezar2p.addEventListener('click', () => {
  // Inicializar estado 2P
  estado.tableroJ1   = [];
  estado.tableroJ2   = [];
  estado.ultimoJ1    = null;
  estado.ultimoJ2    = null;
  estado.historialJ1 = [];
  estado.historialJ2 = [];

  turnoActualEl.textContent  = `Jugador ${estado.turno}`;
  rangoActualEl.textContent  = `1-${estado.max}`;
  intentosRestEl.textContent = '∞';
  mensajeEl.textContent      = `Jugador ${estado.turno} — ¡Selecciona un número!`;
  mensajeEl.className        = 'mensaje turno';
  historialEl.innerHTML      = '';

  construirTablero2P();
  mostrar('pantalla-juego');
});


// ================================
// TABLERO 2P (según turno)
// ================================
function construirTablero2P() {
  const descartados = estado.turno === 1 ? estado.tableroJ1 : estado.tableroJ2;
  const ultimo      = estado.turno === 1 ? estado.ultimoJ1  : estado.ultimoJ2;
  construirTablero(estado.max, descartados, ultimo, null, manejarClic2P);

  // Historial del jugador actual
  historialEl.innerHTML = '';
  const hist = estado.turno === 1 ? estado.historialJ1 : estado.historialJ2;
  hist.forEach(item => agregarHistorial(item));
}


// ================================
// MANEJAR CLIC 2P
// ================================
function manejarClic2P(num) {
  const secreto     = estado.turno === 1 ? estado.secretoJ2 : estado.secretoJ1;
  const descartados = estado.turno === 1 ? estado.tableroJ1 : estado.tableroJ2;
  const historial   = estado.turno === 1 ? estado.historialJ1 : estado.historialJ2;

  let tipo = '';
  let pista = '';

  if (num === secreto) {
    // ¡GANÓ!
    tipo  = 'gana';
    pista = `✅ ¡Correcto! El número era ${num}`;
    historial.push({ num, tipo: 'correcto' });
    agregarHistorial({ num, tipo: 'correcto' });

    if (estado.turno === 1) estado.ultimoJ1 = null;
    else estado.ultimoJ2 = null;

    construirTablero(100, descartados, null, num, () => {});
    setTimeout(() => mostrarResultado(true, `¡Jugador ${estado.turno} adivinó el número del otro jugador!`, '🏆', `¡Jugador ${estado.turno} ganó!`), 800);

  } else if (num < secreto) {
    tipo  = 'bajo';
    pista = `🔼 ¡Muy bajo! El número es mayor que ${num}`;
    for (let i = 1; i <= num; i++) {
      if (!descartados.includes(i)) descartados.push(i);
    }
    historial.push({ num, tipo: 'bajo' });

    if (estado.turno === 1) estado.ultimoJ1 = num;
    else estado.ultimoJ2 = num;

  } else {
    tipo  = 'alto';
    pista = `🔽 ¡Muy alto! El número es menor que ${num}`;
    for (let i = num; i <= estado.max; i++) {
      if (!descartados.includes(i)) descartados.push(i);
    }
    historial.push({ num, tipo: 'alto' });

    if (estado.turno === 1) estado.ultimoJ1 = num;
    else estado.ultimoJ2 = num;
  }

  mensajeEl.textContent = pista;
  mensajeEl.className   = `mensaje ${tipo}`;

  if (num !== secreto) {
    // Cambiar turno
    setTimeout(() => {
      estado.turno = estado.turno === 1 ? 2 : 1;
      turnoActualEl.textContent = `Jugador ${estado.turno}`;
      mensajeEl.textContent     = `Jugador ${estado.turno} — ¡Tu turno!`;
      mensajeEl.className       = 'mensaje turno';
      construirTablero2P();
    }, 1000);
  }
}


// ================================
// MOSTRAR RESULTADO FINAL
// ================================
function mostrarResultado(gano, msg, emoji, titulo) {
  document.getElementById('resultado-emoji').textContent  = emoji;
  document.getElementById('resultado-titulo').textContent = titulo;

  let infoNumeros = '';

  if (estado.modo === '1p') {
    infoNumeros = `🔢 El número secreto era: ${estado.numeroSecreto}`;
  } else {
    infoNumeros = `🔢 Número del Jugador 1: ${estado.secretoJ1}\n🔢 Número del Jugador 2: ${estado.secretoJ2}`;
  }

  document.getElementById('resultado-msg').innerHTML =
    `${msg}<br><br><span style="color:#e63030; font-size:17px; font-weight:700; white-space:pre-line;">${infoNumeros}</span>`;

  mostrar('pantalla-resultado');
}


// ================================
// REINICIAR
// ================================
document.getElementById('btn-reiniciar').addEventListener('click', () => {
  estado = {
    modo: null, max: 100, intentosMax: 10, intentosRestantes: 10,
    numeroSecreto: 0, descartados: [], ultimoIntento: null, historial: [],
    secretoJ1: null, secretoJ2: null, turno: 1,
    tableroJ1: [], tableroJ2: [], ultimoJ1: null, ultimoJ2: null,
    historialJ1: [], historialJ2: [], eligiendoSecreto: 1,
  };
  mostrar('pantalla-modo');
});