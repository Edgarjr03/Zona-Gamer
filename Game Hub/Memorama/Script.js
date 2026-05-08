// ================================
// EMOJIS PARA LAS CARTAS
// ================================
const EMOJIS = [
  '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼',
  '🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔',
  '🦄','🐙','🦋','🌸','⚡','🎮','🏆','🎯',
  '🔥','💎','🚀','🌈','🎵','🍕','🌙','⭐'
];

// ================================
// ESTADO
// ================================
let estado = {
  modo: '1p',
  cols: 4,
  rows: 4,
  cartas: [],
  voltedas: [],       // cartas actualmente volteadas (máx 2)
  encontradas: 0,
  totalPares: 0,
  intentos: 0,
  bloqueado: false,   // evita clics mientras animamos
  turno: 1,
  scoreJ1: 0,
  scoreJ2: 0,
  tiempoSegundos: 0,
  intervaloTiempo: null,
};

// ================================
// UTILIDADES
// ================================
function mostrar(id) {
  document.querySelectorAll('.pantalla').forEach(p => p.classList.add('oculto'));
  document.getElementById(id).classList.remove('oculto');
}

function mezclar(arr) {
  // Algoritmo Fisher-Yates para mezclar el array al azar
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ================================
// MENÚ: selección de tamaño
// ================================
let tamanoActivo = null;

document.querySelectorAll('.btn-tamano').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-tamano').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    tamanoActivo = btn;
  });
});

// Seleccionar 4x4 por defecto visualmente
document.querySelector('.btn-tamano').classList.add('active');
tamanoActivo = document.querySelector('.btn-tamano');

// ================================
// MENÚ: selección de modo
// ================================
document.querySelectorAll('.btn-modo').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn-modo').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    estado.modo = btn.dataset.modo;
  });
});

// ================================
// BOTÓN JUGAR
// ================================
document.getElementById('btn-jugar').addEventListener('click', () => {
  estado.cols = Number(tamanoActivo.dataset.cols);
  estado.rows = Number(tamanoActivo.dataset.rows);
  iniciarJuego();
});

// ================================
// INICIAR JUEGO
// ================================
function iniciarJuego() {
  const totalCartas = estado.cols * estado.rows;
  estado.totalPares  = totalCartas / 2;
  estado.encontradas = 0;
  estado.intentos    = 0;
  estado.voltedas    = [];
  estado.bloqueado   = false;
  estado.turno       = 1;
  estado.scoreJ1     = 0;
  estado.scoreJ2     = 0;
  estado.tiempoSegundos = 0;

  // Limpiar cronómetro anterior
  clearInterval(estado.intervaloTiempo);

  // Elegir emojis al azar y duplicarlos
  const emojisElegidos = mezclar([...EMOJIS]).slice(0, estado.totalPares);
  const pares = mezclar([...emojisElegidos, ...emojisElegidos]);

  // Crear objetos de carta
  estado.cartas = pares.map((emoji, i) => ({
    id: i,
    emoji,
    volteada: false,
    encontrada: false,
  }));

  // UI
  actualizarHeader();
  construirTablero();

  // Marcador 2P
  const marcador2p = document.getElementById('marcador-2p');
  if (estado.modo === '2p') {
    marcador2p.classList.remove('oculto');
    actualizarMarcador2P();
  } else {
    marcador2p.classList.add('oculto');
  }

  // Iniciar cronómetro
  estado.intervaloTiempo = setInterval(() => {
    estado.tiempoSegundos++;
    document.getElementById('tiempo-txt').textContent = `${estado.tiempoSegundos}s`;
  }, 1000);

  mostrar('pantalla-juego');
}

// ================================
// CONSTRUIR TABLERO
// ================================
function construirTablero() {
  const tableroEl = document.getElementById('tablero');
  tableroEl.innerHTML = '';

  // Grid según columnas
  tableroEl.style.gridTemplateColumns = `repeat(${estado.cols}, 80px)`;

  estado.cartas.forEach(carta => {
    const div = document.createElement('div');
    div.classList.add('carta');
    div.dataset.id = carta.id;

    div.innerHTML = `
      <div class="carta-inner">
        <div class="carta-front"></div>
        <div class="carta-back">${carta.emoji}</div>
      </div>
    `;

    if (!carta.encontrada) {
      div.addEventListener('click', () => manejarClic(carta.id));
    }

    tableroEl.appendChild(div);
  });
}

