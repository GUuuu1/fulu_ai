const $ = (selector, scope = document) => scope.querySelector(selector)
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)]

const state = {
  patternStyle: '祥云',
  patternSymbol: '云',
  patternVariant: 0,
  lastPattern: null,
  shop: '北京·前门体验工坊',
  stream: null,
  faceLandmarker: null,
  arLoop: 0,
  arColor: '#9b3035',
  arStyle: '祥云纳福'
}

function showToast(message) {
  const toast = $('#toast')
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600)
}

// Navigation and entrance animation
$('.menu-button').addEventListener('click', () => {
  const header = $('.site-header')
  header.classList.toggle('mobile-open')
  $('.menu-button').setAttribute('aria-expanded', header.classList.contains('mobile-open'))
})
$$('.site-header nav a').forEach(link => link.addEventListener('click', () => $('.site-header').classList.remove('mobile-open')))
$$('[data-scroll]').forEach(button => button.addEventListener('click', () => $(button.dataset.scroll).scrollIntoView({ behavior: 'smooth' })))

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('visible')
    observer.unobserve(entry.target)
  }
}), { threshold: .12 })
$$('.reveal').forEach(element => observer.observe(element))

// AI pattern studio
const ideaInput = $('#pattern-idea')
ideaInput.addEventListener('input', () => $('#idea-count').textContent = ideaInput.value.length)
$$('.idea-chips button').forEach(button => button.addEventListener('click', () => {
  ideaInput.value = button.textContent === '雨燕祥云' ? '雨燕穿过祥云，送给远行的朋友' : button.textContent
  $('#idea-count').textContent = ideaInput.value.length
  ideaInput.focus()
}))
$$('.style-options button').forEach(button => button.addEventListener('click', () => {
  $$('.style-options button').forEach(item => item.classList.remove('active'))
  button.classList.add('active')
  state.patternStyle = button.dataset.style
  state.patternSymbol = button.dataset.symbol
}))

function hashText(text) {
  return [...text].reduce((total, char) => ((total << 5) - total + char.charCodeAt(0)) | 0, 0)
}

function drawLegacyPattern(keyword, style, symbol) {
  const canvas = $('#pattern-canvas')
  const ctx = canvas.getContext('2d')
  const size = canvas.width
  const cx = size / 2
  const seed = Math.abs(hashText(keyword + style))
  ctx.clearRect(0, 0, size, size)
  const bg = ctx.createRadialGradient(cx - 110, cx - 120, 20, cx, cx, 470)
  bg.addColorStop(0, '#f7e7bd'); bg.addColorStop(1, '#d9ad62')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#8e2d32'; ctx.lineWidth = 7
  ctx.strokeRect(25, 25, size - 50, size - 50)
  ctx.lineWidth = 2; ctx.strokeRect(40, 40, size - 80, size - 80)

  // Eight symmetrical petals generated deterministically from the user's words.
  ctx.save(); ctx.translate(cx, cx)
  const petals = 8 + (seed % 4) * 2
  for (let i = 0; i < petals; i++) {
    ctx.save(); ctx.rotate((Math.PI * 2 / petals) * i)
    ctx.beginPath(); ctx.moveTo(0, -105)
    ctx.bezierCurveTo(55, -155, 68 + seed % 24, -240, 0, -285)
    ctx.bezierCurveTo(-68 - seed % 24, -240, -55, -155, 0, -105)
    ctx.fillStyle = i % 2 ? 'rgba(142,45,50,.13)' : 'rgba(255,248,220,.32)'
    ctx.fill(); ctx.strokeStyle = '#963238'; ctx.lineWidth = 4; ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(25, -190, 0, -267); ctx.stroke()
    ctx.restore()
  }
  for (const radius of [95, 125, 315]) {
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.strokeStyle = '#8e2d32'; ctx.lineWidth = radius === 315 ? 5 : 3; ctx.stroke()
  }
  ctx.rotate((seed % 25 - 12) * Math.PI / 180)
  ctx.fillStyle = '#8e2d32'; ctx.beginPath(); ctx.arc(0, 0, 83, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#f1d38e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 68px "Noto Serif SC", serif'; ctx.fillText(symbol, 0, -4)
  ctx.restore()

  ctx.fillStyle = '#8e2d32'; ctx.font = '22px "Noto Serif SC", serif'; ctx.textAlign = 'center'
  ctx.fillText(`福禄AI · ${style}纹样`, cx, size - 58)
}

function seededRandom(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let value = Math.imul(seed ^ seed >>> 15, 1 | seed)
    value = value + Math.imul(value ^ value >>> 7, 61 | value) ^ value
    return ((value ^ value >>> 14) >>> 0) / 4294967296
  }
}

