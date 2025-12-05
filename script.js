let snakeSection;
let snakeCanvas;
let heroBox;
let discoverButton;
let codeMessage;
let codeForm;
let codeInput;
let codeSubmit;
let ctx;

let boxAwakened = false;
let gameActive = false;
let failedAttempts = 0;

const GRID_SIZE = 20;
let TILE_SIZE;

let snake = [];
let food = {};
let score = 0;
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let gameSpeed = 100;
let speedIncrease = 1;
let gameOver = false;
let gamePaused = false;

document.addEventListener("DOMContentLoaded", () => {
  snakeSection = document.querySelector(".snake-section");
  snakeCanvas = document.getElementById("snakeCanvas");
  heroBox = document.querySelector(".hero-box");
  discoverButton = document.getElementById("btn-decouvrir");
  codeMessage = document.getElementById("codeMessage");
  codeForm = document.getElementById("codeForm");
  codeInput = document.getElementById("codeInput");
  codeSubmit = document.querySelector(".code-submit");

  if (snakeCanvas) {
    ctx = snakeCanvas.getContext("2d");
    TILE_SIZE = snakeCanvas.width / GRID_SIZE;
  }
  if (heroBox) {
    const boxGlow = heroBox.querySelector(".box-glow");
    const boxBody = heroBox.querySelector(".box-body");
    
    heroBox.addEventListener("mousemove", (e) => {
      const rect = heroBox.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      
      const xPercent = x / rect.width;
      const yPercent = y / rect.height;
      
      
      
      let hue = 270 + (xPercent * 60); 
      let saturation = 80 + (yPercent * 20); 
      let lightness = 50 + (yPercent * 10);
      
      if (boxGlow) {
        boxGlow.style.filter = `hue-rotate(${hue}deg) saturate(${saturation}%)`;
      }
      
      if (boxBody) {
        
        const glowIntensity = 30 + (xPercent * 30);
        boxBody.style.boxShadow = `
          0 20px 40px rgba(0, 0, 0, 0.7),
          0 0 ${glowIntensity}px rgba(255, ${122 + xPercent * 50}, 217, ${0.3 + yPercent * 0.2}),
          0 0 ${glowIntensity * 0.7}px rgba(108, 240, 255, ${0.3 + (1 - yPercent) * 0.2})
        `;
      }
    });
    
    heroBox.addEventListener("mouseleave", () => {
      if (boxGlow) {
        boxGlow.style.filter = "";
      }
      if (boxBody) {
        boxBody.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.7)";
      }
      
      
      heroBox.classList.remove("glowing");
      
      
      const boxLid = heroBox.querySelector(".box-lid");
      if (boxLid) {
        boxLid.classList.remove("opening");
      }
      clearTimeout(hoverTimeout);
    });

    
    heroBox.addEventListener("mouseenter", () => {
      heroBox.classList.add("glowing");
    });


    
    let hoverTimeout;
    const boxLid = heroBox.querySelector(".box-lid");
    
    heroBox.addEventListener("mouseenter", () => {
      hoverTimeout = setTimeout(() => {
        if (boxLid && !boxAwakened) {
          boxLid.classList.add("opening");
          playBoxOpeningSound();
        }
      }, 3000); 
    });
  }

  
  const secretLetters = document.querySelector(".secret-letters");
  if (secretLetters) {
    const highlightLetters = secretLetters.querySelectorAll(".highlight-letter");
    let clickedLetters = new Set();
    
    highlightLetters.forEach((letter, index) => {
      letter.style.cursor = "pointer";
      
      letter.addEventListener("click", (e) => {
        e.stopPropagation();
        clickedLetters.add(index);
        
        
        if (clickedLetters.size === highlightLetters.length) {
          showSecretMessage(secretLetters);
          clickedLetters.clear();
        }
        
        
        letter.style.transform = "scale(1.2)";
        setTimeout(() => {
          letter.style.transform = "scale(1.1)";
        }, 100);
      });
      
      letter.addEventListener("mouseenter", () => {
        letter.style.filter = "brightness(1.5)";
      });
      
      letter.addEventListener("mouseleave", () => {
        letter.style.filter = "brightness(1)";
      });
    });
  }

  
  startMysteriousMessages();
  
  
  startBoxVoice();
  
  
  startHeartbeat();

  
  initializeEventListeners();
});


