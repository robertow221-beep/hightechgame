const productsList = [
  'images/1.jpg','images/2.jpg','images/3.jpg','images/4.jpg',
  'images/5.jpg','images/6.jpg','images/7.jpg','images/8.jpg',
  'images/9.jpg','images/10.jpg','images/11.jpg','images/12.jpg'
];

const bubblesContainer = document.getElementById('bubbles-container');
const levelEl = document.getElementById('level');
const productsEl = document.getElementById('products');
const goalEl = document.getElementById('goal');
const discountMsg = document.getElementById('discount-msg');
const levelupMsg = document.getElementById('levelup-msg');
const timerEl = document.getElementById('timer');
const gameOverEl = document.getElementById('game-over');
const gameOverMsg = document.getElementById('game-over-msg');
const playAgainBtn = document.getElementById('playAgainBtn');
const visitSiteBtn = document.getElementById('visitSiteBtn');
const addProductBtn = document.getElementById('addProductBtn');
const startBtn = document.getElementById('startBtn');
const visitSiteCouponBtn = document.getElementById('visitSiteCouponBtn');
const continuePlayingBtn = document.getElementById('continuePlayingBtn');
const couponButtons = document.getElementById('coupon-buttons');

let level = 1;
let points = 0;
let products = 0;
const maxLevel = 10;
const baseGoal = 10;
const timePerLevel = 30;

let timerInterval = null;
let autoBubbleTimeout = null;
let jogoAtivo = false;
let ultimoAvisoCupom = 0;
const activeBubbles = [];

function getGoal(l) { return baseGoal + (l - 1); }

function updateUI(){
  levelEl.textContent = level;
  productsEl.textContent = products;
  goalEl.textContent = getGoal(level);
  updateDiscountMsg();
}

function updateDiscountMsg(){
  // Mostra aviso apenas uma vez por nível
  if(level === 3 && ultimoAvisoCupom < 3){
    showDiscountMsg('🎉 Você ganhou 3% de desconto com o cupom <strong>MULTIVERSO 🎟</strong>');
    ultimoAvisoCupom = 3;
  } 
  else if(level === 5 && ultimoAvisoCupom < 5){
    showDiscountMsg('🎉 Você ganhou 5% de desconto com o cupom <strong>MULTIVERSO5 🎟</strong>');
    ultimoAvisoCupom = 5;
  } 
  else if(level === 10 && ultimoAvisoCupom < 10){
    showDiscountMsg('🎉 Você desbloqueou 10% de desconto com o cupom <strong>MULTIVERSOHIGHTECH 🎟</strong>');
    ultimoAvisoCupom = 10;
  }
}

// Exibe aviso centralizado por 4 segundos (com fade suave)
function showDiscountMsg(text){
  discountMsg.innerHTML = text;
  discountMsg.style.display = "block";
  discountMsg.classList.add("show");
  setTimeout(()=>{
    discountMsg.classList.remove("show");
    setTimeout(()=>discountMsg.style.display="none",500);
  },4000);
}

function addBubble(){
  if(!jogoAtivo || gameOverEl.style.display === 'block' || couponButtons.style.display === 'flex') return;

  const imgSrc = productsList[Math.floor(Math.random()*productsList.length)];
  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  const img = document.createElement('img');
  img.src = imgSrc;
  img.alt = 'Produto futurista';
  bubble.appendChild(img);

  const gameContainer = document.getElementById('game-container');
  const cw = gameContainer.offsetWidth, ch = gameContainer.offsetHeight;

  // 📱 bolhas maiores no celular
  let size;
  if(window.innerWidth <= 768){
    size = Math.min(cw * 0.18, 130);
  } else {
    size = Math.min(cw * 0.1, 100);
  }

  const initialLeft = Math.random() * (cw - size);
  const initialTop  = Math.random() * (ch - size);

  bubble.style.left = `${initialLeft}px`;
  bubble.style.top = `${initialTop}px`;
  bubble.style.width = `${size}px`;
  bubble.style.height = `${size}px`;

  bubblesContainer.appendChild(bubble);

  const speed = 0.8 + (level * 0.15);
  const angle = Math.random() * Math.PI * 2;
  const dx = Math.cos(angle) * speed;
  const dy = Math.sin(angle) * speed;

  activeBubbles.push({ element: bubble, x: initialLeft, y: initialTop, dx, dy, size });

  bubble.onclick = () => {
    if(levelupMsg.classList.contains('show')) return;
    products++;
    points += 10;
    updateUI();

    if(products >= getGoal(level)){
      if(level < maxLevel){
        level++;
        products = 0;
        showLevelUpMsg();
        resetTimer();
      } else endGame(true);
    }
    bubble.remove();
    const idx = activeBubbles.findIndex(b => b.element === bubble);
    if(idx > -1) activeBubbles.splice(idx,1);
  };
}

