/* ═══════════════ PRESENCE — interactive engine ═══════════════ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = JSON.parse(localStorage.getItem('presence-v1') || '{}');
store.pillars = store.pillars || [];
store.sims = store.sims || {};
store.daily = store.daily || {};   // dateISO -> true
store.streak = store.streak || 0;
store.lastDaily = store.lastDaily || null;
const save = () => localStorage.setItem('presence-v1', JSON.stringify(store));
const todayISO = () => new Date().toISOString().slice(0, 10);

/* ── Nav, menu, reveal, marquee, hero glow ── */
addEventListener('scroll', () => $('#topnav').classList.toggle('scrolled', scrollY > 40), { passive: true });
$('#menuBtn').addEventListener('click', e => {
  const m = $('#mobileMenu'); m.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', m.classList.contains('open'));
});
$$('#mobileMenu a').forEach(a => a.addEventListener('click', () => $('#mobileMenu').classList.remove('open')));
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

const words = ['Posture', 'Eye Contact', 'Purposeful Gestures', 'Spatial Awareness', 'Voice & Rhythm', 'Room Awareness', 'Composure'];
const mHTML = words.map(w => `<span><b>✦</b> ${w}</span>`).join('');
$('#marqueeTrack').innerHTML = mHTML + mHTML;

if (!reducedMotion) {
  addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - .5) * 26, y = (e.clientY / innerHeight - .5) * 26;
    $('#heroGlow').style.transform = `translate(${x}px,${y}px)`;
  }, { passive: true });
}

/* ═══════════════ SEVEN PILLARS ═══════════════ */
const PILLARS = [
  { icon: '🧍', name: 'Posture & Physical Composure', tag: 'Carry yourself with ease',
    intro: 'Learn to carry your body with confidence and naturalness — balanced, relaxed, never stiff or posed.',
    topics: ['Neutral posture & spinal alignment', 'Head and neck positioning', 'Relaxed shoulders, no unnecessary tension', 'Standing and seated composure', 'Open vs. closed presence'],
    exercises: ['Neutral standing posture drill', 'Relaxed shoulder reset', 'Seated composure practice', 'Posture awareness challenge'],
    objective: 'Develop a comfortable, balanced physical presence without appearing stiff or artificially posed.' },
  { icon: '👁️', name: 'Eye Contact & Facial Expression', tag: 'Let your gaze do the talking',
    intro: 'Understand how your eyes and face contribute to every conversation — warmth without staring, attention without strain.',
    topics: ['Natural, comfortable eye contact', 'Gaze direction & active-listening faces', 'Natural smiling', 'Facial tension awareness', 'Reading expressions — cautiously'],
    exercises: ['Natural eye-contact practice', 'Expression awareness drill', 'Listening without distraction', 'Facial relaxation routine'],
    objective: 'Develop natural eye contact and expressive facial communication without appearing forced.' },
  { icon: '✋', name: 'Hand Gestures & Movement', tag: 'Hands that help you speak',
    intro: 'Physical movement should support your words, not distract from them. Learn purposeful, open-handed communication.',
    topics: ['Open-handed communication', 'Hand positions standing & seated', 'Managing nervous fidgeting', 'Gesture synchronised with speech', 'Presentation gestures'],
    exercises: ['Open-hand communication drill', 'Gesture–speech sync practice', 'Controlled movement training', 'Presentation gesture rehearsal'],
    objective: 'Use gestures naturally to make your communication clearer and more expressive.' },
  { icon: '🚶', name: 'Walking & Spatial Awareness', tag: 'Move like you belong here',
    intro: 'Develop awareness of how you move through space — rhythm, posture, personal space, and the art of entering a room.',
    topics: ['Walking posture & natural rhythm', 'Head position while moving', 'Personal space & social distance', 'Navigating crowded rooms', 'Entering and exiting with ease'],
    exercises: ['Confident walking exercise', 'Room-entry practice', 'Spatial awareness training', 'Movement observation'],
    objective: 'Move naturally and comfortably — never hurried, hesitant, or artificially dominant.' },
  { icon: '🎙️', name: 'Voice, Speech & Synchronisation', tag: 'Words, voice and body — one instrument',
    intro: 'Voice is not strictly body language, but vocal delivery is inseparable from presence. Slow down, pause, land your points.',
    topics: ['Speaking pace & natural pauses', 'Volume and vocal clarity', 'Conversational rhythm', 'Speech–body synchronisation', 'Active listening, no interruptions'],
    exercises: ['Slow, clear speech drill', 'Record & review your voice', 'Natural pause practice', 'Conversational listening'],
    objective: 'A communication style where your words, voice and body language work together as one.' },
  { icon: '🏛️', name: 'Social Intelligence & Room Awareness', tag: 'Read the room, then join it',
    intro: 'Learn to navigate unfamiliar rooms: group dynamics, introductions, conversational boundaries, formal and informal alike.',
    topics: ['Entering unfamiliar rooms', 'Reading group dynamics carefully', 'Introducing yourself with ease', 'Joining — and leaving — conversations', 'Knowing when to speak, when to listen'],
    exercises: ['Networking simulation', 'The unfamiliar-room exercise', 'Group conversation practice', 'Professional introduction training'],
    objective: 'Become comfortable with different personalities in any social situation.' },
  { icon: '🦁', name: 'Composure, Confidence & Presence', tag: 'Calm is a trainable skill',
    intro: 'The psychological foundation beneath it all: managing nervousness, accepting silence, and needing no one’s approval to be at ease.',
    topics: ['Managing nervousness & social anxiety', 'Letting go of approval-seeking', 'Emotional composure under pressure', 'Handling criticism & disagreement', 'Comfortably accepting silence'],
    exercises: ['The composure challenge', 'Comfortable-silence practice', 'Self-awareness exercises', 'Graded public-interaction challenges'],
    objective: 'Internal confidence that naturally reflects in your external behaviour.' },
];
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const pillarList = $('#pillarList'), pillarDetail = $('#pillarDetail');
PILLARS.forEach((p, i) => {
  const b = document.createElement('button');
  b.className = 'pillar-btn' + (i === 0 ? ' active' : '') + (store.pillars.includes(i) ? ' learned' : '');
  b.setAttribute('role', 'tab');
  b.innerHTML = `<span class="p-num">${roman[i]}</span><span class="p-name">${p.name}</span><span class="p-icon">${p.icon}</span><span class="p-check">✓</span>`;
  b.addEventListener('click', () => selectPillar(i));
  pillarList.appendChild(b);
});
function selectPillar(i) {
  const p = PILLARS[i], learned = store.pillars.includes(i);
  $$('.pillar-btn').forEach((b, j) => b.classList.toggle('active', j === i));
  pillarDetail.innerHTML = `
    <div class="fade-swap">
      <p class="eyebrow">Pillar ${roman[i]} · ${p.icon}</p>
      <h3>${p.name.split('&')[0].trim()} <em>${p.tag.split(' ').slice(-2).join(' ')}</em></h3>
      <p class="p-intro">${p.intro}</p>
      <div class="pillar-columns">
        <div><h4>Topics</h4><ul>${p.topics.map(t => `<li>${t}</li>`).join('')}</ul></div>
        <div><h4>Practical exercises</h4><ul>${p.exercises.map(t => `<li>${t}</li>`).join('')}</ul></div>
      </div>
      <div class="objective-box"><h4>Learning objective</h4><p>“${p.objective}”</p></div>
      <button class="btn ${learned ? 'btn-ghost' : 'btn-gold'} btn-sm" id="learnBtn">${learned ? '✓ Learned — tap to undo' : 'Mark pillar learned ✓'}</button>
    </div>`;
  $('#learnBtn').addEventListener('click', () => {
    const idx = store.pillars.indexOf(i);
    idx >= 0 ? store.pillars.splice(idx, 1) : store.pillars.push(i);
    save(); selectPillar(i);
    pillarList.children[i].classList.toggle('learned', store.pillars.includes(i));
    updateProgress();
  });
}
selectPillar(0);

