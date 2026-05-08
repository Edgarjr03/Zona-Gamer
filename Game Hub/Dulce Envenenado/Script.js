// ═══════════════════════════════════
// ESTADO GLOBAL
// ═══════════════════════════════════
let G = {}

const CANDY = '🍬'
const POISON_COUNT = 3
const DIFF = {
  easy:   { cols: 3, rows: 4 },
  medium: { cols: 4, rows: 5 },
  hard:   { cols: 5, rows: 6 }
}
const DICE_FACES = ['⚀','⚁','⚂','⚃','⚄','⚅']

// ═══════════════════════════════════
// NAVEGACIÓN
// ═══════════════════════════════════
function goTo(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'))
  document.getElementById(id).classList.add('active')
  window.scrollTo(0, 0)
}

// ═══════════════════════════════════
// HELPERS
// ═══════════════════════════════════
function makeCandies(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    poisoned: false,
    poisonMarked: false,
    eaten: false,
    revealed: false
  }))
}

function placePoisonRandom(candies, n) {
  let idxs = [...Array(candies.length).keys()]
  for (let i = idxs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idxs[i], idxs[j]] = [idxs[j], idxs[i]]
  }
  idxs.slice(0, n).forEach(i => candies[i].poisoned = true)
}

function showModal(emoji, title, msg, actions) {
  document.getElementById('modal-emoji').textContent = emoji
  document.getElementById('modal-title').textContent = title
  document.getElementById('modal-msg').innerHTML = msg
  const act = document.getElementById('modal-actions')
  act.innerHTML = ''
  actions.forEach(a => {
    const b = document.createElement('button')
    b.className = a.primary ? 'btn-red' : 'btn-outline'
    b.textContent = a.label
    b.onclick = () => { closeModal(); a.fn() }
    act.appendChild(b)
  })
  document.getElementById('modal').classList.add('open')
}

function closeModal() {
  document.getElementById('modal').classList.remove('open')
}

function confirmBack() {
  showModal('⚠️', '¿SALIR?', 'Perderás el progreso actual.', [
    { label: 'SÍ, SALIR', primary: true, fn: () => goTo('screen-menu') },
    { label: 'CANCELAR', fn: () => {} }
  ])
}

// Pantalla de cobertura para cambio de turno secreto
function showCover(msg, sub, btnLabel, onContinue) {
  const cover = document.getElementById('cover-screen')
  document.getElementById('cover-msg').innerHTML = msg
  document.getElementById('cover-sub').textContent = sub
  document.getElementById('cover-btn').textContent = btnLabel
  document.getElementById('cover-btn').onclick = () => {
    cover.classList.add('hidden')
    onContinue()
  }
  cover.classList.remove('hidden')
}

// ═══════════════════════════════════
// MODO 1 JUGADOR
// ═══════════════════════════════════
function start1P(diff) {
  const { cols, rows } = DIFF[diff]
  const count = cols * rows
  const candies = makeCandies(count)
  placePoisonRandom(candies, POISON_COUNT)

  G = {
    mode: '1p', diff,
    cols, rows,
    candies,
    poisonEaten: 0,
    goodEaten: 0,
    goodTotal: count - POISON_COUNT,
    phase: 'play'
  }

  goTo('screen-1p')
  render1P()
}

function render1P() {
  const remaining = G.goodTotal - G.goodEaten
  document.getElementById('status-1p').innerHTML = `
    <div class="status-item">DULCES BUENOS: <span>${remaining}</span></div>
    <div class="status-item">ENVENENADOS COMIDOS: <span style="color:var(--red)">${G.poisonEaten} / ${POISON_COUNT}</span></div>
  `
  document.getElementById('turn-1p').textContent = '🍬 ¡ELIGE UN DULCE!'

  const board = document.getElementById('board-1p')
  board.style.gridTemplateColumns = `repeat(${G.cols}, 70px)`
  board.innerHTML = ''

  G.candies.forEach((c, i) => {
    const el = document.createElement('div')
    el.className = 'candy'

    if (c.eaten) {
      el.classList.add('eaten')
      el.textContent = c.poisoned ? '💀' : '✅'
    } else if (c.poisoned && c.revealed) {
      el.classList.add('poisoned-reveal')
      el.textContent = '☠️'
    } else {
      el.textContent = CANDY
      el.onclick = () => eat1P(i)
    }

    board.appendChild(el)
  })
}