// ================================
// MANEJAR CLIC EN CARTA
// ================================
function manejarClic(id) {
  if (estado.bloqueado) return;

  const carta = estado.cartas[id];
  if (carta.volteada || carta.encontrada) return;

  // Voltear la carta
  carta.volteada = true;
  const divCarta = document.querySelector(`.carta[data-id="${id}"]`);
  divCarta.classList.add('volteada');

  estado.voltedas.push(id);

  // Si hay 2 cartas volteadas, comparar
  if (estado.voltedas.length === 2) {
    estado.intentos++;
    actualizarHeader();
    estado.bloqueado = true;

    const [id1, id2] = estado.voltedas;
    const carta1 = estado.cartas[id1];
    const carta2 = estado.cartas[id2];

    if (carta1.emoji === carta2.emoji) {
      // ¡PAR ENCONTRADO!
      setTimeout(() => {
        carta1.encontrada = true;
        carta2.encontrada = true;

        const div1 = document.querySelector(`.carta[data-id="${id1}"]`);
        const div2 = document.querySelector(`.carta[data-id="${id2}"]`);
        div1.classList.add('encontrada');
        div2.classList.add('encontrada');
        div1.removeEventListener('click', () => {});
        div2.removeEventListener('click', () => {});

        estado.encontradas++;
        estado.voltedas = [];
        estado.bloqueado = false;

        // En 2P sumar punto al jugador actual
        if (estado.modo === '2p') {
          if (estado.turno === 1) estado.scoreJ1++;
          else estado.scoreJ2++;
          actualizarMarcador2P();
          // En 2P si encuentras par, sigues jugando (no cambia turno)
        }

        actualizarHeader();

        // ¿Terminó el juego?
        if (estado.encontradas === estado.totalPares) {
          clearInterval(estado.intervaloTiempo);
          setTimeout(() => mostrarResultado(), 600);
        }
      }, 400);

    } else {
      // NO ES PAR — animar error y voltear de regreso
      const div1 = document.querySelector(`.carta[data-id="${id1}"]`);
      const div2 = document.querySelector(`.carta[data-id="${id2}"]`);
      div1.classList.add('error');
      div2.classList.add('error');

      setTimeout(() => {
        carta1.volteada = false;
        carta2.volteada = false;
        div1.classList.remove('volteada', 'error');
        div2.classList.remove('volteada', 'error');

        estado.voltedas = [];
        estado.bloqueado = false;

        // En 2P cambiar turno al fallar
        if (estado.modo === '2p') {
          estado.turno = estado.turno === 1 ? 2 : 1;
          actualizarMarcador2P();
          actualizarHeader();
        }
      }, 900);
    }
  }
}

// ================================
// ACTUALIZAR HEADER
// ================================
function actualizarHeader() {
  document.getElementById('turno-txt').textContent =
    estado.modo === '2p' ? `J${estado.turno}` : 'Tú';
  document.getElementById('pares-txt').textContent =
    `${estado.encontradas}/${estado.totalPares}`;
  document.getElementById('intentos-txt').textContent = estado.intentos;
}

// ================================
// ACTUALIZAR MARCADOR 2P
// ================================
function actualizarMarcador2P() {
  document.getElementById('score-j1').textContent = estado.scoreJ1;
  document.getElementById('score-j2').textContent = estado.scoreJ2;

  const j1 = document.querySelector('.score-j:first-child');
  const j2 = document.querySelector('.score-j:last-child');
  j1.classList.toggle('activo', estado.turno === 1);
  j2.classList.toggle('activo', estado.turno === 2);
}

// ================================
// MOSTRAR RESULTADO
// ================================
function mostrarResultado() {
  let emoji, titulo, msg;

  if (estado.modo === '1p') {
    emoji  = '🏆';
    titulo = '¡Completaste el memorama!';
    msg    = 'Aquí están tus estadísticas:';
  } else {
    if (estado.scoreJ1 > estado.scoreJ2) {
      emoji  = '🏆';
      titulo = '¡Jugador 1 gana!';
      msg    = `J1: ${estado.scoreJ1} pares | J2: ${estado.scoreJ2} pares`;
    } else if (estado.scoreJ2 > estado.scoreJ1) {
      emoji  = '🏆';
      titulo = '¡Jugador 2 gana!';
      msg    = `J1: ${estado.scoreJ1} pares | J2: ${estado.scoreJ2} pares`;
    } else {
      emoji  = '🤝';
      titulo = '¡Empate!';
      msg    = `Ambos encontraron ${estado.scoreJ1} pares`;
    }
  }

  document.getElementById('resultado-emoji').textContent  = emoji;
  document.getElementById('resultado-titulo').textContent = titulo;
  document.getElementById('resultado-msg').textContent    = msg;

  // Stats finales
  const statsEl = document.getElementById('stats-finales');
  statsEl.innerHTML = '';

  const stats = [
    { label: 'Tiempo',    valor: `${estado.tiempoSegundos}s` },
    { label: 'Intentos',  valor: estado.intentos },
    { label: 'Pares',     valor: `${estado.totalPares}/${estado.totalPares}` },
  ];

  if (estado.modo === '2p') {
    stats.push({ label: 'Pares J1', valor: estado.scoreJ1 });
    stats.push({ label: 'Pares J2', valor: estado.scoreJ2 });
  }

  stats.forEach(s => {
    const div = document.createElement('div');
    div.classList.add('stat-final');
    div.innerHTML = `
      <span class="stat-final-label">${s.label}</span>
      <span class="stat-final-valor">${s.valor}</span>
    `;
    statsEl.appendChild(div);
  });

  mostrar('pantalla-resultado');
}

// ================================
// BOTONES RESULTADO
// ================================
document.getElementById('btn-jugar-nuevo').addEventListener('click', () => {
  iniciarJuego();
});

document.getElementById('btn-menu').addEventListener('click', () => {
  clearInterval(estado.intervaloTiempo);
  mostrar('pantalla-menu');
});

document.getElementById('btn-reiniciar-juego').addEventListener('click', () => {
  clearInterval(estado.intervaloTiempo);
  mostrar('pantalla-menu');
});