/* ═══════════════ VISUAL STUDIO — tabs ═══════════════ */
$$('.studio-tab').forEach(tab => tab.addEventListener('click', () => {
  $$('.studio-tab').forEach(t => { t.classList.toggle('active', t === tab); t.setAttribute('aria-selected', t === tab); });
  $$('.studio-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + tab.dataset.tab));
}));

/* ── Posture morph skeleton ── */
const NEUTRAL = { head:[200,64], neck:[200,96], shL:[160,112], shR:[240,112], elL:[148,196], elR:[252,196], wrL:[150,282], wrR:[250,282], hipL:[181,290], hipR:[219,290], kneeL:[175,398], kneeR:[225,398], ankL:[173,502], ankR:[227,502] };
const TENSE   = { head:[194,84], neck:[200,108], shL:[167,100], shR:[233,100], elL:[160,170], elR:[240,170], wrL:[189,204], wrR:[211,204], hipL:[184,290], hipR:[216,290], kneeL:[183,398], kneeR:[217,398], ankL:[185,502], ankR:[215,502] };
const jointDots = {};
Object.keys(NEUTRAL).forEach(k => {
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('r', k === 'head' ? 0 : 4.5);
  $('#sk-joints').appendChild(c); jointDots[k] = c;
});
const setLine = (id, a, b) => { const l = $(id); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const POSTURE_LESSONS = {
  neutral: { title: 'Neutral, relaxed alignment',
    what: 'Head level over the spine, shoulders down and back, arms resting naturally at your sides, weight spread evenly — nothing locked, nothing braced.',
    why: 'This is the posture people instinctively read as calm and self-assured. It costs zero effort to hold, so your attention stays on the conversation.',
    notice: 'The line from ear → shoulder → hip → ankle. Tension would show as raised shoulders and a dropped head.',
    mistakes: 'Standing at rigid attention, locking the knees, or forcing a "power pose" — stiffness reads as performance, not presence.',
    practice: 'Feet hip-width, unlock the knees, drop the shoulders on an exhale, lift the crown of your head. Hold for 60 seconds in the Mirror Studio.' },
  mid: { title: 'Easing out of tension…',
    what: 'Shoulders are coming down, the head is rising, and the hands are unclasping. You are between braced and balanced.',
    why: 'Most of daily life happens here — mildly tense. Noticing it is already most of the training.',
    notice: 'The hands: still gathered toward the body. Relaxation is travelling outward from the centre.',
    mistakes: 'Trying to "fix" posture by force instead of breathing out and letting the shoulders fall.',
    practice: 'Exhale slowly and let your arms hang heavy for three breaths. Shoulders follow gravity — you don’t have to hold them up.' },
  tense: { title: 'Tense & braced posture',
    what: 'Head dropped and turned slightly away, shoulders raised toward the ears, elbows tucked in, hands clasped tight at the waist — the body is bracing.',
    why: 'Braced posture quietly signals discomfort and self-protection, even when your words say something else.',
    notice: 'Raised shoulders, shallow collapse through the chest, hands wringing — a cluster, not a single gesture.',
    mistakes: 'Assuming this always means weakness or dishonesty. It usually just means nervous energy, cold, or habit.',
    practice: 'The reset: unclasp the hands, exhale, drop the shoulders, raise the eyes. Ten seconds, done between meetings.' },
};
const POSTURE_IDS = { title: 'postureLessonTitle', what: 'pl-what', why: 'pl-why', notice: 'pl-notice', mistakes: 'pl-mistakes', practice: 'pl-practice' };
const EYE_IDS = { title: 'eyesLessonTitle', what: 'el-what', why: 'el-why', notice: 'el-notice', mistakes: 'el-mistakes', practice: 'el-practice' };
const GESTURE_IDS = { title: 'gesturesLessonTitle', what: 'gl-what', why: 'gl-why', notice: 'gl-notice', mistakes: 'gl-mistakes', practice: 'gl-practice' };
const WALK_IDS = { title: 'walkingLessonTitle', what: 'wl-what', why: 'wl-why', notice: 'wl-notice', mistakes: 'wl-mistakes', practice: 'wl-practice' };
function renderLesson(map, L) {
  const t = document.getElementById(map.title); if (t) t.textContent = L.title;
  ['what', 'why', 'notice', 'mistakes', 'practice'].forEach(k => { const el = document.getElementById(map[k]); if (el) el.textContent = L[k]; });
}
function drawPose(t) { // t: 0 tense → 1 neutral
  const P = {}; Object.keys(NEUTRAL).forEach(k => P[k] = lerp(TENSE[k], NEUTRAL[k], t));
  const hipMid = [(P.hipL[0] + P.hipR[0]) / 2, (P.hipL[1] + P.hipR[1]) / 2];
  setLine('#sk-spine', P.neck, hipMid);
  setLine('#sk-shoulders', P.shL, P.shR); setLine('#sk-hips', P.hipL, P.hipR);
  setLine('#sk-armL1', P.shL, P.elL); setLine('#sk-armL2', P.elL, P.wrL);
  setLine('#sk-armR1', P.shR, P.elR); setLine('#sk-armR2', P.elR, P.wrR);
  setLine('#sk-legL1', P.hipL, P.kneeL); setLine('#sk-legL2', P.kneeL, P.ankL);
  setLine('#sk-legR1', P.hipR, P.kneeR); setLine('#sk-legR2', P.kneeR, P.ankR);
  const head = $('#sk-head'); head.setAttribute('cx', P.head[0]); head.setAttribute('cy', P.head[1]);
  Object.entries(P).forEach(([k, v]) => { jointDots[k].setAttribute('cx', v[0]); jointDots[k].setAttribute('cy', v[1]); });
  const eyeDy = -2 + (1 - t) * 5, eyeDx = 10;
  $('#sk-eyeL').setAttribute('cx', P.head[0] - eyeDx); $('#sk-eyeL').setAttribute('cy', P.head[1] + eyeDy);
  $('#sk-eyeR').setAttribute('cx', P.head[0] + eyeDx); $('#sk-eyeR').setAttribute('cy', P.head[1] + eyeDy);
  $('#sk-mouth').setAttribute('d', `M ${P.head[0] - 8} ${P.head[1] + 11} Q ${P.head[0]} ${P.head[1] + 11 + t * 8} ${P.head[0] + 8} ${P.head[1] + 11}`);
  $('#labelNeutral').classList.toggle('on', t > .5);
  $('#labelTense').classList.toggle('on', t <= .5);
  $('#poseReadout').textContent = t > .8 ? 'Relaxed shoulders · head level · hands at rest'
    : t > .45 ? 'Shoulders dropping · hands unclasping · breathing out'
    : t > .15 ? 'Shoulders rising · head dropping · hands gathering in'
    : 'Braced · clasped hands · shallow, guarded posture';
  renderLesson(POSTURE_IDS, POSTURE_LESSONS[t > .7 ? 'neutral' : t > .35 ? 'mid' : 'tense']);
}
$('#poseSlider').addEventListener('input', e => drawPose(e.target.value / 100));
drawPose(1);

/* ── Eye-contact demo ── */
const EYE_LESSONS = {
  natural: { title: 'Natural conversational eye contact',
    what: 'Gaze meets the other person, drifts naturally to listen and think, then returns. Blinking is relaxed and unhurried.',
    why: 'Comfortable eye contact signals attention and ease — it is one of the strongest non-verbal trust cues in conversation.',
    notice: 'The rhythm: look, look away to think, look back. It is a conversation, not a staring contest.',
    mistakes: 'Locking into unbroken staring, or watching the phone / floor while someone speaks to you.',
    practice: 'In your next chat, aim to hold eye contact while listening, then look away naturally when you speak. 70/30 is plenty.' },
  staring: { title: 'Excessive staring',
    what: 'Unbroken gaze, minimal blinking, raised intensity. Nothing moves — and that stillness itself becomes threatening.',
    why: 'In most cultures prolonged staring escalates confrontation. It makes the other person’s nervous system pay attention to you.',
    notice: 'The missing blinks and the fixed head. Real attention breathes; staring doesn’t.',
    mistakes: 'Trying to look "dominant" with your eyes. It reads as pressure, not confidence.',
    practice: 'Blink deliberately, soften the gaze, and let your eyes wander to their hands or the table between thoughts.' },
  away: { title: 'Looking away',
    what: 'Gaze drifts down and away, attention visibly elsewhere. A glance or two is natural; a pattern reads as disengagement.',
    why: 'People calibrate how much they trust and open up based on whether they feel seen and heard.',
    notice: 'Duration and direction: a thoughtful glance up differs from persistent floor-watching.',
    mistakes: 'Assuming avoided eye contact means dishonesty — it often means anxiety, introspection, or neurodivergence.',
    practice: 'When someone is speaking, return your gaze to their face every few seconds. Listening eyes, mostly.' },
};
let eyeMode = 'natural', eyeTimer = null;
const pupilL = $('#pupilL'), pupilR = $('#pupilR');
const setPupils = (x, y) => {
  pupilL.setAttribute('transform', `translate(${122 + x},${122 + y})`);
  pupilR.setAttribute('transform', `translate(${198 + x},${122 + y})`);
};
setPupils(0, 0);
$$('#faceDemo .eye').forEach(g => { g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center'; g.style.transition = 'transform .12s'; });
function blink() {
  if (eyeMode !== 'natural') return;
  $$('#faceDemo .eye').forEach(g => g.style.transform = 'scaleY(.08)');
  setTimeout(() => $$('#faceDemo .eye').forEach(g => g.style.transform = ''), 130);
  eyeTimer = setTimeout(blink, 2600 + Math.random() * 2600);
}
addEventListener('mousemove', e => {
  if (eyeMode !== 'natural') return;
  const r = $('#faceDemo').getBoundingClientRect();
  const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2.4)));
  const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2.4)));
  setPupils(dx * 8, dy * 4.5);
}, { passive: true });
function setEyeMode(mode) {
  eyeMode = mode; clearTimeout(eyeTimer);
  $$('[data-eyemode]').forEach(b => b.classList.toggle('active', b.dataset.eyemode === mode));
  const brow = mode === 'staring' ? 'translateY(6px)' : '';
  $('#browL').style.transform = brow; $('#browR').style.transform = brow;
  $('#mouthPath').setAttribute('d', mode === 'staring' ? 'M140 194 H180' : mode === 'away' ? 'M140 192 Q162 198 184 188' : 'M138 190 Q160 203 182 190');
  if (mode === 'natural') { setPupils(0, 0); blink(); }
  else if (mode === 'staring') setPupils(0, 0);
  else {
    const wander = () => { if (eyeMode !== 'away') return; setPupils(-8 + Math.random() * 16, 4 + Math.random() * 3); setTimeout(wander, 900 + Math.random() * 1200); };
    wander();
  }
  renderLesson(EYE_IDS, EYE_LESSONS[mode]);
}
$$('[data-eyemode]').forEach(b => b.addEventListener('click', () => setEyeMode(b.dataset.eyemode)));
renderLesson(EYE_IDS, EYE_LESSONS.natural);
blink();

