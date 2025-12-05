// === Clock ===
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  const formattedHours = hours.toString().padStart(2, "0");
  const formattedMinutes = minutes.toString().padStart(2, "0");
  const timeString = `${formattedHours}:${formattedMinutes}`;

  const statusTime = document.getElementById("status-time");
  if (statusTime) statusTime.innerText = timeString;

  const mainClock = document.getElementById("main-clock");
  if (mainClock) mainClock.innerText = timeString;

  const dateElement = document.querySelector("h2");
  if (dateElement) {
    const options = { weekday: "long", month: "long", day: "numeric" };
    dateElement.innerText = now.toLocaleDateString("en-US", options);
  }
}
updateClock();
setInterval(updateClock, 1000);

// === Slide to Unlock ===
const homeBar = document.getElementById("home-bar");
const homeScreen = document.getElementById("home-screen");
const lockScreen = document.getElementById("lock-screen");
const lockButton = document.getElementById("lock-button");
const blackScreen = document.getElementById("black-screen");
const calcApp = document.getElementById("app-calculator");

let isScreenOff = false;
let isLocked = true;
let startY = 0;
let currentDiff = 0;
let isDragging = false;
let isAppOpen = false;

// === Drag Functions ===
function startDrag(e) {
  if (!isLocked) return;
  isDragging = true;
  startY = e.type.includes("mouse") ? e.clientY : e.touches[0].clientY;
  lockScreen.style.transition = "none";
}

function onDrag(e) {
  if (!isDragging || !isLocked) return;
  const y = e.type.includes("mouse") ? e.clientY : e.touches[0].clientY;
  const diff = y - startY;

  if (diff < 0) {
    currentDiff = diff;
    lockScreen.style.transform = `translateY(${diff}px)`;

    const opacity = 1 + diff / 500;
    lockScreen.style.opacity = opacity > 0 ? opacity : 0;
  }
}

function endDrag() {
  if (!isDragging || !isLocked) return;
  isDragging = false;
  lockScreen.style.transition = "all 0.5s ease-out";

  if (currentDiff < -150) {
    unlockPhone();
  } else {
    resetLockScreen();
  }
  currentDiff = 0;
}

// === Unlock Phone ===
function unlockPhone() {
  lockScreen.classList.add("-translate-y-full", "opacity-0");

  if (isAppOpen) {
    if (calcApp) calcApp.style.opacity = "1";

    homeScreen.style.opacity = "0.5";
  } else {
    homeScreen.classList.remove("opacity-0", "scale-95");
    homeScreen.style.transform = "";
    homeScreen.style.opacity = "";
  }

  lockScreen.style.transform = "";
  lockScreen.style.opacity = "";
  isLocked = false;
}

function resetLockScreen() {
  lockScreen.style.transform = "translateY(0)";
  lockScreen.style.opacity = "1";

  if (isAppOpen && calcApp) {
    calcApp.style.opacity = "0";
  }
}

function lockPhone() {
  lockScreen.classList.remove("-translate-y-full", "opacity-0");

  if (isAppOpen) {
    if (calcApp) calcApp.style.opacity = "0";

    homeScreen.style.opacity = "0";
  } else {
    homeScreen.classList.add("opacity-0", "scale-95");
    homeScreen.style.transform = "";
    homeScreen.style.opacity = "";
  }

  resetLockScreen();
  isLocked = true;
}

// Event Listeners (Slide)
lockScreen.addEventListener("mousedown", startDrag);
window.addEventListener("mousemove", onDrag);
window.addEventListener("mouseup", endDrag);

lockScreen.addEventListener("touchstart", startDrag);
window.addEventListener("touchmove", onDrag);
window.addEventListener("touchend", endDrag);

// Power Button
if (lockButton) {
  lockButton.addEventListener("click", () => {
    if (isScreenOff) {
      blackScreen.classList.add("opacity-0", "pointer-events-none");
      blackScreen.classList.remove("opacity-100", "pointer-events-auto");
      isScreenOff = false;
    } else {
      blackScreen.classList.remove("opacity-0", "pointer-events-none");
      blackScreen.classList.add("opacity-100", "pointer-events-auto");
      isScreenOff = true;
      lockPhone();
    }
  });
}

// === Dynamic Island ===
const island = document.getElementById("dynamic-island");
const islandContent = document.createElement("div");
islandContent.className =
  "absolute inset-0 flex items-center justify-between px-6 opacity-0 transition-opacity duration-300 pointer-events-none";