function showSecretMessage(element) {
  const message = element.getAttribute("data-secret");
  
  
  let existingMessage = element.nextElementSibling;
  if (existingMessage && existingMessage.classList.contains("secret-message")) {
    existingMessage.remove();
  }
  
  
  const messageDiv = document.createElement("div");
  messageDiv.className = "secret-message show";
  messageDiv.textContent = "✨ " + message;
  element.parentElement.insertBefore(messageDiv, element.nextElementSibling);
  
  
  playSecretMessageSound();
  
  
  setTimeout(() => {
    messageDiv.style.opacity = "0";
    messageDiv.style.transform = "translateY(10px)";
    setTimeout(() => {
      messageDiv.remove();
    }, 300);
  }, 4000);
}


function playSecretMessageSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    
    const notes = [659.25, 783.99, 1046.50]; 
    
    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      
      osc.connect(gain);
      gain.connect(audioContext.destination);
      
      osc.frequency.value = freq;
      osc.type = "sine";
      
      gain.gain.setValueAtTime(0.15, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.2);
      
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.2);
    });
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function initSnakeGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  food = { x: 15, y: 10 };
  score = 0;
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  gameOver = false;
  gamePaused = false;
  gameSpeed = 100;
  speedIncrease = 1;
}


function generateFood() {
  let newFood;
  let isOnSnake = true;
  
  while (isOnSnake) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
  }
  
  return newFood;
}


let gameControlsListener = (event) => {
  if (!gameActive) return;

  const key = event.key.toLowerCase();

  
  if (key === "arrowup" || key === "w") {
    if (direction.y === 0) nextDirection = { x: 0, y: -1 };
    event.preventDefault();
  } else if (key === "arrowdown" || key === "s") {
    if (direction.y === 0) nextDirection = { x: 0, y: 1 };
    event.preventDefault();
  } else if (key === "arrowleft" || key === "a") {
    if (direction.x === 0) nextDirection = { x: -1, y: 0 };
    event.preventDefault();
  } else if (key === "arrowright" || key === "d") {
    if (direction.x === 0) nextDirection = { x: 1, y: 0 };
    event.preventDefault();
  } else if (event.key === " ") {
    
    gamePaused = !gamePaused;
    event.preventDefault();
  }
};

document.addEventListener("keydown", gameControlsListener);


function updateGame() {
  if (gameOver || gamePaused) return;

  direction = nextDirection;

  
  const head = { 
    x: snake[0].x + direction.x, 
    y: snake[0].y + direction.y 
  };

  
  if (head.x < 0) head.x = GRID_SIZE - 1;
  if (head.x >= GRID_SIZE) head.x = 0;
  if (head.y < 0) head.y = GRID_SIZE - 1;
  if (head.y >= GRID_SIZE) head.y = 0;

  
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    food = generateFood();
    
    
    if (score % 100 === 0 && gameSpeed > 40) {
      gameSpeed -= 5;
      speedIncrease += 0.1;
    }
    playEatSound();
  } else {
    snake.pop();
  }
}