/* ── Gestures & walking toggles ── */
const GESTURE_LESSONS = {
  calm: { title: 'Open-hand, purposeful movement',
    what: 'Slow, open gestures that rise and fall with the rhythm of speech, then return to rest. Palms visible, movements sized to the message.',
    why: 'Purposeful gestures make speech clearer and more persuasive — listeners literally understand words better with matched movement.',
    notice: 'Gestures that finish. Each one lands and settles, instead of looping.',
    mistakes: 'Pointing at faces, chopping the air, or gesturing while holding something fragile to your chest.',
    practice: 'Explain one idea aloud, using only two or three deliberate open-hand gestures. Then stop. Stillness is eloquent too.' },
  fidget: { title: 'Distracting, repetitive movement',
    what: 'Fast, small, looping movements — rubbing hands, tapping, adjusting sleeves. The hands are busy; the message is drowned.',
    why: 'Repetitive motion pulls attention away from your words and broadcasts nervous energy you may not even feel.',
    notice: 'Repetition without purpose. If a gesture repeats identically, it has stopped communicating.',
    mistakes: 'Pocket-jingling, pen-clicking, ring-twisting — anything you do on autopilot while stressed.',
    practice: 'Notice your default fidget for one day. Park both hands flat on the table or thigh when you listen. Awareness starves the habit.' },
};
$$('[data-gmode]').forEach(b => b.addEventListener('click', () => {
  $$('[data-gmode]').forEach(x => x.classList.toggle('active', x === b));
  $('#gestureSvg').className.baseVal = 'gesture-svg ' + b.dataset.gmode;
  renderLesson(GESTURE_IDS, GESTURE_LESSONS[b.dataset.gmode]);
}));
renderLesson(GESTURE_IDS, GESTURE_LESSONS.calm);