function keywordSymbol(keyword, fallback) {
  const symbols = [['玉兰','兰'],['雨燕','燕'],['燕','燕'],['鸟','鸟'],['莲','莲'],['花','花'],['鱼','鱼'],['龙','龙'],['凤','凤'],['山','山'],['月','月'],['福','福'],['寿','寿']]
  return symbols.find(([word]) => keyword.includes(word))?.[1] || fallback
}

function drawCloudPattern(ctx, random, cx, cy, symbol) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = '#8e2d32'; ctx.lineWidth = 5; ctx.lineCap = 'round'
  const bands = 4 + Math.floor(random() * 3)
  for (let band = 0; band < bands; band++) {
    const radius = 105 + band * 42 + random() * 15
    ctx.save(); ctx.rotate(random() * Math.PI)
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, -radius)
      ctx.bezierCurveTo(30, -radius - 30, 75, -radius + 14, 46, -radius + 30)
      ctx.bezierCurveTo(18, -radius + 45, -18, -radius + 28, 0, -radius + 8); ctx.stroke()
    }
    ctx.restore()
  }
  ctx.fillStyle = '#8e2d32'; ctx.font = `bold ${85 + random() * 25}px "Noto Serif SC",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, 0, 0); ctx.restore()
}

function drawLotusPattern(ctx, random, cx, cy, symbol) {
  ctx.save(); ctx.translate(cx, cy); const petals = 10 + Math.floor(random() * 7) * 2
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < petals; i++) {
    ctx.save(); ctx.rotate(i * Math.PI * 2 / petals + ring * .13); const inner = 65 + ring * 70, outer = 145 + ring * 72
    ctx.beginPath(); ctx.moveTo(0, -inner); ctx.bezierCurveTo(38 + ring * 8, -outer + 45, 48 + ring * 9, -outer, 0, -outer); ctx.bezierCurveTo(-48 - ring * 9, -outer, -38 - ring * 8, -outer + 45, 0, -inner)
    ctx.fillStyle = ring % 2 ? 'rgba(146,45,50,.13)' : 'rgba(255,248,220,.33)'; ctx.fill(); ctx.strokeStyle = '#8e2d32'; ctx.lineWidth = 4 - ring; ctx.stroke(); ctx.restore()
  }
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fillStyle = '#8e2d32'; ctx.fill(); ctx.fillStyle = '#f1d38e'; ctx.font = 'bold 48px "Noto Serif SC",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, 0, -3); ctx.restore()
}

function drawBeastPattern(ctx, random, cx, cy, symbol) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = '#7f292e'; ctx.fillStyle = 'rgba(142,45,50,.16)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'
  for (const mirror of [-1, 1]) { ctx.save(); ctx.scale(mirror, 1); ctx.beginPath(); ctx.moveTo(0, -160); ctx.lineTo(75, -230 - random() * 35); ctx.lineTo(105, -145); ctx.quadraticCurveTo(220, -90, 205, 40); ctx.quadraticCurveTo(180, 180, 45, 210); ctx.lineTo(0, 120); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(98, -58, 15, 0, Math.PI * 2); ctx.fillStyle = '#7f292e'; ctx.fill(); ctx.restore() }
  ctx.beginPath(); ctx.moveTo(-52, 40); ctx.quadraticCurveTo(0, 85, 52, 40); ctx.quadraticCurveTo(0, 150, -52, 40); ctx.stroke(); ctx.fillStyle = '#7f292e'; ctx.font = 'bold 68px "Noto Serif SC",serif'; ctx.textAlign = 'center'; ctx.fillText(symbol, 0, 15); ctx.restore()
}

function drawFlowerBirdPattern(ctx, random, cx, cy, symbol) {
  ctx.save(); ctx.strokeStyle = '#6e4633'; ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(90, 640); ctx.bezierCurveTo(170, 480, 255, 500, 320, 345); ctx.bezierCurveTo(375, 215, 485, 185, 605, 95); ctx.stroke()
  const flowers = 6 + Math.floor(random() * 5)
  for (let i = 0; i < flowers; i++) { const x = 145 + i * 48 + random() * 75, y = 550 - i * 70 + random() * 50; ctx.save(); ctx.translate(x, y); ctx.fillStyle = i % 2 ? '#963238' : '#b47e38'; for (let p = 0; p < 5; p++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(0, -23, 12, 28, 0, 0, Math.PI * 2); ctx.fill() } ctx.fillStyle = '#efd28d'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore() }
  const bx = 470 + random() * 70, by = 280 + random() * 60; ctx.translate(bx, by); ctx.fillStyle = '#873035'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-65, -80, -125, -35); ctx.quadraticCurveTo(-65, -15, 0, 25); ctx.quadraticCurveTo(65, -15, 125, -35); ctx.quadraticCurveTo(65, -80, 0, 0); ctx.fill(); ctx.font = 'bold 40px "Noto Serif SC",serif'; ctx.fillText(symbol, -20, 85); ctx.restore()
}

function drawPattern(keyword, style, symbol, variant) {
  const canvas = $('#pattern-canvas'), ctx = canvas.getContext('2d'), size = canvas.width, cx = size / 2
  const seed = Math.abs(hashText(`${keyword}-${style}-${variant}`)), random = seededRandom(seed)
  const palettes = [['#f8e8bd', '#d5a75d'], ['#f3dfbd', '#c9a374'], ['#ead8ae', '#bd8a45']], palette = palettes[seed % palettes.length]
  ctx.clearRect(0, 0, size, size); const bg = ctx.createRadialGradient(cx - 110, cx - 120, 20, cx, cx, 470); bg.addColorStop(0, palette[0]); bg.addColorStop(1, palette[1]); ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#8e2d32'; ctx.lineWidth = 7; ctx.strokeRect(25, 25, size - 50, size - 50); ctx.lineWidth = 2; ctx.strokeRect(40, 40, size - 80, size - 80)
  const personalSymbol = keywordSymbol(keyword, symbol)
  if (style === '祥云') drawCloudPattern(ctx, random, cx, cx, personalSymbol)
  else if (style === '缠枝莲') drawLotusPattern(ctx, random, cx, cx, personalSymbol)
  else if (style === '瑞兽') drawBeastPattern(ctx, random, cx, cx, personalSymbol)
  else drawFlowerBirdPattern(ctx, random, cx, cx, personalSymbol)
  ctx.fillStyle = '#8e2d32'; ctx.font = '22px "Noto Serif SC",serif'; ctx.textAlign = 'center'; ctx.fillText(`福禄AI · ${style}纹样 · 第 ${variant} 版`, cx, size - 58)
}

const meanings = {
  '祥云': '祥云舒展、雨燕高飞，既有祥瑞相随之意，也寄托着远行之人心有归处、前路明朗的祝愿。纹样采用环形构图，可顺应葫芦腹部的天然曲面。',
  '缠枝莲': '莲花清雅，枝蔓连绵，寓意纯净圆满、生生不息。连续展开的枝叶适合环绕葫芦器身，让祝愿首尾相接。',
  '瑞兽': '瑞兽守护，纳福呈祥。对称构图凝练庄重，寄托驱邪避灾、平安顺遂的朴素愿望。',
  '花鸟': '花开有时，飞鸟自在。花鸟相映象征四时有景、和美自由，也让传统器物拥有轻盈灵动的当代表达。'
}

$('#generate-pattern').addEventListener('click', () => {
  const keyword = ideaInput.value.trim()
  if (!keyword) { showToast('请先写下一句灵感或祝愿'); ideaInput.focus(); return }
  const button = $('#generate-pattern')
  state.patternVariant += 1
  button.classList.add('loading'); button.disabled = true
  setTimeout(() => {
    drawPattern(keyword, state.patternStyle, state.patternSymbol, state.patternVariant)
    state.lastPattern = { keyword, style: state.patternStyle, symbol: state.patternSymbol }
    $('#result-title').textContent = keyword
    $('#result-style').textContent = `${state.patternStyle} · 葫芦适配纹样`
    $('#result-meaning').textContent = meanings[state.patternStyle]
    $('#pattern-result').classList.add('show')
    $('#creation').classList.add('has-result')
    button.classList.remove('loading'); button.disabled = false
    $('#pattern-result').scrollIntoView({ behavior: 'smooth', block: 'center' })
    localStorage.setItem('fulu-last-pattern', JSON.stringify({ keyword, style: state.patternStyle, createdAt: Date.now() }))
  }, 900)
})

$('#regenerate-pattern').addEventListener('click', () => {
  if (!state.lastPattern) return
  state.patternVariant += 1
  const { keyword, style, symbol } = state.lastPattern
  drawPattern(keyword, style, symbol, state.patternVariant)
  $('#result-style').textContent = `${style} · 第 ${state.patternVariant} 版 · 全新构图`
  showToast('已根据同一灵感生成新的构图')
})

$('#download-pattern').addEventListener('click', () => {
  const link = document.createElement('a')
  link.download = `福禄AI-${$('#result-title').textContent}-纹样.png`
  link.href = $('#pattern-canvas').toDataURL('image/png')
  link.click(); showToast('纹样图片已下载')
})

// Real-time face-landmark AR powered by a local MediaPipe model.
let lastVideoTime = -1
async function loadFaceLandmarker() {
  if (state.faceLandmarker) return state.faceLandmarker
  $('#ar-state').textContent = '模型加载中'
  const vision = await import('./vendor/vision/vision_bundle.mjs')
  const files = await vision.FilesetResolver.forVisionTasks('./vendor/vision/wasm')
  state.faceLandmarker = await vision.FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: './assets/face_landmarker.task', delegate: 'GPU' },
    runningMode: 'VIDEO', numFaces: 1, minFaceDetectionConfidence: .5, minTrackingConfidence: .5
  })
  return state.faceLandmarker
}

function arCoordinates(landmark, video, width, height) {
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight)
  const renderedWidth = video.videoWidth * scale, renderedHeight = video.videoHeight * scale
  const cropX = (renderedWidth - width) / 2, cropY = (renderedHeight - height) / 2
  return { x: width - (landmark.x * renderedWidth - cropX), y: landmark.y * renderedHeight - cropY }
}

function drawGourdEarring(ctx, x, y, size, color, direction) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(direction * .06); ctx.shadowColor = 'rgba(30,15,10,.45)'; ctx.shadowBlur = size * .13; ctx.strokeStyle = '#f1d08c'; ctx.lineWidth = Math.max(1.5, size * .035); ctx.fillStyle = color
  ctx.beginPath(); ctx.arc(0, 0, size * .11, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(0, size * .1); ctx.lineTo(0, size * .42); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(0, size * .56, size * .18, size * .2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  ctx.beginPath(); ctx.ellipse(0, size * .85, size * .3, size * .35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  ctx.shadowBlur = 0; ctx.fillStyle = '#f4d89b'; ctx.font = `bold ${size * .24}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(state.arStyle.includes('雨燕') ? '燕' : state.arStyle.includes('缠枝') ? '莲' : '福', 0, size * .84)
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, size * .025)
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * size * .055, size * 1.18); ctx.lineTo(i * size * .08, size * 1.53 + Math.abs(i) * size * .05); ctx.stroke() }
  ctx.restore()
}