function drawGame() {
  
  const gradient = ctx.createRadialGradient(
    snakeCanvas.width / 2,
    snakeCanvas.height / 2,
    0,
    snakeCanvas.width / 2,
    snakeCanvas.height / 2,
    snakeCanvas.width
  );
  gradient.addColorStop(0, "#1a1a3a");
  gradient.addColorStop(1, "#0a0a1a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

  
  ctx.strokeStyle = "rgba(108, 240, 255, 0.1)";
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * TILE_SIZE, 0);
    ctx.lineTo(i * TILE_SIZE, snakeCanvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * TILE_SIZE);
    ctx.lineTo(snakeCanvas.width, i * TILE_SIZE);
    ctx.stroke();
  }

  
  snake.forEach((segment, index) => {
    const hue = (index * 5) % 360;
    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
    ctx.shadowColor = "rgba(108, 240, 255, 0.8)";
    ctx.shadowBlur = 8;
    ctx.fillRect(
      segment.x * TILE_SIZE + 1,
      segment.y * TILE_SIZE + 1,
      TILE_SIZE - 2,
      TILE_SIZE - 2
    );
    
    
    if (index === 0) {
      ctx.fillStyle = "white";
      ctx.beginPath();
      const eyeSize = TILE_SIZE / 6;
      const eyeX = segment.x * TILE_SIZE + TILE_SIZE / 2 + (direction.x * eyeSize);
      const eyeY = segment.y * TILE_SIZE + TILE_SIZE / 2 + (direction.y * eyeSize);
      ctx.arc(eyeX, eyeY, eyeSize, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  
  const foodPulse = Math.sin(Date.now() / 200) * 2 + 8;
  ctx.fillStyle = "#ff6ec7";
  ctx.shadowColor = "rgba(255, 110, 199, 0.9)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(
    food.x * TILE_SIZE + TILE_SIZE / 2,
    food.y * TILE_SIZE + TILE_SIZE / 2,
    foodPulse,
    0,
    Math.PI * 2
  );
  ctx.fill();

  
  ctx.shadowColor = "transparent";

  
  displayGameUI();
}


function displayGameUI() {
  ctx.fillStyle = "rgba(108, 240, 255, 0.9)";
  ctx.font = "16px Poppins";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${score}`, 10, 25);

  ctx.fillStyle = "rgba(255, 122, 217, 0.7)";
  ctx.textAlign = "right";
  ctx.fillText(`Speed: ${speedIncrease.toFixed(1)}x`, snakeCanvas.width - 10, 25);

  if (gamePaused) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.font = "bold 24px Poppins";
    ctx.textAlign = "center";
    ctx.fillText("PAUSE", snakeCanvas.width / 2, snakeCanvas.height / 2);
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    ctx.fillStyle = "#ff6ec7";
    ctx.font = "bold 28px Poppins";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", snakeCanvas.width / 2, snakeCanvas.height / 2 - 30);
    ctx.fillStyle = "#6cf0ff";
    ctx.font = "16px Poppins";
    ctx.fillText(`Final Score: ${score}`, snakeCanvas.width / 2, snakeCanvas.height / 2 + 10);
    ctx.font = "12px Poppins";
    ctx.fillText("Appuyez sur R pour rejouer", snakeCanvas.width / 2, snakeCanvas.height / 2 + 35);
  }
}


function endGame() {
  gameOver = true;
  playGameOverSound();
}


let lastUpdateTime = 0;
function gameLoop(currentTime) {
  if (currentTime - lastUpdateTime > gameSpeed) {
    updateGame();
    lastUpdateTime = currentTime;
  }
  drawGame();
  requestAnimationFrame(gameLoop);
}


function startSnakeGame() {
  console.log("🐍 Jeu Snake activé !");
  initSnakeGame();
  gameActive = true;
  requestAnimationFrame(gameLoop);
}


function playEatSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 600;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (e) {
    console.log("Audio non disponible");
  }
}

function playGameOverSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function playBoxOpeningSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(200, now);
    oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.4);
    
    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.05, now + 0.4);
    
    oscillator.start(now);
    oscillator.stop(now + 0.4);
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function startMysteriousMessages() {
  const mysteriouxMessage = document.getElementById("mysteriouxMessage");
  if (!mysteriouxMessage) return;
  
  const messages = [
    "Ne lui tournez jamais le dos.",
    "Elle n'a pas toujours été vide.",
    "Vous avez déjà réveillé un secret aujourd'hui ?",
    "Quelque chose respire à l'intérieur...",
    "Les secrets ont des yeux.",
    "Elle attend... depuis longtemps.",
    "As-tu remarqué les lettres brillantes ?",
    "Le serpent dort, mais il rêve.",
    "Des boîtes contiennent d'autres boîtes.",
    "Pourquoi es-tu revenu ?",
    "Elle te regarde même quand tu ne la regardes pas.",
    "Certains codes ne se tapent pas.",
    "La vraie magie n'est jamais visible.",
    "Tu es plus près que tu ne le crois."
  ];
  
  function displayRandomMessage() {
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    mysteriouxMessage.textContent = "✨ " + randomMessage;
    mysteriouxMessage.style.animation = "none";
    
    
    setTimeout(() => {
      mysteriouxMessage.style.animation = "fadeInOut 8s ease-in-out";
    }, 10);
  }
  
  
  displayRandomMessage();
  setInterval(displayRandomMessage, 20000);
}


function startBoxVoice() {
  const boxVoice = document.getElementById("boxVoice");
  if (!boxVoice) return;
  
  const boxVoiceMessages = [
    "Je t'ai vu cliquer… pourquoi as-tu fait ça ?",
    "Tu aimes explorer... c'est dangereux.",
    "Quelqu'un d'autre a essayé avant toi.",
    "Je sais ce que tu cherches.",
    "Veux-tu vraiment connaître mon secret ?",
    "Tu reviens sans cesse... pourquoi ?",
    "Les boîtes ne s'ouvrent pas seules.",
    "Un code... un simple code... tu vois ?",
    "Je parle aux gens qui osent m'écouter.",
    "Certains cliquent, d'autres réfléchissent.",
    "Tu es presque à la bonne réponse.",
    "Les lettres te parlent aussi ?",
    "Je te chuchote depuis le début.",
    "Reconnais-tu ma voix maintenant ?"
  ];
  
  function displayBoxVoice() {
    
    if (failedAttempts === 0 && Math.random() > 0.3) return;
    
    const randomVoiceMessage = boxVoiceMessages[Math.floor(Math.random() * boxVoiceMessages.length)];
    boxVoice.textContent = randomVoiceMessage;
    boxVoice.style.animation = "none";
    
    
    setTimeout(() => {
      boxVoice.style.animation = "fadeInOut 7s ease-in-out";
    }, 10);
  }
  
  
  setInterval(() => {
    displayBoxVoice();
  }, Math.random() * 20000 + 30000);
  
  
  setTimeout(displayBoxVoice, 10000);
}




function playWhisperSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    
    const bufferSize = audioContext.sampleRate * 0.3;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 0.1 - 0.05; 
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    
    const gainNode = audioContext.createGain();
    source.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    gainNode.gain.setValueAtTime(0.08, now); 
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    
    source.start(now);
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function playRetroBeepSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    
    oscillator.frequency.value = 800; 
    oscillator.type = "square"; 
    
    gainNode.gain.setValueAtTime(0.12, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function startHeartbeat() {
  function playHeartbeat() {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const now = audioContext.currentTime;
      
      
      const notes = [120, 140]; 
      
      notes.forEach((freq, index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.type = "sine";
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(0.06, now + index * 0.15); 
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.15 + 0.12);
        
        osc.start(now + index * 0.15);
        osc.stop(now + index * 0.15 + 0.12);
      });
    } catch (e) {
      console.log("Audio non disponible");
    }
  }
  
  
  setInterval(() => {
    playHeartbeat();
  }, Math.random() * 10000 + 30000);
  
  
  setTimeout(playHeartbeat, 15000);
}


function showCodeMessage(text, type) {
  if (!codeMessage) return;
  
  codeMessage.textContent = text;
  codeMessage.className = `code-message ${type}`;
  codeMessage.style.display = "block";
  
  
  setTimeout(() => {
    codeMessage.style.display = "none";
  }, 3000);
}


function verifyCode(inputCode) {
  
  const correctCode = "↑↑↓↓←→←→BA";
  
  if (inputCode === correctCode) {
    showCodeMessage("✅ Code Konami correct! Le serpent s'éveille...", "success");
    failedAttempts = 0;
    setTimeout(() => {
      activateSecret();
    }, 500);
    return true;
  } else {
    failedAttempts++;
    
    let errorMessage = "Code incorrect... Réessayez!";
    
    if (failedAttempts === 1) {
      errorMessage = "Pas bon... Essayez encore!";
    } else if (failedAttempts === 2) {
      errorMessage = "Toujours pas... Réfléchissez bien!";
    } else if (failedAttempts >= 3) {
      errorMessage = "Indice: C'est un code vidéo-ludique légendaire! Les flèches d'abord, puis deux lettres...";
      showCreativeHint();
    }
    
    showCodeMessage(errorMessage, "error");
    codeInput.value = "";
    codeInput.focus();
    return false;
  }
}


function showCreativeHint() {
  const hints = [
    "🎮 C'est le code Konami légendaire!",
    "🕹️ Légendaire! ↑↑↓↓←→←→BA!",

   
    "💡 Pense aux jeux vidéo classiques...",
   
  ];
  
  const randomHint = hints[Math.floor(Math.random() * hints.length)];
  
  
  const hintDiv = document.createElement("div");
  hintDiv.className = "creative-hint";
  hintDiv.textContent = randomHint;
  hintDiv.style.display = "block";
  
  const codeFormContainer = codeForm.parentElement;
  codeFormContainer.insertBefore(hintDiv, codeMessage);
  
  
  setTimeout(() => {
    hintDiv.style.opacity = "0";
    setTimeout(() => {
      hintDiv.remove();
    }, 300);
  }, 6000);
}



function showGuidanceModal() {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  
  overlay.innerHTML = `
    <div class="modal-content">
      <h2>🎁 Découvrez le Secret</h2>
      <p>Tu as trouvé le chemin vers les secrets...</p>
      <div class="modal-arrow">👇</div>
      <p><strong>Clique sur la Boîte Mystérieuse</strong> pour déverrouiller le code caché!</p>
      <button class="modal-button" onclick="this.closest('.modal-overlay').classList.add('closing'); setTimeout(() => this.closest('.modal-overlay').remove(), 400);">
        J'ai compris! ✨
      </button>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      overlay.classList.add("closing");
      setTimeout(() => overlay.remove(), 400);
    }
  });
}