const WALK_LESSONS = {
  calm: { title: 'An unhurried, even rhythm',
    what: 'Head level, shoulders loose, stride even and unhurried, arms swinging naturally. You arrive at your pace, not the room’s.',
    why: 'Walk is often the first read people make of you — hurried movement signals insecurity, composed movement signals intent.',
    notice: 'Even tempo and a still head. The eyes lead; the body follows without sway.',
    mistakes: 'Rushing because you feel watched, staring at the floor, or marching like a parade.',
    practice: 'Walk one corridor today deliberately 20% slower than feels natural. Upright, eyes up, shoulders down.' },
  hurried: { title: 'The hurried walk',
    what: 'Shortened, quick steps, forward lean, head down, arms pinned. Everything says: I need to get out of here.',
    why: 'Speed reads as anxiety. Rooms notice it instantly — and remember it.',
    notice: 'The lean and the gaze at the floor. Hurry hides the eyes first.',
    mistakes: 'Speeding up when entering unfamiliar rooms, exactly when composure matters most.',
    practice: 'The 3-second pause: stop at the door, breathe, look around, then walk. Calm entry changes the whole room.' },
};
$$('[data-wmode]').forEach(b => b.addEventListener('click', () => {
  $$('[data-wmode]').forEach(x => x.classList.toggle('active', x === b));
  $('#walkSvg').className.baseVal = 'walk-svg ' + b.dataset.wmode;
  renderLesson(WALK_IDS, WALK_LESSONS[b.dataset.wmode]);
}));
renderLesson(WALK_IDS, WALK_LESSONS.calm);