function drawArFrame(landmarks) {
  const video = $('#camera-video'), canvas = $('#ar-canvas'), rect = canvas.getBoundingClientRect(), width = rect.width, height = rect.height, ratio = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio) }
  const ctx = canvas.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, width, height)
  if (!landmarks) return
  const left = arCoordinates(landmarks[234], video, width, height), right = arCoordinates(landmarks[454], video, width, height)
  const faceWidth = Math.abs(right.x - left.x), size = Math.max(25, Math.min(62, faceWidth * .2))
  drawGourdEarring(ctx, left.x + size * .08, left.y + size * .2, size, state.arColor, -1)
  drawGourdEarring(ctx, right.x - size * .08, right.y + size * .2, size, state.arColor, 1)
}

async function trackFace() {
  const video = $('#camera-video')
  if (!state.stream || !state.faceLandmarker) return
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime
    const result = state.faceLandmarker.detectForVideo(video, performance.now())
    const face = result.faceLandmarks?.[0]
    drawArFrame(face)
    $('#ar-state').textContent = face ? '已跟踪人脸' : '请正对镜头'
    $('.face-oval').classList.toggle('tracking', Boolean(face))
  }
  state.arLoop = requestAnimationFrame(trackFace)
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) { showToast('当前浏览器不支持摄像头，请使用最新版 Edge 或 Chrome'); return }
  try {
    $('#camera-button').disabled = true; $('#camera-button').textContent = '加载中'
    await loadFaceLandmarker()
    if (!state.stream) state.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
    const video = $('#camera-video'); video.srcObject = state.stream; await video.play(); video.style.display = 'block'
    $('.camera-placeholder').style.display = 'none'; $('#camera-button').disabled = false; $('#camera-button').textContent = '拍照留影'; $('#ar-state').textContent = '识别中'
    cancelAnimationFrame(state.arLoop); trackFace(); showToast('AR已开启，请正对镜头并露出双耳')
  } catch (error) {
    console.error('AR start failed', error); $('#camera-button').disabled = false; $('#camera-button').textContent = '重新开启'; $('#ar-state').textContent = '开启失败'
    showToast(error?.name === 'NotAllowedError' ? '相机权限被拒绝，请在地址栏中允许相机' : '人脸模型加载失败，请刷新页面重试')
  }
}