function eat1P(idx) {
  if (G.phase !== 'play') return
  const c = G.candies[idx]
  if (c.eaten) return

  c.eaten = true

  if (c.poisoned) {
    c.revealed = true
    G.poisonEaten++
    render1P()

    if (G.poisonEaten >= POISON_COUNT) {
      G.candies.forEach(x => { if (x.poisoned) x.revealed = true })
      render1P()
      setTimeout(() => {
        showModal('💀', '¡HAS PERDIDO!', 'Comiste los 3 dulces envenenados...', [
          { label: 'REINTENTAR', primary: true, fn: () => start1P(G.diff) },
          { label: 'MENÚ', fn: () => goTo('screen-menu') }
        ])
      }, 400)
    } else {
      setTimeout(() => {
        showModal('🤢', '¡LÁSTIMA!', `¡Dulce envenenado! Te quedan ${POISON_COUNT - G.poisonEaten} venenos por evitar.`, [
          { label: 'CONTINUAR', primary: true, fn: () => {} }
        ])
      }, 200)
    }
  } else {
    G.goodEaten++
    render1P()

    if (G.goodEaten >= G.goodTotal) {
      G.candies.forEach(x => { if (x.poisoned) x.revealed = true })
      render1P()
      setTimeout(() => {
        showModal('🏆', '¡FELICIDADES!', '¡Comiste todos los dulces buenos sin envenenarte!', [
          { label: 'JUGAR DE NUEVO', primary: true, fn: () => start1P(G.diff) },
          { label: 'MENÚ', fn: () => goTo('screen-menu') }
        ])
      }, 400)
    } else {
      setTimeout(() => {
        showModal('🎉', '¡ENHORABUENA!', '¡Dulce delicioso! Sigue así 😋', [
          { label: 'CONTINUAR', primary: true, fn: () => {} }
        ])
      }, 200)
    }
  }
}

// ═══════════════════════════════════
// DADO 2P
// ═══════════════════════════════════
let diceState = { diff: null, rolled: false }

function start2PDice(diff) {
  diceState = { diff, rolled: false }
  document.getElementById('dice-msg').textContent = 'Haz clic en el dado para decidir quién envenena primero'
  document.getElementById('dice-result').textContent = ''
  document.getElementById('dice-el').textContent = '🎲'
  goTo('screen-dice')
}

function rollDice() {
  if (diceState.rolled) return
  const dice = document.getElementById('dice-el')
  dice.classList.add('rolling')

  let count = 0
  const interval = setInterval(() => {
    dice.textContent = DICE_FACES[Math.floor(Math.random() * 6)]
    count++
    if (count >= 14) {
      clearInterval(interval)
      dice.classList.remove('rolling')
      const val = Math.floor(Math.random() * 6) + 1
      dice.textContent = DICE_FACES[val - 1]
      const winner = val <= 3 ? 1 : 2
      diceState.result = winner
      diceState.rolled = true

      document.getElementById('dice-result').innerHTML =
        `<span style="color:var(--red);font-family:'Press Start 2P',monospace;font-size:9px;">¡JUGADOR ${winner} ENVENENA PRIMERO!</span>`
      document.getElementById('dice-msg').textContent = `Salió ${val}`

      setTimeout(() => start2P(diceState.diff, winner), 1400)
    }
  }, 80)
}