/* ═══════════════ ROOM SIMULATOR ═══════════════ */
const SIMS = [
  { id: 'board', icon: '🏛️', name: 'The Corporate Boardroom', tag: 'Entering a room of senior professionals', takeaway: 'Plant your feet before you speak. Calm entry is half the impression.',
    intro: 'You step into a boardroom where senior professionals are already mid-conversation. Every eye flicks to the door — for one second.',
    steps: [
      { prompt: 'How do you enter?', choices: [
        { t: 'Slip quickly into the only empty chair at the far end, eyes down.', s: 0, f: 'Rushing reads as apology. You have arrived as if you don’t belong here — and the room believes you.' },
        { t: 'Pause at the threshold, nod to the table, catch the host’s eye, and take the offered seat.', s: 2, f: 'Excellent. The pause says "I’m at ease." Acknowledging the room before sitting claims your place without a word of showing off.' },
        { t: 'Interrupt to introduce yourself fully before anyone offers you a seat.', s: 1, f: 'Confident, but slightly mistimed. You centred yourself before reading the room. A nod first, then the intro, would land better.' } ] },
      { prompt: 'Seated. Your turn to introduce yourself.', choices: [
        { t: 'One calm sentence: your name, your role, and why you’re in the room.', s: 2, f: 'Clean and complete. Name, role, relevance — delivered at conversational pace with open hands resting on the table.' },
        { t: 'Check your phone first, then mumble your name.', s: 0, f: 'The phone says the room is less important than your messages. First impressions rarely recover from that.' },
        { t: 'Shake every hand around the table, one by one.', s: 1, f: 'Warm in intent, awkward in execution — eight handshakes is theatre. In boardrooms, a nod and eye contact carry further.' } ] },
      { prompt: 'A senior leader challenges your point, firmly.', choices: [
        { t: 'Lean in, cross your arms, and defend it immediately, faster and louder.', s: 0, f: 'Defensiveness is visible: crossed arms, raised pace, talking over. The argument stops mattering — only the tension remains.' },
        { t: 'Sit back, listen to the end, then: "That’s a fair challenge — here’s the data behind my view."', s: 2, f: 'Textbook composure. Relaxed posture, full listening, agreement where it’s due, then evidence. Authority without aggression.' },
        { t: 'Drop the point entirely and agree with everything.', s: 1, f: 'Safe, but you abandoned your own thinking. Composure isn’t surrender — it’s holding your ground calmly.' } ] } ] },
  { id: 'network', icon: '🤝', name: 'Networking With Strangers', tag: 'A floor full of unfamiliar faces', takeaway: 'Listen more than you speak, and leave like someone who never needed to linger.',
    intro: 'A professional networking event. Clusters of people, drinks in hand, every conversation already moving. You know no one.',
    steps: [
      { prompt: 'You approach a group of three mid-conversation.', choices: [
        { t: 'Stand at the edge, phone in hand, waiting to be noticed.', s: 1, f: 'You’re present but invisible. The phone gives you an excuse and takes away your opening.' },
        { t: 'Position yourself within earshot, listen, and join at a natural pause with eye contact.', s: 2, f: 'The classic entry: proximity + listening + a pause. You were invited in by your patience.' },
        { t: 'Insert your opinion into their sentence.', s: 0, f: 'Interrupting a stranger’s story is the fastest way to be politely frozen out.' } ] },
      { prompt: 'One person responds in monosyllables and drifts off.', choices: [
        { t: 'Keep asking questions, undeterred, until they warm up.', s: 0, f: 'Pursuing a disengaged person turns networking into an interrogation. Read the signal, release gracefully.' },
        { t: 'Ask one genuine question, listen well, then thank them and move on.', s: 2, f: 'Short, attentive, and finished cleanly. People remember brief good conversations far longer than long forced ones.' },
        { t: 'Hold eye contact hard, determined to "win" the interaction.', s: 1, f: 'Intensity isn’t connection. Ease off, smile, and let the conversation breathe or end.' } ] },
      { prompt: 'The conversation has peaked. How do you exit?', choices: [
        { t: 'Just turn and walk away mid-flow.', s: 0, f: 'No bridge, no farewell — they’ll feel dropped. Exit is part of the impression.' },
        { t: '“Great meeting you — I’ll let you get back to the group,” then step away smiling.', s: 2, f: 'Warm, clear, complete. You leave the door open and your dignity intact.' },
        { t: 'Linger nearby, waiting for another opening.', s: 1, f: 'Harmless but diminishing. Hovering signals you had nowhere else to be — claim the room instead.' } ] } ] },
  { id: 'stage', icon: '🎤', name: 'Speaking to an Audience', tag: 'Thirty faces, one spotlight', takeaway: 'Stillness is power: plant, breathe, look across — then speak.',
    intro: 'You’re presenting to thirty people. All eyes are on you. Your heart is audible — to you.',
    steps: [
      { prompt: 'The first ten seconds.', choices: [
        { t: 'Rush to the slides, click furiously, start talking to the screen.', s: 0, f: 'You’ve told the room your material matters more than they do. The audience checks out before the content even begins.' },
        { t: 'Plant your feet, breathe, look slowly across the whole audience, then begin.', s: 2, f: 'That pause is command. Feet planted, eyes travelling — the room settles because you settled first.' },
        { t: 'Open with an apology: "Sorry, I’m a bit nervous…"', s: 1, f: 'Honesty is human, but apologising hands your authority away. Silence and a breath would have done the same work.' } ] },
      { prompt: 'Mid-talk, you lose your thread. A slide won’t advance.', choices: [
        { t: 'Fidget, speed up, and power through.', s: 0, f: 'Nervous movement is contagious. The faster you move, the more anxious the room feels.' },
        { t: 'Pause, breathe, glance at your notes, and resume a touch slower.', s: 2, f: 'A calm pause feels ten times longer to you than to them. Slow is superpower here.' },
        { t: 'Grip the podium and joke nervously about the technology.', s: 1, f: 'A light joke can work — but gripping the podium anchors you to the furniture. Plant your feet instead.' } ] },
      { prompt: 'A pointed question from the back row:', choices: [
        { t: 'Feet planted, repeat the question, answer slowly with open hands.', s: 2, f: 'Repeating the question buys you time and shows command. Open hands, even pace — unshakeable.' },
        { t: 'Cross your arms and answer defensively, quickly.', s: 0, f: 'Crossed arms + volume + speed = argument, not authority. The room sides with the questioner.' },
        { t: 'Call on someone else to answer.', s: 1, f: 'Delegating can be wise with a genuine expert nearby — from the front of the room, it can read as avoidance.' } ] } ] },
  { id: 'influential', icon: '💼', name: 'Meeting Someone Influential', tag: 'The entrepreneur you’ve long admired', takeaway: 'Greet like an equal, listen like a student, disagree like a peer.',
    intro: 'You’re introduced to an experienced entrepreneur whose judgement you respect. The test is feeling equal while knowing they’re not.',
    steps: [
      { prompt: 'The introduction. How do you greet them?', choices: [
        { t: 'An overly firm handshake, gripping hard to match their energy.', s: 0, f: 'The squeeze contest is a movie cliché — and slightly painful. Grip strength was never the point.' },
        { t: 'A natural greeting, comfortable eye contact, ready to listen.', s: 2, f: 'Steady and unforced. You signal: I respect you, and I don’t need to prove anything.' },
        { t: 'Thank them five times before they’ve finished their sentence.', s: 1, f: 'Gratitude is good; grovelling flips the dynamic. One sincere thank-you carries more weight.' } ] },
      { prompt: 'They tell a story about a business failure.', choices: [
        { t: 'Glance at your watch, eager for your own story.', s: 0, f: 'Attention is the currency here. One watch-glance spends it all.' },
        { t: 'Listen fully, then ask a thoughtful follow-up question.', s: 2, f: 'You’ve just had the best networking conversation possible: they felt heard, and you looked like someone worth knowing.' },
        { t: 'Interrupt with your parallel experience.', s: 1, f: 'Relating is natural — but your story can wait sixty seconds. Theirs was the point of the moment.' } ] },
      { prompt: 'You mildly disagree with their take.', choices: [
        { t: 'Agree instantly to keep them comfortable.', s: 1, f: 'Pleasant, but you’ve traded your judgement for approval. That’s the exact habit this pillar trains away.' },
        { t: 'State your view respectfully, with curiosity about theirs.', s: 2, f: 'Disagreement delivered calmly is respect of the highest kind. Influential people notice it immediately.' },
        { t: 'Challenge them point-by-point to show you’re sharp.', s: 0, f: 'Sharpness performed becomes combat. Err on the side of curiosity — it’s also more interesting.' } ] } ] },
  { id: 'disagree', icon: '⚔️', name: 'Handling Disagreement', tag: 'Your view, challenged in public', takeaway: 'Relax first, listen fully, answer slowly. Composure wins arguments posture loses.',
    intro: 'During a group discussion, someone challenges your opinion directly — in front of everyone.',
    steps: [
      { prompt: 'The moment they push back.', choices: [
        { t: 'Interrupt immediately, hands raised, talking over them.', s: 0, f: 'Interruption + raised hands is a visible flinch. You’ve escalated before you’ve argued.' },
        { t: 'Relax your posture, let them finish, nod where the point lands.', s: 2, f: 'Letting them finish is the strongest move in the room. Your calm reframes the entire exchange.' },
        { t: 'Go quiet and cold; let the silence punish them.', s: 1, f: 'Withdrawal protects pride but abandons the point. Composure includes re-engaging.' } ] },
      { prompt: 'Your reply.', choices: [
        { t: 'Acknowledge their strongest point, then present yours, slowly.', s: 2, f: 'Acknowledge → evidence → conclusion. Measured pace, open posture: this is what authority sounds like.' },
        { t: 'Raise your volume; volume feels like being right.', s: 0, f: 'Volume reads as losing control, not winning. The room leans toward whoever is calmer.' },
        { t: 'Look around the group for people to side with you.', s: 1, f: 'Appealing to the audience outsources your confidence. Hold your own ground first.' } ] },
      { prompt: 'Five minutes later, the discussion moves on.', choices: [
        { t: 'Remain visibly tense, replaying the clash.', s: 0, f: 'Carrying the tension costs the next hour. Rooms read held grudges easily.' },
        { t: 'Return to normal eye contact and openness with the same person.', s: 2, f: 'Reset fully. Disagreement without residue is a rare, memorable kind of strength.' },
        { t: 'Over-apologise for the earlier friction.', s: 1, f: 'You don’t owe an apology for having a view. A simple "good discussion" closes it better.' } ] } ] },
];
let simSel = 0, simStep = 0, simScore = 0, simPicked = false;
const simList = $('#simList'), simStage = $('#simStage');
function renderSimList() {
  simList.innerHTML = '';
  SIMS.forEach((s, i) => {
    const done = store.sims[s.id];
    const b = document.createElement('button');
    b.className = 'sim-btn' + (i === simSel ? ' active' : '');
    b.innerHTML = `<span class="s-icon">${s.icon}</span><span><span class="s-name">${s.name}</span>${done ? '<span class="s-done">✓ Rehearsed</span>' : ''}</span>${done ? `<span class="s-best">${done.best} / ${s.steps.length * 2}</span>` : ''}`;
    b.addEventListener('click', () => { simSel = i; simStep = 0; simScore = 0; simPicked = false; renderSimList(); renderSimStage(); });
    simList.appendChild(b);
  });
}
const dotsHTML = total => `<div class="sim-dots">${Array.from({ length: total }, (_, i) => `<i class="${i < simStep ? 'done' : i === simStep ? 'on' : ''}"></i>`).join('')}</div>`;
function renderSimStage() {
  const sim = SIMS[simSel];
  if (simStep === 0 && !simPicked) {
    simStage.innerHTML = `
      <div class="sim-scene">${sim.icon}</div><h3>${sim.name.split(' ').slice(0, 2).join(' ')} <em>${sim.name.split(' ').slice(2).join(' ')}</em></h3>
      <p class="sim-intro-text">${sim.intro}</p>${dotsHTML(sim.steps.length)}
      <div class="sim-actions"><button class="btn btn-gold" id="simBegin">Step into the room →</button></div>`;
    $('#simBegin').addEventListener('click', () => { simPicked = true; renderSimStep(); });
    return;
  }
  if (simStep >= sim.steps.length) { renderSimResult(sim); return; }
  renderSimStep();
}
function renderSimStep() {
  const sim = SIMS[simSel], step = sim.steps[simStep];
  simStage.innerHTML = `
    <div class="sim-scene" style="font-size:2.2rem">${sim.icon}</div>
    <h3 style="font-size:1.3rem">${step.prompt}</h3>
    <p class="sim-score" style="margin:.4rem 0 1rem">Presence ${simScore} / ${sim.steps.length * 2}</p>${dotsHTML(sim.steps.length)}
    <div class="sim-choices">
      ${step.choices.map((c, i) => `<button class="choice-btn" data-i="${i}">${c.t}</button>`).join('')}
    </div>
    <div class="sim-feedback" id="simFeedback"></div>
    <div class="sim-actions" id="simNextRow"></div>`;
  $$('.choice-btn').forEach(btn => btn.addEventListener('click', () => {
    const c = step.choices[+btn.dataset.i];
    simScore += c.s;
    $$('.choice-btn').forEach((b, j) => {
      b.disabled = true;
      if (j === +btn.dataset.i) b.classList.add('picked-' + (c.s === 2 ? 'good' : c.s === 1 ? 'mid' : 'bad'));
    });
    const fb = $('#simFeedback');
    fb.className = 'sim-feedback show ' + (c.s === 2 ? 'good' : c.s === 1 ? 'mid' : 'bad');
    fb.innerHTML = `<b>${c.s === 2 ? '✦ Composed' : c.s === 1 ? '◎ Decent — with a wobble' : '✗ The room noticed'}</b>${c.f}`;
    const last = simStep === sim.steps.length - 1;
    $('#simNextRow').innerHTML = `<button class="btn btn-gold" id="simNext">${last ? 'See your result →' : 'Continue →'}</button>`;
    $('#simNext').addEventListener('click', () => { simStep++; simPicked = simStep > 0; renderSimStage(); });
  }));
}
function renderSimResult(sim) {
  const max = sim.steps.length * 2;
  const prev = store.sims[sim.id]?.best || 0;
  if (simScore > prev) store.sims[sim.id] = { best: simScore, at: todayISO() };
  save(); renderSimList(); updateProgress();
  const word = simScore === max ? 'Effortlessly composed.' : simScore >= max * .66 ? 'Steady under pressure.' : simScore >= max * .33 ? 'Getting there — watch the tells.' : 'The room ran you this time.';
  const next = SIMS[simSel + 1];
  simStage.innerHTML = `
    <div class="sim-scene">${sim.icon}</div>
    <h3><em>${simScore} / ${max}</em> — ${word}</h3>
    <p class="sim-intro-text" style="margin-top:.8rem">💡 ${sim.takeaway}</p>
    <div class="sim-actions">
      <button class="btn btn-gold" id="simReplay">↺ Replay scenario</button>
      ${next ? `<button class="btn btn-ghost" id="simNextRoom">Next room: ${next.name} →</button>` : '<a class="btn btn-ghost" href="#mirror">Continue to Mirror Studio ↓</a>'}
    </div>`;
  $('#simReplay').addEventListener('click', () => { simStep = 0; simScore = 0; simPicked = false; renderSimStage(); });
  const nr = $('#simNextRoom');
  if (nr) nr.addEventListener('click', () => { simSel++; simStep = 0; simScore = 0; simPicked = false; renderSimList(); renderSimStage(); });
}
renderSimList(); renderSimStage();