function captureArPhoto() {
  const video = $('#camera-video'), overlay = $('#ar-canvas'), output = document.createElement('canvas'), rect = overlay.getBoundingClientRect(), ratio = window.devicePixelRatio || 1
  output.width = Math.round(rect.width * ratio); output.height = Math.round(rect.height * ratio); const ctx = output.getContext('2d'); ctx.scale(ratio, ratio)
  const scale = Math.max(rect.width / video.videoWidth, rect.height / video.videoHeight), drawWidth = video.videoWidth * scale, drawHeight = video.videoHeight * scale
  ctx.save(); ctx.translate(rect.width, 0); ctx.scale(-1, 1); ctx.drawImage(video, -(drawWidth - rect.width) / 2, -(drawHeight - rect.height) / 2, drawWidth, drawHeight); ctx.restore(); ctx.drawImage(overlay, 0, 0, rect.width, rect.height)
  const link = document.createElement('a'); link.download = `福禄AI-${state.arStyle}-AR试戴.png`; link.href = output.toDataURL('image/png'); link.click(); showToast('AR试戴照片已保存')
}

$('#camera-button').addEventListener('click', () => state.stream ? captureArPhoto() : startCamera())
$('#ar-start').addEventListener('click', () => { $('#ar').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => state.stream || startCamera(), 500) })
$$('[data-ar-style]').forEach(button => button.addEventListener('click', () => { $$('[data-ar-style]').forEach(item => item.classList.remove('active')); button.classList.add('active'); state.arStyle = button.dataset.arStyle; state.arColor = button.dataset.arColor; showToast(`已切换：${state.arStyle}`) }))