// ═══════════════════════════════════
// MODO 2 JUGADORES
// ═══════════════════════════════════
function start2P(diff, poisonPlayer) {
  const { cols, rows } = DIFF[diff]
  const count = cols * rows

  G = {
    mode: '2p', diff,
    cols, rows,
    boards: [
      { candies: makeCandies(count), poisonSet: false, poisonCount: 0, poisonEaten: 0, goodEaten: 0, goodTotal: count - POISON_COUNT },
      { candies: makeCandies(count), poisonSet: false, poisonCount: 0, poisonEaten: 0, goodEaten: 0, goodTotal: count - POISON_COUNT }
    ],
    poisonTurn: poisonPlayer,
    eatTurn: poisonPlayer === 1 ? 2 : 1,
    phase: 'poison'
  }

  goTo('screen-2p')
  // Mostrar pantalla de cobertura para que el jugador correcto tome el control
  showCover(
    `JUGADOR ${poisonPlayer}<br>ES TU TURNO`,
    'COLOCA LOS DULCES ENVENENADOS',
    '▶ ESTOY LISTO',
    () => render2P()
  )
}

function render2P() {
  // Scoreboard
  const sb = document.getElementById('scoreboard-2p')
  sb.innerHTML = G.boards.map((b, i) => `
    <div class="score-card ${G.phase === 'eat' && G.eatTurn === i + 1 ? 'active-turn' : ''}">
      <div class="score-card-name">JUGADOR ${i + 1}</div>
      <div class="score-card-val">${b.goodEaten}</div>
      <div class="score-card-label">dulces buenos</div>
    </div>
  `).join('')

  // Turn box
  const turnEl = document.getElementById('turn-2p')
  if (G.phase === 'poison') {
    const placed = G.boards[G.poisonTurn - 1].poisonCount
    const rivalNum = G.poisonTurn === 1 ? 2 : 1
    turnEl.innerHTML = `J${G.poisonTurn}: ENVENENA EL TABLERO DE J${rivalNum} (${placed}/${POISON_COUNT})`
  } else {
    turnEl.innerHTML = `JUGADOR ${G.eatTurn}: ELIGE UN DULCE`
  }

  // Boards
  const bw = document.getElementById('boards-2p')
  bw.innerHTML = ''

  G.boards.forEach((b, bi) => {
    const section = document.createElement('div')
    section.className = 'board-section'

    const label = document.createElement('div')
    label.className = 'board-label'
    label.textContent = `TABLERO J${bi + 1}`
    section.appendChild(label)

    const board = document.createElement('div')
    board.className = 'board'
    board.style.gridTemplateColumns = `repeat(${G.cols}, 70px)`

    b.candies.forEach((c, ci) => {
      const el = document.createElement('div')
      el.className = 'candy'

      if (c.eaten) {
        el.classList.add('eaten')
        el.textContent = c.poisoned ? '💀' : '✅'
      } else if (c.poisoned && c.revealed) {
        el.classList.add('poisoned-reveal')
        el.textContent = '☠️'
      } else {
        // En fase veneno: el que envenena ve sus marcas en el tablero RIVAL
        // pero solo él las ve — el otro jugador NO debe estar mirando (cover screen)
        if (G.phase === 'poison' && c.poisonMarked) {
          el.classList.add('poison-select')
          el.textContent = CANDY
          const mark = document.createElement('span')
          mark.className = 'poison-mark'
          mark.textContent = '☠'
          el.appendChild(mark)
        } else {
          el.textContent = CANDY
        }

        // Quién puede hacer clic en qué
        if (G.phase === 'poison') {
          // El que envenena hace clic en el tablero del RIVAL
          const rivalIdx = G.poisonTurn === 1 ? 1 : 0
          if (bi === rivalIdx && !c.poisonMarked && b.poisonCount < POISON_COUNT) {
            el.onclick = () => markPoison2P(bi, ci)
          } else {
            el.classList.add('no-click')
          }
        } else if (G.phase === 'eat') {
          // El que come hace clic en SU PROPIO tablero
          const ownIdx = G.eatTurn - 1
          if (bi === ownIdx) {
            el.onclick = () => eat2P(bi, ci)
          } else {
            el.classList.add('no-click')
          }
        }
      }

      board.appendChild(el)
    })

    section.appendChild(board)
    bw.appendChild(section)
  })
}