/* ═══════════════ MIRROR PRACTICE STUDIO ═══════════════ */
const EXERCISES = [
  { icon: '🧍', name: 'Neutral Posture Reset', meta: '2 min · Pillar I', secs: 120, steps: ['Stand feet hip-width. Unlock your knees.', 'Exhale and let your shoulders drop down and back.', 'Lift the crown of your head; level your gaze.', 'Hands hang heavy at your sides. Breathe evenly. Now — just stand.'] },
  { icon: '👁️', name: 'Balanced Gaze', meta: '90 sec · Pillar II', secs: 90, steps: ['Look at your own eyes in the mirror for a few seconds.', 'Soften: look away to the side, think a thought, return.', 'Notice tension in your jaw; let it go.', 'Finish with a relaxed, natural expression.'] },
  { icon: '✋', name: 'Open-Hand Stillness', meta: '2 min · Pillar III', secs: 120, steps: ['Rest both hands, open, on the table or your thighs.', 'Speak one sentence aloud with a single open gesture.', 'Let the gesture finish. Return hands to rest.', 'Notice how stillness after speaking feels like power.'] },
  { icon: '🚶', name: 'Room-Entry Walk', meta: '3 min · Pillar IV', secs: 180, steps: ['Walk slowly across the room — 20% slower than feels natural.', 'Head level, eyes up, shoulders loose.', 'Pause mid-room. Three breaths. Look around.', 'Walk on. Arrive like you belong — because you do.'] },
  { icon: '🦁', name: 'Comfortable Silence', meta: '2 min · Pillar VII', secs: 120, steps: ['Sit or stand. Hands at rest, shoulders down.', 'Say nothing for 30 seconds. Let the silence be ordinary.', 'Resist the fidget. Breathe.', 'Notice: silence is not an emergency.'] },
];
let exSel = 0, timerInt = null, elapsed = 0, running = false;
const CIRC = 326.7;
const exGrid = $('#mirrorExercises');
EXERCISES.forEach((ex, i) => {
  const b = document.createElement('button');
  b.className = 'ex-btn' + (i === 0 ? ' active' : '');
  b.innerHTML = `<span class="e-icon">${ex.icon}</span><span><span class="e-name">${ex.name}</span><span class="e-meta">${ex.meta}</span></span>`;
  b.addEventListener('click', () => selectExercise(i));
  exGrid.appendChild(b);
});
function fmt(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function drawTimer() {
  const ex = EXERCISES[exSel];
  const p = Math.min(1, elapsed / ex.secs);
  $('#ringProg').style.strokeDashoffset = CIRC * (1 - p);
  $('#timerText').textContent = fmt(Math.max(0, ex.secs - elapsed));
  $('#timerLabel').textContent = running ? 'training' : elapsed > 0 ? 'paused' : 'ready';
  $('#exerciseStep').textContent = elapsed >= ex.secs ? '✓ Drill complete — notice how your body feels now. Well done.' : ex.steps[Math.min(ex.steps.length - 1, Math.floor(p * ex.steps.length))];
}
function selectExercise(i) {
  exSel = i; stopTimer(); elapsed = 0;
  $$('.ex-btn').forEach((b, j) => b.classList.toggle('active', j === i));
  $('#exerciseTitle').textContent = EXERCISES[i].icon + ' ' + EXERCISES[i].name;
  $('#timerStart').disabled = false; $('#timerPause').disabled = true; $('#timerReset').disabled = true;
  $('#timerStart').textContent = '▶ Start';
  drawTimer();
}
function stopTimer() { clearInterval(timerInt); timerInt = null; running = false; }
$('#timerStart').addEventListener('click', () => {
  const ex = EXERCISES[exSel];
  if (elapsed >= ex.secs) elapsed = 0;
  running = true;
  $('#timerStart').disabled = true; $('#timerPause').disabled = false; $('#timerReset').disabled = false;
  timerInt = setInterval(() => {
    elapsed += .25;
    if (elapsed >= ex.secs) { elapsed = ex.secs; stopTimer(); $('#timerStart').disabled = false; $('#timerStart').textContent = '↺ Again'; $('#timerPause').disabled = true; }
    drawTimer();
  }, 250);
  drawTimer();
});
$('#timerPause').addEventListener('click', () => { stopTimer(); $('#timerStart').disabled = false; $('#timerStart').textContent = '▶ Resume'; $('#timerPause').disabled = true; drawTimer(); });
$('#timerReset').addEventListener('click', () => { stopTimer(); elapsed = 0; $('#timerStart').disabled = false; $('#timerStart').textContent = '▶ Start'; $('#timerPause').disabled = true; $('#timerReset').disabled = true; drawTimer(); });
selectExercise(0);

/* Camera mirror (local only) */
let camStream = null;
$('#cameraBtn').addEventListener('click', async () => {
  const video = $('#mirrorVideo'), ph = $('#mirrorPlaceholder'), btn = $('#cameraBtn');
  if (camStream) {
    camStream.getTracks().forEach(t => t.stop()); camStream = null;
    video.hidden = true; ph.hidden = false; btn.textContent = '🪞 Use my camera as a mirror';
    $('#mirrorStatus').textContent = 'Your reflection will appear here';
    return;
  }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    video.srcObject = camStream; video.hidden = false; ph.hidden = true;
    await video.play();
    btn.textContent = '⏹ Turn mirror off';
  } catch {
    ph.hidden = false;
    $('#mirrorStatus').textContent = 'Camera unavailable or permission declined — the illustrated mirror still guides every drill.';
  }
});