function initializeEventListeners() {
  
  if (discoverButton) {
    discoverButton.addEventListener("click", () => {
      showGuidanceModal();
      heroBox.classList.add("hero-box--highlight");
      setTimeout(() => {
        heroBox.classList.remove("hero-box--highlight");
      }, 600);
    });
  }

  
  if (heroBox) {
    heroBox.addEventListener("click", () => {
      boxAwakened = true;
      heroBox.classList.add("hero-box--awake");
      
      
      playWhisperSound();
      
      
      if (codeForm) {
        codeForm.style.display = "flex";
        codeInput.focus();
      }
      console.log("🎁 La boîte est réveillée... Entrez le code secret!");
    });
  }

  
  if (codeInput) {
    codeInput.addEventListener("keydown", (event) => {
      
      const arrowMap = {
        "ArrowUp": "↑",
        "ArrowDown": "↓",
        "ArrowLeft": "←",
        "ArrowRight": "→"
      };

      if (event.key in arrowMap) {
        
        event.preventDefault();
        
        
        codeInput.value += arrowMap[event.key];
        playRetroBeepSound();
        
      } else if (event.key === "Enter") {
        
        const inputCode = codeInput.value.trim();
        if (inputCode) {
          verifyCode(inputCode);
        }
        event.preventDefault();
        
      } else if (event.key === "Backspace") {
        
        playRetroBeepSound();
        
      } else if (/^[a-zA-Z]$/.test(event.key)) {
        
        playRetroBeepSound();
      }
    });
  }

  
  if (codeSubmit) {
    codeSubmit.addEventListener("click", () => {
      const inputCode = codeInput.value.trim();
      if (inputCode) {
        verifyCode(inputCode);
      } else {
        showCodeMessage("⚠️ Veuillez entrer un code!", "error");
      }
    });
  }

  
  document.addEventListener("keydown", (e) => {
    if (gameActive && gameOver && e.key.toLowerCase() === "r") {
      initSnakeGame();
      e.preventDefault();
    }
  });
}


