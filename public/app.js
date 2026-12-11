const DEFAULT_IMAGES = [
  { id: "apple", name: "Apple", emoji: "🍎" },
  { id: "pear", name: "Pear", emoji: "🍐" },
  { id: "orange", name: "Orange", emoji: "🍊" },
  { id: "grapes", name: "Grapes", emoji: "🍇" },
  { id: "strawberry", name: "Strawberry", emoji: "🍓" },
  { id: "watermelon", name: "Watermelon", emoji: "🍉" },
  { id: "sunflower", name: "Sunflower", emoji: "🌻" },
  { id: "heart", name: "Heart", emoji: "❤️" },
  { id: "star", name: "Star", emoji: "⭐" },
  { id: "cake", name: "Cake", emoji: "🍰" },
  { id: "dog", name: "Dog", emoji: "🐶" },
  { id: "cat", name: "Cat", emoji: "🐱" }
];
const STORAGE_IMAGES = "happy-spins-images-v1";
const STORAGE_SCORE = "happy-spins-score-v1";

const reels = [...document.querySelectorAll(".reel")];
const pictures = [0, 1, 2].map(i => document.getElementById(`picture${i}`));
const actions = [0, 1, 2].map(i => document.getElementById(`action${i}`));
const spinButton = document.getElementById("spinButton");
const againButton = document.getElementById("againButton");
const instruction = document.getElementById("instruction");
const resultText = document.getElementById("resultText");
const resultIcon = document.getElementById("resultIcon");
const scoreOutput = document.getElementById("score");
const settingsDialog = document.getElementById("settingsDialog");
const imageChoices = document.getElementById("imageChoices");
const imageUpload = document.getElementById("imageUpload");

function readImages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_IMAGES));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (_) {}
  return DEFAULT_IMAGES;
}
let availableImages = readImages();
let chosenImages = availableImages.slice();
let score = Number(localStorage.getItem(STORAGE_SCORE) || 0);
let spinning = false;
let stopped = [true, true, true];
let timers = [];
let current = [0, 1, 2];
scoreOutput.textContent = score;