// Local heritage knowledge assistant
const answers = [
  { keys: ['东昌', '雕刻'], answer: '东昌葫芦雕刻流传于山东聊城一带，讲究因材施艺。匠人会依次选材、构思、打稿，再用刻、划、点等技法形成层次。' },
  { keys: ['祥云', '寓意'], answer: '祥云象征祥瑞与美好愿景。在葫芦纹样中，舒展的云头既能连接画面，也常用来衬托花鸟或瑞兽主体。' },
  { keys: ['葫芦', '福禄'], answer: '“葫芦”与“福禄”谐音；藤蔓绵延、籽实繁多，又被赋予兴旺绵延、纳福聚祥的文化寓意。' },
  { keys: ['步骤', '制作'], answer: '体验制作通常从选择器形开始，再确定寓意和构图。打稿后用刻刀由浅入深刻画，完成后清理表面并妥善养护。' }
]
function addMessage(text, role) {
  const wrapper = document.createElement('div'); wrapper.className = `message ${role}`
  wrapper.innerHTML = `<span>${role === 'ai' ? '葫' : '我'}</span><p></p>`
  $('p', wrapper).textContent = text; $('#chat-messages').append(wrapper)
  $('#chat-messages').scrollTop = $('#chat-messages').scrollHeight
}
function askQuestion(question) {
  if (!question.trim()) return
  addMessage(question, 'user')
  setTimeout(() => {
    const result = answers.find(item => item.keys.some(key => question.includes(key)))
    addMessage(result?.answer || '这个问题很有意思。可以从器形、纹样与寓意三个角度理解：先观察葫芦天然形态，再选择承载祝愿的传统图案，最后让构图顺应曲面展开。', 'ai')
  }, 500)
}
$('#chat-form').addEventListener('submit', event => {
  event.preventDefault(); const input = $('#chat-question'); askQuestion(input.value); input.value = ''
})
$$('.chat-suggestions button').forEach(button => button.addEventListener('click', () => askQuestion(button.textContent)))