function activateSecret() {
  console.log("✨ SECRET DÉVERROUILLÉ : Snake activé !");
  playSecretActivationSound();

  if (snakeSection) {
    snakeSection.style.display = "block";
    snakeSection.classList.add("snake-section--reveal");
    snakeSection.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  startSnakeGame();
}


function playSecretActivationSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;

    
    const notes = [523.25, 659.25, 783.99]; 

    notes.forEach((freq, i) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = freq;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.2, now + i * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.15);

      oscillator.start(now + i * 0.1);
      oscillator.stop(now + i * 0.1 + 0.15);
    });
  } catch (e) {
    console.log("Audio non disponible");
  }
}


function initParallax() {
  const heroBox = document.querySelector(".hero-box");
  if (!heroBox) return;

  document.addEventListener("mousemove", (e) => {
    
    const xPercent = e.clientX / window.innerWidth;
    const yPercent = e.clientY / window.innerHeight;

    
    const xShift = (xPercent - 0.5) * 2; 
    const yShift = (yPercent - 0.5) * 2; 

    
    const xMove = xShift * 25;
    const yMove = yShift * 25;

    heroBox.style.transform = `translateX(${xMove}px) translateY(${yMove}px)`;
  });
}


initParallax();


function initScrollRevealer() {
  const sections = document.querySelectorAll(".section");
  
  const observerOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        
        setTimeout(() => {
          entry.target.classList.add("section-reveal");
        }, index * 150);
        
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    observer.observe(section);
  });
}


