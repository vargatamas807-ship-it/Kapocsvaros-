const SUPABASE_URL = localStorage.getItem('kv_supabase_url') || '';
const SUPABASE_ANON_KEY = localStorage.getItem('kv_supabase_anon') || '';

const $ = id => document.getElementById(id);
const show = id => $(id).classList.remove('hidden');
const hide = id => $(id).classList.add('hidden');

let supabase = null;
let channel = null;
let roomCode = null;
let playerId = crypto.randomUUID();
let playerName = '';

function setStatus(message) {
  $('status').textContent = message;
}

async function connect() {
  let url = SUPABASE_URL;
  let key = SUPABASE_ANON_KEY;

  if (!url || !key) {
    url = prompt('Supabase Project URL:');
    if (!url) return false;

    key = prompt('Supabase publishable key:');
    if (!key) return false;

    url = url.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');

    localStorage.setItem('kv_supabase_url', url);
    localStorage.setItem('kv_supabase_anon', key);
  }

  try {
    const { createClient } = await import(
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
    );

    supabase = createClient(url, key);
    return true;
  } catch (error) {
    alert('Nem sikerült kapcsolódni: ' + error.message);
    return false;
  }
}

function makeCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function renderPlayers() {
  if (!channel) return;

  const state = channel.presenceState();
  const players = Object.values(state).flat();

  $('players').innerHTML = players
    .map(player => `<li>${escapeHtml(player.name || 'Játékos')}</li>`)
    .join('') || '<li>Várakozás játékosokra...</li>';
}

async function enterRoom(code) {
  roomCode = code.toUpperCase();

  $('roomTitle').textContent = 'Szobakód: ' + roomCode;

  hide('lobby');
  show('room');

  $('roomStatus').textContent = 'Kapcsolódás...';

  channel = supabase.channel('room:' + roomCode, {
    config: {
      presence: { key: playerId },
      broadcast: { self: true }
    }
  });

  channel.on('presence', { event: 'sync' }, renderPlayers);

  channel.on('broadcast', { event: 'game-start' }, () => {
    show('game');
    $('roomStatus').textContent = 'A játék elkezdődött!';
  });

  const status = await channel.subscribe(async state => {
    if (state === 'SUBSCRIBED') {
      await channel.track({
        id: playerId,
        name: playerName,
        joined_at: new Date().toISOString()
      });

      $('roomStatus').textContent =
        'Sikeresen csatlakoztál! Oszd meg a szobakódot a másik játékossal.';

      renderPlayers();
    }

    if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT') {
      $('roomStatus').textContent =
        'Kapcsolódási hiba. Ellenőrizd a Supabase beállításait.';
    }
  });
}

$('createRoom').addEventListener('click', async () => {
  playerName = $('playerName').value.trim() || 'Játékos';

  if (!await connect()) return;

  await enterRoom(makeCode());
});

$('joinRoom').addEventListener('click', async () => {
  playerName = $('playerName').value.trim() || 'Játékos';

  const code = $('roomCode').value.trim();

  if (code.length < 4) {
    setStatus('Adj meg egy érvényes szobakódot!');
    return;
  }

  if (!await connect()) return;

  await enterRoom(code);
});

$('copyInvite').addEventListener('click', async () => {
  const invite = 'Kapocsváros szobakód: ' + roomCode;

  try {
    await navigator.clipboard.writeText(invite);
    $('roomStatus').textContent = 'A meghívó szövege másolva!';
  } catch {
    $('roomStatus').textContent = invite;
  }
});

$('startGame').addEventListener('click', async () => {
  if (channel) {
    await channel.send({
      type: 'broadcast',
      event: 'game-start',
      payload: { round: 1 }
    });
  }

  show('game');
});

if (location.hash.startsWith('#room=')) {
  $('roomCode').value = location.hash.slice(6).toUpperCase();
}
