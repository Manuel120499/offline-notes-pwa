// Basic Offline Notes – LocalStorage + PWA install prompt + SW registration
const notesKey = 'pwa_notes_v1';
const noteInput = document.getElementById('noteInput');
const notesList = document.getElementById('notesList');
const addBtn = document.getElementById('addBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const installBtn = document.getElementById('installBtn');

function loadNotes(){
  try{
    return JSON.parse(localStorage.getItem(notesKey)) || [];
  }catch(e){
    return [];
  }
}

function saveNotes(notes){
  localStorage.setItem(notesKey, JSON.stringify(notes));
  renderNotes();
}

function renderNotes(){
  const notes = loadNotes();
  notesList.innerHTML = '';
  notes.slice().reverse().forEach((n, idx) => {
    const li = document.createElement('li');
    li.className = 'note';

    const left = document.createElement('div');
    const text = document.createElement('div');
    text.className = 'text';
    text.textContent = n.text;

    const meta = document.createElement('div');
    meta.className = 'meta';
    const d = new Date(n.createdAt);
    meta.textContent = d.toLocaleString();

    left.appendChild(text);
    left.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const del = document.createElement('button');
    del.className = 'ghost';
    del.textContent = 'Elimina';
    del.addEventListener('click', () => {
      const arr = loadNotes();
      // find by id
      const idxReal = arr.findIndex(x => x.id === n.id);
      if(idxReal !== -1){
        arr.splice(idxReal,1);
        saveNotes(arr);
      }
    });

    actions.appendChild(del);
    li.appendChild(left);
    li.appendChild(actions);
    notesList.appendChild(li);
  });
}

addBtn.addEventListener('click', () => {
  const txt = noteInput.value.trim();
  if(!txt) return;
  const arr = loadNotes();
  arr.push({ id: crypto.randomUUID(), text: txt, createdAt: Date.now() });
  saveNotes(arr);
  noteInput.value = '';
  noteInput.focus();
});

clearAllBtn.addEventListener('click', () => {
  if(confirm('Sicuro di cancellare tutte le note?')){
    saveNotes([]);
  }
});

// PWA: capture install prompt
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if(outcome === 'accepted'){
    console.log('User accepted install');
  }
  deferredPrompt = null;
  installBtn.hidden = true;
});

// Register Service Worker
if('serviceWorker' in navigator){
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(console.error);
  });
}

// Render on load
renderNotes();