function initCrackEffects() {
  window.addEventListener("scroll", () => {
    const scrollPos = window.scrollY;
    
    
    if (scrollPos % 600 < 100 && Math.random() > 0.7) {
      const sections = document.querySelectorAll(".section");
      const randomSection = sections[Math.floor(Math.random() * sections.length)];
      
      if (randomSection) {
        randomSection.classList.add("section-crack");
        
        
        setTimeout(() => {
          randomSection.classList.remove("section-crack");
        }, 500);
      }
    }
  });
}


function initGlitchWords() {
  
  const glitchKeywords = [
    "secrets",
    "mystérieuse",
    "serpent",
    "Secrets",
    "Boîte",
    "ancien",
    "cache",
    "énigme",
    "caché"
  ];

  function replaceWordsWithGlitch(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      let text = node.textContent;
      let hasMatch = false;

      glitchKeywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, "gi");
        if (regex.test(text)) {
          hasMatch = true;
        }
      });

      if (hasMatch) {
        const span = document.createElement("span");
        let html = node.textContent;

        glitchKeywords.forEach(keyword => {
          const regex = new RegExp(`\\b${keyword}\\b`, "gi");
          html = html.replace(regex, `<span class="glitch-word">$&</span>`);
        });

        span.innerHTML = html;
        node.parentNode.replaceChild(span, node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && node.nodeName !== "SCRIPT") {
      Array.from(node.childNodes).forEach(child => {
        replaceWordsWithGlitch(child);
      });
    }
  }

  
  const mainContent = document.querySelector("main");
  if (mainContent) {
    replaceWordsWithGlitch(mainContent);
  }
}


document.addEventListener("DOMContentLoaded", () => {
  initScrollRevealer();
  initCrackEffects();
  initGlitchWords();
  initSecret6DoubleAction();
  initSecret7MultipleClicks();
  initSecret8HoverProlonged();
  initMysteriousEffects();
});






function initHiddenEye() {
  
  const eye = document.querySelector(".hidden-eye");
  let eyeViewCount = 0;

  if (eye) {
    
    setInterval(() => {
      if (Math.random() < 0.05) { 
        eye.style.animation = "none";
        setTimeout(() => {
          eye.style.animation = "eyeOpen 0.8s ease-in-out infinite";
        }, 50);
        eyeViewCount++;
        
        if (eyeViewCount % 3 === 0) {
          showHallucination("L'œil te voit...");
        }
      }
    }, 5000);
  }
}


const hallucinationMessages = [
  "L'œil te regarde...",
  "Quelque chose arrive...",
  "La boîte respire...",
  "Tu es observé...",
  "C'est presque l'heure...",
  "Elle se rapproche...",
  "Les secrets t'appellent...",
  "Peux-tu le sentir ?",
  "La boîte s'éveille...",
  "Reste vigilant...",
];

function showHallucination(message = null) {
  const msg = message || hallucinationMessages[Math.floor(Math.random() * hallucinationMessages.length)];
  const hallucination = document.createElement("div");
  hallucination.className = "hallucination-message";
  hallucination.textContent = msg;
  document.body.appendChild(hallucination);

  
  setTimeout(() => {
    hallucination.remove();
  }, 1000);
}


function startHallucinationCycle() {
  setInterval(() => {
    if (Math.random() < 0.3) { 
      showHallucination();
    }
  }, 30000 + Math.random() * 30000);
}


const userResponses = {
  scroll: [
    "Tu descends profond... c'est bon signe.",
    "Plus bas... toujours plus bas...",
    "Elle sait que tu explores.",
    "Continue ton chemin...",
    "L'abîme t'appelle.",
  ],
  click: [
    "Impatient(e), n'est-ce pas ?",
    "Tes clics sont entendus...",
    "Elle réagit à tes gestes.",
    "Plus fort... montre-lui ton intérêt.",
    "C'est un bon début.",
  ],
  keypress: [
    "Des lettres... elle aime les secrets écrits.",
    "Tape... écris tes désirs.",
    "Les mots ont du pouvoir ici.",
    "Elle lit chaque lettre.",
    "Correct... continue.",
  ],
  mousemove: [
    "Tes mouvements sont tracés...",
    "Elle suit chaque pas.",
    "Tu es dans son champ de vision.",
    "Ne t'arrête pas.",
    "Approche plus près.",
  ],
};