function showImage(element, item) {
  element.replaceChildren();
  if (item.dataUrl) {
    const img = document.createElement("img");
    img.src = item.dataUrl;
    img.alt = item.name;
    element.appendChild(img);
  } else {
    element.textContent = item.emoji || "⭐";
  }
}
function randomIndex() { return Math.floor(Math.random() * chosenImages.length); }
function renderReel(index, item) { current[index] = chosenImages.indexOf(item); showImage(pictures[index], item); }
function setResult(icon, message) {
  resultIcon.textContent = icon;
  resultText.textContent = message;
}
function startGame() {
  if (spinning || chosenImages.length === 0) return;
  spinning = true;
  stopped = [false, false, false];
  timers.forEach(clearInterval);
  timers = [];
  reels.forEach((reel, i) => {
    reel.disabled = false;
    reel.classList.remove("stopped");
    actions[i].textContent = "TOUCH TO STOP";
    timers[i] = setInterval(() => {
      const idx = randomIndex();
      renderReel(i, chosenImages[idx]);
    }, 115 + i * 25);
  });
  spinButton.disabled = true;
  spinButton.hidden = true;
  againButton.hidden = true;
  instruction.textContent = "Touch each picture to stop it. Take your time.";
  setResult("✨", "Let's see what pictures appear!");
}
function stopReel(index) {
  if (!spinning || stopped[index]) return;
  stopped[index] = true;
  clearInterval(timers[index]);
  timers[index] = null;
  renderReel(index, chosenImages[randomIndex()]);
  reels[index].disabled = true;
  reels[index].classList.add("stopped");
  actions[index].textContent = "STOPPED";
  if (stopped.every(Boolean)) finishGame();
  else {
    const remaining = stopped.filter(value => !value).length;
    instruction.textContent = `${remaining} ${remaining === 1 ? "picture" : "pictures"} left to stop.`;
  }
}
function finishGame() {
  spinning = false;
  reels.forEach(reel => reel.disabled = true);
  const items = current.map(index => chosenImages[index]);
  const same = items[0].id === items[1].id && items[1].id === items[2].id;
  const pair = items[0].id === items[1].id || items[0].id === items[2].id || items[1].id === items[2].id;
  let message, icon, points;
  if (same) { message = "Wonderful! Three matching pictures!"; icon = "🏆"; points = 10; }
  else if (pair) { message = "Lovely! You found a matching pair!"; icon = "🌟"; points = 5; }
  else { message = "Well done! Thank you for playing."; icon = "🎁"; points = 1; }
  score += points;
  localStorage.setItem(STORAGE_SCORE, String(score));
  scoreOutput.textContent = score;
  instruction.textContent = "All three pictures have stopped.";
  setResult(icon, `${message} You earned ${points} ${points === 1 ? "star" : "stars"}!`);
  againButton.hidden = false;
}
function resetRound() {
  timers.forEach(timer => timer && clearInterval(timer));
  timers = [];
  spinning = false;
  stopped = [true, true, true];
  reels.forEach((reel, i) => {
    reel.disabled = true;
    reel.classList.remove("stopped");
    actions[i].textContent = "Ready";
    renderReel(i, chosenImages[i % chosenImages.length]);
  });
  spinButton.disabled = false;
  spinButton.hidden = false;
  againButton.hidden = true;
  instruction.textContent = "Press the big green button to start.";
  setResult("🌟", "Have fun!");
}
spinButton.addEventListener("click", startGame);
againButton.addEventListener("click", resetRound);
reels.forEach((reel, i) => reel.addEventListener("click", () => stopReel(i)));
document.getElementById("settingsOpen").addEventListener("click", () => {
  if (spinning) return;
  renderChoices();
  settingsDialog.showModal();
});

function renderChoices() {
  imageChoices.replaceChildren();
  availableImages.forEach(item => {
    const selected = chosenImages.some(chosen => chosen.id === item.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `image-choice${selected ? " selected" : ""}`;
    button.setAttribute("aria-pressed", String(selected));
    const visual = document.createElement(item.dataUrl ? "img" : "span");
    if (item.dataUrl) { visual.src = item.dataUrl; visual.alt = ""; }
    else { visual.className = "emoji"; visual.textContent = item.emoji || "⭐"; }
    const name = document.createElement("span");
    name.textContent = item.name;
    button.append(visual, name);
    button.addEventListener("click", () => {
      const exists = chosenImages.some(chosen => chosen.id === item.id);
      if (exists && chosenImages.length > 1) chosenImages = chosenImages.filter(chosen => chosen.id !== item.id);
      else if (!exists) chosenImages.push(item);
      button.classList.toggle("selected", !exists);
      button.setAttribute("aria-pressed", String(!exists));
    });
    imageChoices.appendChild(button);
  });
}
imageUpload.addEventListener("change", async event => {
  const files = [...event.target.files].filter(file => file.type.startsWith("image/"));
  for (const file of files) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const item = { id: `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`, name: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "My picture", dataUrl };
    availableImages.push(item);
    chosenImages.push(item);
  }
  renderChoices();
  imageUpload.value = "";
});
document.getElementById("resetSettings").addEventListener("click", () => {
  availableImages = DEFAULT_IMAGES.slice();
  chosenImages = availableImages.slice();
  renderChoices();
});
document.getElementById("settingsForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!chosenImages.length) {
    alert("Please keep at least one picture selected.");
    return;
  }
  try {
    localStorage.setItem(STORAGE_IMAGES, JSON.stringify(availableImages));
  } catch (_) {
    alert("There may not be enough storage for all your pictures. Try adding fewer or smaller images.");
    return;
  }
  settingsDialog.close();
  resetRound();
});

resetRound();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}