/* ═══════════════ ASSESSMENT ═══════════════ */
const DIMS = [
  { icon: '🧍', name: 'Posture', pos: 'You carry a balanced, relaxed frame — it reads before you speak.', grow: 'Posture first: unclench the shoulders, level the head, in the mirror for two minutes a day.' },
  { icon: '👁️', name: 'Eye Contact', pos: 'Your gaze is comfortable and attentive — people feel heard by you.', grow: 'Practise the 70/30 rule: eyes on the speaker while listening, natural glances away while you think.' },
  { icon: '✋', name: 'Gestures', pos: 'Your hands support your words instead of competing with them.', grow: 'Park your hands at rest when listening, and use fewer, larger gestures when you speak.' },
  { icon: '🚶', name: 'Movement', pos: 'You move with an even, unhurried rhythm through space.', grow: 'Slow your walk 20%. The 3-second door pause before entering any room.' },
  { icon: '🎙️', name: 'Voice & Pace', pos: 'Your pace and pauses give your words room to land.', grow: 'Slow down and add pauses. Record a one-minute talk and listen back.' },
  { icon: '🏛️', name: 'Room Awareness', pos: 'You read rooms well and join them without friction.', grow: 'Rehearse the boardroom and networking scenarios in the Simulator.' },
  { icon: '🦁', name: 'Composure', pos: 'Silence and attention don’t rattle you. That is rare, and it shows.', grow: 'Build tolerance for silence and being watched: the Composure drills in the Mirror Studio.' },
];
const QUESTIONS = [
  [0, 'I notice when my shoulders creep up toward my ears — and I release them.'],
  [0, 'I can stand or sit tall and relaxed for a whole conversation without fidgeting into a slouch.'],
  [1, 'I hold comfortable eye contact while listening, without staring.'],
  [1, 'My face shows what I’m feeling — interest, warmth, thought — without forcing it.'],
  [2, 'My hands rest calmly instead of fidgeting, tapping or gripping.'],
  [2, 'When I explain something, my gestures match my words rather than distract from them.'],
  [3, 'I walk at an even, unhurried pace — I don’t rush when I feel watched.'],
  [3, 'I’m aware of personal space and don’t crowd people or shrink away.'],
  [4, 'I speak slowly enough that people can follow, with pauses between points.'],
  [4, 'I listen without interrupting, even when I disagree.'],
  [5, 'Entering an unfamiliar room feels manageable — I can orient and join in.'],
  [5, 'I can introduce myself clearly in a professional setting.'],
  [6, 'I can endure a few seconds of silence without nervously filling it.'],
  [6, 'Disagreement or criticism doesn’t tighten my whole body.'],
];
let qIdx = 0, answers = Array(14).fill(null);
const likertRow = $('#likertRow');
[1, 2, 3, 4, 5].forEach(v => {
  const b = document.createElement('button');
  b.textContent = v; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
  b.addEventListener('click', () => {
    answers[qIdx] = v;
    $$('#likertRow button').forEach((x, j) => { x.classList.toggle('picked', j === v - 1); x.setAttribute('aria-checked', j === v - 1); });
    setTimeout(() => { qIdx >= 13 ? showResults() : (qIdx++, renderQuestion()); }, 380);
  });
  likertRow.appendChild(b);
});
function renderQuestion() {
  const [dim] = QUESTIONS[qIdx];
  $('#assessCounter').textContent = `Question ${qIdx + 1} of 14`;
  $('#assessBar').style.width = (qIdx / 14 * 100) + '%';
  $('#assessDimension').textContent = `${DIMS[dim].icon} ${DIMS[dim].name}`;
  $('#assessQuestion').textContent = QUESTIONS[qIdx][1];
  $$('#likertRow button').forEach((x, j) => { const on = answers[qIdx] === j + 1; x.classList.toggle('picked', on); x.setAttribute('aria-checked', on); });
}
function showResults() {
  const dimScores = DIMS.map((d, di) => {
    const vals = QUESTIONS.map((q, i) => q[0] === di ? answers[i] : null).filter(v => v !== null);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 5 * 100);
  });
  const overall = Math.round(answers.reduce((a, b) => a + b, 0) / 70 * 100);
  store.assessment = { score: overall, dims: dimScores, at: todayISO() }; save(); updateProgress();
  $('#assessQuiz').hidden = true; $('#assessResults').hidden = false;
  $('#assessBar').style.width = '100%';
  const word = overall >= 80 ? 'Composed & grounded' : overall >= 65 ? 'Steady presence' : overall >= 50 ? 'Building foundations' : 'Early training';
  $('#scoreValue').textContent = overall;
  $('#scoreWord').textContent = word;
  $('#scoreNote').textContent = overall >= 65
    ? 'You already carry yourself well. The Simulator rooms will sharpen the edges.'
    : overall >= 50 ? 'A solid base. Posture and gaze drills will lift everything else.'
    : 'Every expert presence was once untrained. Start with Pillar I and the posture slider.';
  $('#dimBars').innerHTML = dimScores.map((s, i) => `<div class="dim-row"><span class="d-name">${DIMS[i].icon} ${DIMS[i].name}</span><div class="bar"><i data-w="${s}"></i></div><span class="d-val">${s}%</span></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('#dimBars .bar i').forEach(el => el.style.width = el.dataset.w + '%');
    $('#scoreRing').style.strokeDashoffset = 427 * (1 - overall / 100);
  }));
  const order = [...dimScores.keys()].sort((a, b) => dimScores[b] - dimScores[a]);
  $('#strengthList').innerHTML = order.slice(0, 2).map(i => `<li>✦ <b>${DIMS[i].name}:</b> ${DIMS[i].pos}</li>`).join('');
  $('#growthList').innerHTML = order.slice(-2).reverse().map(i => `<li>◎ <b>${DIMS[i].name}:</b> ${DIMS[i].grow}</li>`).join('');
  $('#assessResults').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
}
$('#assessStart').addEventListener('click', () => {
  qIdx = 0; answers = Array(14).fill(null);
  $('#assessIntro').hidden = true; $('#assessResults').hidden = true; $('#assessQuiz').hidden = false;
  renderQuestion();
});
$('#assessBack').addEventListener('click', () => { if (qIdx > 0) { qIdx--; renderQuestion(); } });
$('#assessRetake').addEventListener('click', () => { $('#assessResults').hidden = true; $('#assessIntro').hidden = false; });
if (store.assessment) {
  const s = $('#assessSaved'); s.hidden = false;
  s.textContent = `✓ Last index: ${store.assessment.score} (${store.assessment.at}) — retake anytime.`;
}

/* ═══════════════ DAILY CHALLENGE + PROGRESS + ROADMAP ═══════════════ */
const CHALLENGES = [
  ['Relaxed shoulders, on purpose', 'Three times today, catch raised shoulders — exhale and drop them. Notice how your whole body follows.'],
  ['Listen with your eyes', 'In one real conversation, keep comfortable eye contact while the other person talks. Phone away.'],
  ['The 3-second door pause', 'Before entering any room today: stop, breathe, look around, then walk in.'],
  ['Introduce yourself cleanly', 'Practise once aloud: name, role, one line of relevance. Say it at conversational pace.'],
  ['One-minute recording', 'Record yourself explaining one idea. Watch hands, pace and posture — not your face.'],
  ['Notice one fidget', 'Pick your default nervous movement and simply catch it today. Awareness is the intervention.'],
  ['Listen without interrupting', 'In a discussion, count silently to two after someone finishes before responding.'],
  ['Open-hand conversations', 'Use two or three deliberate open-hand gestures while explaining something today.'],
  ['The slower corridor', 'Walk one familiar corridor 20% slower than usual, head up, shoulders down.'],
  ['Comfortable silence', 'Let one silence last five seconds longer than feels polite. Notice nothing breaks.'],
  ['Posture check, hourly', 'Set a quiet mental check: ear over shoulder over hip. Adjust once an hour.'],
  ['Disagree calmly', 'State one disagreement today — relaxed posture, full listening first, evidence second.'],
  ['Exit conversations well', 'End one chat with a warm, clean farewell line instead of drifting away.'],
  ['Be the calmest person', 'In one busy moment today, be visibly the slowest, steadiest person in it.'],
];
const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
const chIdx = dayOfYear() % 14;
$('#dailyDate').textContent = 'Today · ' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
$('#dailyTitle').textContent = CHALLENGES[chIdx][0];
$('#dailyText').textContent = CHALLENGES[chIdx][1];
function refreshDaily() {
  const done = !!store.daily[todayISO()];
  const btn = $('#dailyDone');
  btn.textContent = done ? '✓ Done today — see you tomorrow' : 'Mark today done ✓';
  btn.classList.toggle('done-state', done);
  const msgs = ['Presence is built in repetitions nobody sees.', 'Streaks are just promises you keep small.', 'Calm compounds. Keep going.'];
  $('#dailyEncourage').textContent = done ? msgs[dayOfYear() % msgs.length] : '';
}
$('#dailyDone').addEventListener('click', () => {
  const t = todayISO();
  if (store.daily[t]) return;
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  store.streak = store.lastDaily === yesterday ? store.streak + 1 : 1;
  store.lastDaily = t; store.daily[t] = true; save();
  refreshDaily(); updateProgress();
});
const ROADMAP = ['Neutral posture reset, morning & evening', 'Door pause: breathe before every room', 'Eye-contact listening, one conversation', 'Slow the walk 20% today', 'Open-hand explanation drill', 'Record a 1-minute talk; watch it', 'Run the Boardroom simulator', 'Notice & park one fidget', 'Introduce yourself aloud, twice', 'Comfortable-silence drill, 2 min', 'Networking scenario + real hello', 'Disagree calmly, once, on purpose', 'Full Mirror Studio circuit', 'Retake the assessment. Compare.'];
$('#roadmap').innerHTML = ROADMAP.map((d, i) => `<div class="road-day${i === chIdx ? ' today' : ''}"><span class="r-day">Day ${i + 1}${i === chIdx ? ' · Today' : ''}</span><p>${d}</p></div>`).join('');

function updateProgress() {
  const simsDone = Object.keys(store.sims).length;
  const assess = store.assessment ? 1 : 0;
  const streakPct = Math.min(100, store.streak / 7 * 100);
  $('#progPillars').textContent = `${store.pillars.length} / 7`;
  $('#barPillars').style.width = (store.pillars.length / 7 * 100) + '%';
  $('#progSims').textContent = `${simsDone} / 5`;
  $('#barSims').style.width = (simsDone / 5 * 100) + '%';
  $('#progAssess').textContent = store.assessment ? store.assessment.score + ' / 100' : 'Not taken';
  $('#barAssess').style.width = assess * 100 + '%';
  $('#progStreak').textContent = store.streak + (store.streak === 1 ? ' day 🔥' : ' days 🔥');
  $('#barStreak').style.width = streakPct + '%';
  const overall = Math.round(store.pillars.length / 7 * 40 + simsDone / 5 * 30 + assess * 20 + store.streak / 7 * 10);
  $('#progOverall').textContent = overall + '%';
  $('#navProgressBar').style.setProperty('--p', overall + '%');
  $('#navProgressText').textContent = overall + '%';
}
refreshDaily(); updateProgress();