let lastResponseTime = 0;
const RESPONSE_COOLDOWN = 5000; 

function showAdaptiveResponse(type) {
  const now = Date.now();
  if (now - lastResponseTime < RESPONSE_COOLDOWN) return;

  lastResponseTime = now;
  const messages = userResponses[type] || [];
  if (messages.length === 0) return;

  const response = messages[Math.floor(Math.random() * messages.length)];
  const responseEl = document.createElement("div");
  responseEl.className = "adaptive-response";
  responseEl.textContent = response;
  document.body.appendChild(responseEl);

  
  setTimeout(() => {
    responseEl.classList.add("disappear");
    setTimeout(() => responseEl.remove(), 400);
  }, 3000);
}


function initMysteriousEffects() {
  initHiddenEye();
  startHallucinationCycle();

  
  window.addEventListener("scroll", () => {
    showAdaptiveResponse("scroll");
  });

  document.addEventListener("click", () => {
    showAdaptiveResponse("click");
  });

  document.addEventListener("keypress", () => {
    showAdaptiveResponse("keypress");
  });

  document.addEventListener("mousemove", () => {
    showAdaptiveResponse("mousemove");
  });
}


function initSecret6DoubleAction() {
  let boxClickedForSecret6 = false;
  const keysNeeded = ['s', 'e', 'c', 'r', 'e', 't'];
  let keysPressed = [];
  const secret6Hint = document.querySelector(".secret-6-hint");

  
  const heroBox = document.querySelector(".hero-box");
  if (heroBox) {
    heroBox.addEventListener("click", () => {
      boxClickedForSecret6 = true;
      if (secret6Hint) {
        secret6Hint.style.display = "block";
        secret6Hint.style.animation = "slideIn 0.3s ease-out";
      }
      console.log("🔑 Secret 6: En attente de code clavier S-E-C-R-E-T");
    });
  }

  
  document.addEventListener("keydown", (e) => {
    if (!boxClickedForSecret6) return;

    const key = e.key.toLowerCase();
    if (keysNeeded.includes(key)) {
      keysPressed.push(key);

      
      if (keysPressed.length === keysNeeded.length) {
        if (keysPressed.join('') === keysNeeded.join('')) {
          
          unlockSecret6();
          keysPressed = [];
          boxClickedForSecret6 = false;
          if (secret6Hint) secret6Hint.style.display = "none";
        } else {
          keysPressed = [];
        }
      }
    } else {
      keysPressed = [];
    }
  });
}