// Stories
const stories = {
  daily: ['葫芦为何象征“福禄”？', '葫芦在中国传统文化中兼具实用、审美与吉祥寓意。“葫芦”与“福禄”谐音，其上下圆润、腰部收束的形态，也被赋予纳福聚气的想象。民间常将葫芦与缠枝、祥云、石榴等纹样组合，表达福禄双全、子孙绵延与平安顺遂。'],
  craft: ['一把刻刀里的方寸乾坤', '东昌葫芦雕刻讲究因材施艺。匠人先观察天然葫芦的器形与皮色，再构思纹样、勾勒稿线，运用刻、划、点等技法形成层次。成熟的作品既保留葫芦的自然肌理，也让图案与器形彼此成就。'],
  pattern: ['传统纹样中的吉祥密码', '传统纹样并非简单装饰，而是一套可以阅读的视觉语言。祥云寓意祥瑞，缠枝纹以连续不断的枝蔓象征生生不息，海水江崖则寄托福泽绵长的愿望。把它们用于葫芦创作，需要同时考虑曲面构图与疏密节奏。'],
  design: ['如何为葫芦选择合适纹样', '为葫芦设计纹样时，可将主体图案放在视觉最饱满的位置，用连续纹样连接上下空间。腰部较窄，适合安排简洁的回纹或绳结；腹部面积较大，可承载花鸟、瑞兽或人物故事。']
}
function openStory(key) {
  const [title, body] = stories[key]
  $('#modal-title').textContent = title; $('#modal-body').textContent = body
  $('#article-modal').classList.add('open'); $('#article-modal').setAttribute('aria-hidden', 'false')
}
$('[data-open-article]').addEventListener('click', () => openStory('daily'))
$$('[data-story]').forEach(button => button.addEventListener('click', () => openStory(button.dataset.story)))
$$('[data-close]').forEach(button => button.addEventListener('click', () => { $('#article-modal').classList.remove('open'); $('#article-modal').setAttribute('aria-hidden', 'true') }))
document.addEventListener('keydown', event => event.key === 'Escape' && $('#article-modal').classList.remove('open'))

// Workshop and booking
$$('.workshop-tabs button').forEach(button => button.addEventListener('click', () => {
  $$('.workshop-tabs button').forEach(item => item.classList.remove('active')); button.classList.add('active')
  state.shop = button.dataset.shop; $('#shop-name').textContent = button.dataset.shop; $('#shop-address').textContent = button.dataset.address
}))
const tomorrow = new Date(Date.now() + 86400000)
$('#booking-date').min = tomorrow.toISOString().slice(0, 10)
$('#booking-date').value = tomorrow.toISOString().slice(0, 10)
$('#booking-form').addEventListener('submit', event => {
  event.preventDefault()
  const phone = $('#booking-phone').value.trim()
  if (!/^1\d{10}$/.test(phone)) { showToast('请填写正确的11位手机号码'); return }
  const booking = { id: `FL${Date.now().toString().slice(-8)}`, shop: state.shop, date: $('#booking-date').value, time: $('#booking-time').value, name: $('#booking-name').value.trim() }
  localStorage.setItem('fulu-demo-booking', JSON.stringify(booking))
  showToast(`预约演示提交成功 · 编号 ${booking.id}`)
  event.target.reset(); $('#booking-date').value = tomorrow.toISOString().slice(0, 10)
})

window.addEventListener('beforeunload', () => state.stream?.getTracks().forEach(track => track.stop()))