function markPoison2P(boardIdx, candyIdx) {
  const b = G.boards[boardIdx]
  const c = b.candies[candyIdx]
  if (c.poisonMarked || b.poisonCount >= POISON_COUNT) return

  c.poisonMarked = true
  c.poisoned = true
  b.poisonCount++
  render2P()

  if (b.poisonCount >= POISON_COUNT) {
    b.poisonSet = true

    const otherIdx = boardIdx === 0 ? 1 : 0
    const otherBoard = G.boards[otherIdx]

    if (!otherBoard.poisonSet) {
      // Limpiar marcas visuales ANTES de pasar al otro jugador
      G.boards.forEach(bd => bd.candies.forEach(c => { c.poisonMarked = false }))
      G.poisonTurn = G.poisonTurn === 1 ? 2 : 1
      const rivalNum = G.poisonTurn === 1 ? 2 : 1

      showCover(
        `JUGADOR ${G.poisonTurn}<br>ES TU TURNO`,
        'COLOCA LOS DULCES ENVENENADOS',
        '▶ ESTOY LISTO',
        () => render2P()
      )
    } else {
      // Ambos pusieron veneno
      // Limpiar TODAS las marcas visuales de veneno
      G.boards.forEach(bd => bd.candies.forEach(c => { c.poisonMarked = false }))
      G.phase = 'eat'

      showCover(
        `JUGADOR ${G.eatTurn}<br>EMPIEZA A COMER`,
        '¡EL VENENO ESTÁ PUESTO!',
        '▶ ESTOY LISTO',
        () => render2P()
      )
    }
  }
}

function eat2P(boardIdx, candyIdx) {
  if (G.phase !== 'eat') return
  const ownIdx = G.eatTurn - 1
  if (boardIdx !== ownIdx) return

  const b = G.boards[boardIdx]
  const c = b.candies[candyIdx]
  if (c.eaten) return

  c.eaten = true

  if (c.poisoned) {
    c.revealed = true
    b.poisonEaten++
    render2P()

    if (b.poisonEaten >= POISON_COUNT) {
      // Revelar venenos restantes
      b.candies.forEach(x => { if (x.poisoned) x.revealed = true })
      render2P()
      const winner = G.eatTurn === 1 ? 2 : 1
      setTimeout(() => {
        showModal('💀', `¡JUGADOR ${G.eatTurn} PERDIÓ!`,
          `¡Comió los 3 dulces envenenados! ¡Jugador ${winner} gana la ronda!`, [
          { label: 'JUGAR DE NUEVO', primary: true, fn: () => start2PDice(G.diff) },
          { label: 'MENÚ', fn: () => goTo('screen-menu') }
        ])
      }, 400)
      return
    }

    // Cambiar turno tras envenenado
    const next = G.eatTurn === 1 ? 2 : 1
    setTimeout(() => {
      showModal('🤢', `¡DULCE ENVENENADO!`,
        `¡Lástima Jugador ${G.eatTurn}! Quedan ${POISON_COUNT - b.poisonEaten} venenos en tu tablero.`, [
        { label: 'CONTINUAR', primary: true, fn: () => switchEatTurn() }
      ])
    }, 300)

  } else {
    b.goodEaten++
    render2P()

    if (b.goodEaten >= b.goodTotal) {
      b.candies.forEach(x => { if (x.poisoned) x.revealed = true })
      render2P()
      setTimeout(() => {
        showModal('🏆', `¡JUGADOR ${G.eatTurn} GANÓ!`,
          '¡Comió todos los dulces buenos! ¡El rival se queda con los venenos!', [
          { label: 'JUGAR DE NUEVO', primary: true, fn: () => start2PDice(G.diff) },
          { label: 'MENÚ', fn: () => goTo('screen-menu') }
        ])
      }, 400)
      return
    }

    setTimeout(() => {
      showModal('🎉', '¡ENHORABUENA!',
        `¡Dulce delicioso Jugador ${G.eatTurn}! Ahora le toca al rival.`, [
        { label: 'CONTINUAR', primary: true, fn: () => switchEatTurn() }
      ])
    }, 200)
  }
}

function switchEatTurn() {
  G.eatTurn = G.eatTurn === 1 ? 2 : 1
  showCover(
    `JUGADOR ${G.eatTurn}<br>ES TU TURNO`,
    'ELIGE UN DULCE',
    '▶ ESTOY LISTO',
    () => render2P()
  )
}