function unlockSecret6() {
  console.log("🔑 SECRET 6 DÉVERROUILLÉ!");
  const message = document.createElement("div");
  message.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: linear-gradient(135deg, rgba(100, 200, 255, 0.95), rgba(150, 100, 200, 0.95));
    padding: 30px 50px;
    border-radius: 15px;
    border: 3px solid rgba(100, 200, 255, 0.8);
    z-index: 9999;
    font-size: 1.3em;
    color: white;
    box-shadow: 0 0 40px rgba(100, 200, 255, 0.6);
    animation: slideIn 0.5s ease-out;
  `;
  message.innerHTML = `
    <strong>🔑 SECRET DÉVERROUILLÉ !</strong><br>
    <span style="font-size: 0.9em; opacity: 0.9;">
      Double action réussie ! Tu as trouvé le premier secret caché.<br>
      La boîte te reconnaît maintenant... 👁️
    </span>
  `;
  document.body.appendChild(message);

  
  document.body.style.animation = "crackLightning 0.3s ease-out";

  setTimeout(() => {
    message.style.animation = "fadeOut 0.5s ease-out";
    setTimeout(() => message.remove(), 500);
  }, 3000);
}


function initSecret7MultipleClicks() {
  const clickElement = document.querySelector(".secret-7-clickable");
  const reward = document.getElementById("secret-7-reward");
  const clickCounter = document.querySelector(".click-counter");
  let clickCount = 0;
  let clickTimeout;

  if (clickElement) {
    clickElement.addEventListener("click", () => {
      clickCount++;
      
      
      clickCounter.classList.remove("active");
      setTimeout(() => clickCounter.classList.add("active"), 10);
      
      clickCounter.textContent = `[${clickCount}/7 clics]`;

      
      clickElement.style.fontSize = (1 + (clickCount * 0.08)) + "em";
      clickElement.style.color = `rgb(${255 - clickCount * 10}, ${180 - clickCount * 5}, ${200 - clickCount * 15})`;

      
      clearTimeout(clickTimeout);
      clickTimeout = setTimeout(() => {
        clickCount = 0;
        clickCounter.textContent = `[${clickCount}/7 clics]`;
        clickElement.style.fontSize = "1em";
        clickElement.style.color = "#ffd9b3";
      }, 2000);

      
      if (clickCount >= 7) {
        unlockSecret7();
        clickCount = 0;
        clickCounter.textContent = `[${clickCount}/7 clics]`;
      }
    });
  }
}

function unlockSecret7() {
  console.log("🔑 SECRET 7 DÉVERROUILLÉ!");
  const reward = document.getElementById("secret-7-reward");
  if (reward) {
    reward.style.display = "block";
    
    
    for (let i = 0; i < 20; i++) {
      const confetti = document.createElement("div");
      confetti.innerHTML = "🎆";
      confetti.style.cssText = `
        position: fixed;
        left: ${Math.random() * 100}%;
        top: -20px;
        font-size: 2em;
        z-index: 9998;
        animation: particleFloat${(i % 3) + 1} 3s ease-in forwards;
        opacity: 0;
      `;
      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 3000);
    }
  }
}


function initSecret8HoverProlonged() {
  const hoverElement = document.querySelector(".secret-8-hoverable");
  const reward = document.getElementById("secret-8-reward");
  const hoverTimer = document.querySelector(".hover-timer");
  let hoverTimeout;
  let hoverActive = false;

  if (hoverElement) {
    hoverElement.addEventListener("mouseenter", () => {
      hoverActive = true;
      let timeRemaining = 3;
      
      if (hoverTimer) {
        hoverTimer.textContent = `(${timeRemaining}s)`;
      }

      hoverTimeout = setTimeout(() => {
        unlockSecret8();
      }, 3000);

      
      const timerInterval = setInterval(() => {
        if (hoverActive) {
          timeRemaining -= 0.1;
          if (hoverTimer) {
            hoverTimer.textContent = `(${timeRemaining.toFixed(1)}s)`;
          }
          if (timeRemaining <= 0) {
            clearInterval(timerInterval);
          }
        }
      }, 100);
    });

    hoverElement.addEventListener("mouseleave", () => {
      hoverActive = false;
      clearTimeout(hoverTimeout);
      if (hoverTimer) {
        hoverTimer.textContent = "";
      }
      hoverElement.classList.remove("hover-active");
    });

    
    setTimeout(() => {
      hoverElement.addEventListener("mouseenter", () => {
        setTimeout(() => {
          if (hoverActive) {
            hoverElement.classList.add("hover-active");
          }
        }, 500);
      });
    }, 100);
  }
}

function unlockSecret8() {
  console.log("🔑 SECRET 8 DÉVERROUILLÉ!");
  const reward = document.getElementById("secret-8-reward");
  const hoverElement = document.querySelector(".secret-8-hoverable");

  if (reward) {
    reward.style.display = "block";
  }

  if (hoverElement) {
    hoverElement.style.cursor = "default";
    hoverElement.style.opacity = "0.6";
  }

  
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: linear-gradient(135deg, rgba(138, 43, 226, 0.9), rgba(72, 209, 204, 0.9));
    padding: 20px 30px;
    border-radius: 10px;
    border: 2px solid rgba(138, 43, 226, 0.8);
    z-index: 9998;
    font-size: 1.1em;
    color: white;
    animation: slideIn 0.5s ease-out;
  `;
  notification.innerHTML = `💫 Secret de patience déverrouillé!`;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "fadeOut 0.5s ease-out";
    setTimeout(() => notification.remove(), 500);
  }, 3000);
}