function animateBubbles(){
  const gameContainer = document.getElementById('game-container');
  const cw = gameContainer.offsetWidth, ch = gameContainer.offsetHeight;
  activeBubbles.forEach(b => {
    b.x += b.dx; b.y += b.dy;
    if(b.x + b.size > cw || b.x < 0) b.dx *= -1;
    if(b.y + b.size > ch || b.y < 0) b.dy *= -1;
    b.element.style.left = `${b.x}px`;
    b.element.style.top = `${b.y}px`;
  });
  if(jogoAtivo && gameOverEl.style.display !== 'block' && couponButtons.style.display !== 'flex')
    requestAnimationFrame(animateBubbles);
}

function showLevelUpMsg(){
  clearInterval(timerInterval);
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  levelupMsg.classList.add('show');
  if([3,5,10].includes(level)) {
    couponButtons.style.display = 'flex';
  } else {
    setTimeout(()=>{
      levelupMsg.classList.remove('show');
      startTimer();
      startAutoBubbles();
      requestAnimationFrame(animateBubbles);
    },2000);
  }
}

function hideCouponButtons(){
  couponButtons.style.display = 'none';
  levelupMsg.classList.remove('show');
  startTimer();
  startAutoBubbles();
  requestAnimationFrame(animateBubbles);
}

function startTimer(){
  clearInterval(timerInterval);
  let timeLeft = timePerLevel;
  timerEl.textContent = `Tempo: ${timeLeft}s`;
  timerEl.classList.remove('warning');
  timerInterval = setInterval(()=>{
    timeLeft--;
    timerEl.textContent = `Tempo: ${timeLeft}s`;
    if(timeLeft <= 10) timerEl.classList.add('warning');
    if(timeLeft <= 0){
      clearInterval(timerInterval);
      endGame(false);
    }
  },1000);
}

function resetTimer(){ startTimer(); }

function startAutoBubbles(){
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  const interval = Math.max(600, 3000 - level * 250);
  const loop = ()=> {
    addBubble();
    if(jogoAtivo && gameOverEl.style.display !== 'block' && couponButtons.style.display !== 'flex')
      autoBubbleTimeout = setTimeout(loop, interval);
  };
  loop();
}

function startGame(){
  jogoAtivo = true;
  startBtn.style.display = 'none';
  addProductBtn.style.display = 'block';
  updateUI();
  startTimer();
  startAutoBubbles();
  requestAnimationFrame(animateBubbles);
}

function endGame(won){
  clearInterval(timerInterval);
  if(autoBubbleTimeout) clearTimeout(autoBubbleTimeout);
  bubblesContainer.innerHTML = '';
  activeBubbles.length = 0;
  addProductBtn.style.display = 'none';
  jogoAtivo = false;

  if(won){
    gameOverMsg.innerHTML = `🎉 Parabéns! Você venceu!<br>Nível final: ${level}<br>Desconto máximo liberado!`;
    visitSiteBtn.style.display = 'inline-block';
  } else {
    gameOverMsg.innerHTML = `⏰ Tempo esgotado!<br>Fim de jogo no nível ${level}.`;
    visitSiteBtn.style.display = 'none';
  }

  gameOverEl.style.display = 'block';
}

function resetGame(){
  level = 1; points = 0; products = 0;
  ultimoAvisoCupom = 0;
  gameOverEl.style.display = 'none';
  updateUI();
  startGame();
}

addProductBtn.onclick = addBubble;
startBtn.onclick = startGame;
playAgainBtn.onclick = resetGame;
visitSiteBtn.onclick = ()=> window.open('https://hightechtecnologias.lojavirtualnuvem.com.br/', '_blank');
visitSiteCouponBtn.onclick = ()=> window.open('https://hightechtecnologias.lojavirtualnuvem.com.br/', '_blank');
continuePlayingBtn.onclick = hideCouponButtons;

updateUI();