islandContent.innerHTML = `
  <div class="flex items-center gap-3">
    <div class="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-xl shadow-lg">🎵</div>
    <div class="text-white text-xs leading-tight">
      <p class="font-bold">Love yourself</p>
      <p class="text-gray-400">Justin Bieber</p>
    </div>
  </div>
  <div class="flex gap-1 h-4 items-center">
    <div class="w-1 h-3 bg-green-400 rounded-full animate-pulse"></div>
    <div class="w-1 h-5 bg-green-400 rounded-full animate-pulse delay-75"></div>
    <div class="w-1 h-2 bg-green-400 rounded-full animate-pulse delay-150"></div>
    <div class="w-1 h-4 bg-green-400 rounded-full animate-pulse"></div>
  </div>
`;

const statusBar = document.getElementById("status-bar");

if (island) {
  island.appendChild(islandContent);
  island.classList.add("island-transition", "cursor-pointer", "z-[60]");

  let isIslandExpanded = false;

  island.addEventListener("click", () => {
    if (isIslandExpanded) {
      island.style.width = "126px";
      island.style.height = "36px";
      island.style.borderRadius = "24px";

      islandContent.style.opacity = "0";
      if (statusBar) statusBar.style.opacity = "1";

      isIslandExpanded = false;
    } else {
      island.style.width = "360px";
      island.style.height = "80px";
      island.style.borderRadius = "40px";

      islandContent.style.opacity = "1";
      if (statusBar) statusBar.style.opacity = "0";

      isIslandExpanded = true;
    }
  });
}

// === Calculator App System ===
function openApp(appName) {
  if (appName === "calculator") {
    calcApp.classList.remove("translate-y-full");
    homeScreen.style.transform = "scale(0.9)";
    homeScreen.style.opacity = "0.5";
    isAppOpen = true;
  }
}

function closeApp() {
  calcApp.classList.add("translate-y-full");
  homeScreen.style.transform = "scale(1)";
  homeScreen.style.opacity = "1";
  isAppOpen = false;
}

// 5. Home Bar Logic
if (homeBar) {
  homeBar.replaceWith(homeBar.cloneNode(true));
  const newHomeBar = document.getElementById("home-bar");

  newHomeBar.addEventListener("click", () => {
    if (isScreenOff) return;

    if (isLocked) {
      unlockPhone();
    } else if (isAppOpen) {
      closeApp();
    }
  });
}

// 6. Calculator Logic
const calcDisplay = document.getElementById("calc-display");
const calcButtons = document.querySelectorAll("#app-calculator button");

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetScreen = false;

function updateDisplay() {
  const number = parseFloat(currentInput);
  if (isNaN(number)) {
    if (calcDisplay) calcDisplay.innerText = "Error";
  } else {
    if (currentInput.length > 9) {
      if (calcDisplay) calcDisplay.innerText = number.toExponential(4);
    } else {
      if (calcDisplay) calcDisplay.innerText = currentInput;
    }
  }

  if (calcDisplay) {
    if (currentInput.length > 6) {
      calcDisplay.style.fontSize = "3rem";
    } else {
      calcDisplay.style.fontSize = "4.5rem";
    }
  }
}

function calculate() {
  let result;
  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);
  if (isNaN(prev) || isNaN(current)) return;

  switch (operator) {
    case "+":
      result = prev + current;
      break;
    case "-":
      result = prev - current;
      break;
    case "×":
      result = prev * current;
      break;
    case "÷":
      result = prev / current;
      break;
    default:
      return;
  }
  currentInput = result.toString();
  operator = null;
  previousInput = "";
}

if (calcButtons.length > 0) {
  calcButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.innerText;

      if (!isNaN(value) || value === ".") {
        if (shouldResetScreen) {
          currentInput = "";
          shouldResetScreen = false;
        }
        if (value === "." && currentInput.includes(".")) return;
        if (currentInput === "0" && value !== ".") {
          currentInput = value;
        } else {
          currentInput += value;
        }
        updateDisplay();
      } else if (value === "AC") {
        currentInput = "0";
        previousInput = "";
        operator = null;
        updateDisplay();
      } else if (value === "+/-") {
        currentInput = (parseFloat(currentInput) * -1).toString();
        updateDisplay();
      } else if (value === "%") {
        currentInput = (parseFloat(currentInput) / 100).toString();
        updateDisplay();
      } else if (value === "=") {
        if (operator === null) return;
        calculate();
        shouldResetScreen = true;
        updateDisplay();
      } else {
        if (operator !== null) calculate();
        previousInput = currentInput;
        operator = value;
        shouldResetScreen = true;
      }
    });
  });
}
