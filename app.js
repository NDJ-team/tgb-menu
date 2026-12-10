import { firebaseConfig, ownerUid, ownerLogin, ownerEmail } from './firebase-config.js';
import { menuSeed } from './menu-data.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { collection, deleteDoc, doc, getFirestore, onSnapshot, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const configured = ['apiKey','authDomain','projectId','appId'].every(k => Boolean(firebaseConfig[k]));
const configuredOwnerUid = ownerUid.trim();
const normalizedOwnerLogin = ownerLogin.trim().toLocaleLowerCase('en');
const normalizedOwnerEmail = ownerEmail.trim().toLocaleLowerCase('en');
const categories = ['Всё меню','Национальное','Горячее','Супы','Закуски','Бар'];
let items = [];
let active = 'Всё меню';
let editingId = null;
let photo = '';
let loaded = false;
let loadError = false;
let usingSeed = false;
let authUser = null;
let db = null;
let auth = null;

const filters = document.querySelector('#filters');
const grid = document.querySelector('#grid');
const search = document.querySelector('#search');
const adminList = document.querySelector('#adminList');
const itemForm = document.querySelector('#itemForm');
const authBox = document.querySelector('#authBox');
const ownerControls = document.querySelector('#ownerControls');
const authMessage = document.querySelector('#authMessage');
const ownerStatus = document.querySelector('#ownerStatus');
const adminSearch = document.querySelector('#adminSearch');
const adminCategoryFilter = document.querySelector('#adminCategoryFilter');
const adminCount = document.querySelector('#adminCount');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const setAuthMessage = text => {
  if (authMessage) authMessage.textContent = text;
  if (ownerStatus) ownerStatus.textContent = text;
};

function render() {
  filters.innerHTML = categories.map(c => `<button class="filter ${active===c?'active':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  const q = search.value.trim().toLocaleLowerCase('ru');
  const shown = items.filter(x => (active==='Всё меню'||x.cat===active) && (!q || `${x.name} ${x.desc} ${x.cat}`.toLocaleLowerCase('ru').includes(q)));
  if (loadError || !loaded) {
    grid.innerHTML = `<div class="empty">${loadError ? 'Не удалось загрузить меню. Проверьте интернет и обновите страницу.' : 'Загружаем меню…'}</div>`;
    return;
  }
  if (!items.length) {
    grid.innerHTML = '<div class="empty">Актуальное меню появится здесь после добавления блюд и напитков владельцем клуба.</div>';
    return;
  }
  grid.innerHTML = shown.length ? shown.map(x => `<article class="card"><div class="photo">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy">` : '<div class="no-photo">TGB</div>'}<span class="badge">${esc(x.cat)}</span></div><div class="card-body"><div class="name-line"><h3>${esc(x.name)}</h3><span class="price">${esc(x.price)} сом</span></div><p class="desc">${esc(x.desc)}</p><div class="card-meta"><span class="weight"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 8h10l3 12H4L7 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>${esc(x.weight)}</span><span class="kind">${x.cat==='Бар'?'Напиток':'Блюдо'}</span></div></div></article>`).join('') : '<div class="empty">По этому запросу ничего не найдено. Измените поиск или выберите другой раздел.</div>';
}

function renderAdmin() {
  if (!adminList) return;
  const q = adminSearch.value.trim().toLocaleLowerCase('ru');
  const category = adminCategoryFilter.value;
  const shown = items.filter(x => (!category || x.cat === category) && (!q || `${x.name} ${x.desc} ${x.cat} ${x.weight}`.toLocaleLowerCase('ru').includes(q)));
  adminCount.textContent = `Всего позиций: ${items.length} · показано: ${shown.length}`;
  if (!items.length) {
    adminList.innerHTML = '<div class="admin-empty">Список пока пуст. Нажмите «Добавить позицию» и внесите актуальное меню клуба.</div>';
    return;
  }
  if (!shown.length) {
    adminList.innerHTML = '<div class="admin-empty">Поиск ничего не нашёл. Измените запрос или сбросьте фильтр.</div>';
    return;
  }
  adminList.innerHTML = shown.map(x => `<article class="admin-row">${x.img ? `<img class="admin-thumb" src="${esc(x.img)}" alt="Фото: ${esc(x.name)}" loading="lazy">` : '<div class="admin-thumb admin-photo-empty">Фото<br>не добавлено</div>'}<div><h3>${esc(x.name)} <span class="price">${esc(x.price)} сом</span></h3><small>${esc(x.cat)} · ${esc(x.weight)}${x.desc ? ` · ${esc(x.desc)}` : ''}</small></div><div class="admin-row-actions"><button class="admin-btn" data-edit="${esc(x.id)}" type="button">Изменить</button><button class="admin-btn danger" data-delete="${esc(x.id)}" type="button">Удалить</button></div></article>`).join('');
}

function setPhoto(value) {
  photo = value;
  const preview = document.querySelector('#photoPreview');
  if (value) preview.src = value; else preview.removeAttribute('src');
  preview.classList.toggle('hidden', !value);
  document.querySelector('#removePhoto').classList.toggle('hidden', !value);
}

function showForm(x=null) {
  editingId = x?.id ?? null;
  itemForm.classList.remove('hidden');
  adminList.classList.add('hidden');
  document.querySelector('#formTitle').textContent = x ? 'Изменить позицию' : 'Новая позиция';
  document.querySelector('#fName').value = x?.name ?? '';
  document.querySelector('#fCategory').value = x?.cat ?? (adminCategoryFilter.value || 'Национальное');
  document.querySelector('#fWeight').value = x?.weight ?? '';
  document.querySelector('#fPrice').value = x?.price ?? '';
  document.querySelector('#fDesc').value = x?.desc ?? '';
  document.querySelector('#fPhoto').value = x?.img?.startsWith('data:') ? '' : (x?.img ?? '');
  document.querySelector('#fFile').value = '';
  setPhoto(x?.img ?? '');
  document.querySelector('#saveAndAdd').classList.toggle('hidden', Boolean(x));
  document.querySelector('#fName').focus();
}

function closeForm() {
  itemForm.reset();
  itemForm.classList.add('hidden');
  adminList.classList.remove('hidden');
  editingId = null;
}

const isOwner = () => Boolean(authUser && authUser.emailVerified && configuredOwnerUid && authUser.uid === configuredOwnerUid);

function syncSeedControls() {
  const importBtn = document.querySelector('#importSeed');
  const seedHint = document.querySelector('#seedHint');
  if (importBtn) importBtn.classList.toggle('hidden', !(usingSeed && isOwner()));
  if (seedHint) seedHint.classList.toggle('hidden', !usingSeed);
}

function updateAdminVisibility() {
  const owner = isOwner();
  syncSeedControls();
  authBox.classList.toggle('hidden', owner);
  ownerControls.classList.toggle('hidden', !owner);
  if (owner) {
    renderAdmin();
    setAuthMessage('Вход выполнен. Изменения сразу синхронизируются с меню посетителей.');
  } else if (authUser && !configuredOwnerUid) setAuthMessage('Настройка владельца ещё не завершена.');
  else if (authUser) setAuthMessage('Этот аккаунт не назначен владельцем меню.');
}

const adminLayer = document.querySelector('#adminLayer');
function syncAdminRoute() {
  const open = location.hash === '#admin';
  adminLayer.classList.toggle('hidden', !open);
  document.body.style.overflow = open ? 'hidden' : '';
  closeForm();
  if (open) updateAdminVisibility(); else render();
}
function leaveAdmin() {
  history.replaceState(null, '', location.pathname + location.search);
  syncAdminRoute();
}
window.addEventListener('hashchange', syncAdminRoute);
document.querySelector('#adminClose').addEventListener('click', leaveAdmin);
document.querySelector('#authClose').addEventListener('click', leaveAdmin);
document.querySelector('#adminOpen').addEventListener('click', () => {
  if (location.hash === '#admin') syncAdminRoute();
  else location.hash = '#admin';
});
document.querySelector('#addItem').addEventListener('click', () => showForm());
document.querySelector('#cancelEdit').addEventListener('click', closeForm);
document.querySelector('#logoutOwner').addEventListener('click', async () => { if (auth) await signOut(auth); });
document.querySelector('#importSeed').addEventListener('click', async () => {
  const btn = document.querySelector('#importSeed');
  if (!authUser || !db || btn.disabled) return;
  btn.disabled = true;
  try {
    let done = 0;
    for (const entry of menuSeed) {
      await setDoc(doc(db, 'menuItems', entry.id), entry);
      done += 1;
      btn.textContent = `Сохраняем… ${done}/${menuSeed.length}`;
    }
    setAuthMessage(`Меню сохранено в базу: ${done} позиций. Теперь его можно редактировать.`);
  } catch (err) {
    setAuthMessage(`Не удалось сохранить меню: ${err.message}`);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Сохранить меню в базу';
  }
});

adminSearch.addEventListener('input', renderAdmin);
adminCategoryFilter.addEventListener('change', renderAdmin);
adminList.addEventListener('click', async e => {
  const edit = e.target.closest('[data-edit]');
  const del = e.target.closest('[data-delete]');
  if (edit) {
    const item = items.find(i => i.id === edit.dataset.edit);
    if (item) showForm(item);
  }
  if (del && confirm('Удалить эту позицию из общего меню?')) {
    try {
      await deleteDoc(doc(db, 'menuItems', del.dataset.delete));
      setAuthMessage('Позиция удалена из меню.');
    } catch (err) { setAuthMessage(`Не удалось удалить позицию: ${err.message}`); }
  }
});

document.querySelector('#fPhoto').addEventListener('input', e => setPhoto(e.target.value.trim()));
document.querySelector('#removePhoto').addEventListener('click', () => {
  document.querySelector('#fPhoto').value = '';
  document.querySelector('#fFile').value = '';
  setPhoto('');
});
document.querySelector('#fFile').addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let side = 600, data = '';
      do {
        const scale = Math.min(1, side / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        for (let q = .75; q >= .45; q -= .1) {
          data = canvas.toDataURL('image/jpeg', q);
          if (data.length <= 80000) break;
        }
        side -= 100;
      } while (data.length > 80000 && side >= 300);
      if (data.length > 250000) { setAuthMessage('Фото слишком большое. Выберите другое изображение.'); return; }
      document.querySelector('#fPhoto').value = '';
      setPhoto(data);
      setAuthMessage(`Фото подготовлено: ${file.name}`);
    };
    img.onerror = () => setAuthMessage('Не удалось открыть это изображение. Выберите другой файл.');
    img.src = reader.result;
  };
  reader.onerror = () => setAuthMessage('Не удалось прочитать файл. Попробуйте выбрать фото ещё раз.');
  reader.readAsDataURL(file);
});

itemForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (!authUser) return;
  const submitter = e.submitter;
  const saveAndAdd = submitter?.id === 'saveAndAdd' && !editingId;
  const nextCategory = document.querySelector('#fCategory').value;
  if (submitter) submitter.disabled = true;
  const id = editingId ?? `dish-${crypto.randomUUID()}`;
  const entry = {
    id,
    name: document.querySelector('#fName').value.trim(),
    cat: document.querySelector('#fCategory').value,
    weight: document.querySelector('#fWeight').value.trim(),
    price: Number(document.querySelector('#fPrice').value),
    desc: document.querySelector('#fDesc').value.trim(),
    img: photo
  };
  try {
    await setDoc(doc(db, 'menuItems', id), entry);
    closeForm();
    setAuthMessage(`«${entry.name}» сохранено. Позиция сразу появится в общем меню.`);
    if (saveAndAdd) {
      showForm();
      document.querySelector('#fCategory').value = nextCategory;
    }
  } catch (err) {
    setAuthMessage(`Не удалось сохранить позицию: ${err.message}`);
  } finally {
    if (submitter) submitter.disabled = false;
  }
});

filters.addEventListener('click', e => {
  const button = e.target.closest('[data-cat]');
  if (button) { active = button.dataset.cat; render(); }
});
search.addEventListener('input', render);

if (!configured) {
  setAuthMessage('Общая база не подключена. Владелец пока не сможет управлять меню.');
  document.querySelector('#loginForm button[type="submit"]').disabled = true;
} else {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  onSnapshot(collection(db, 'menuItems'), snapshot => {
    loaded = true;
    loadError = false;
    const remote = snapshot.docs.map(d => ({...d.data(), id: d.id}));
    usingSeed = remote.length === 0;
    items = usingSeed ? menuSeed : remote;
    render();
    renderAdmin();
    syncSeedControls();
    if (usingSeed) setAuthMessage('Показано готовое меню клуба. Владелец может сохранить его в базу одним нажатием.');
  }, err => {
    loadError = true;
    render();
    setAuthMessage(`Не удалось загрузить меню: ${err.message}`);
  });

  document.querySelector('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const login = document.querySelector('#authLogin').value.trim().toLocaleLowerCase('en');
      if (login !== normalizedOwnerLogin) throw new Error('Проверьте логин и пароль.');
      const credential = await signInWithEmailAndPassword(auth, normalizedOwnerEmail, document.querySelector('#authPassword').value);
      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        await signOut(auth);
        throw new Error('На почту владельца отправлена ссылка подтверждения. Подтвердите адрес и войдите снова.');
      }
      setAuthMessage('Вход выполнен.');
    } catch (err) { setAuthMessage(err.message); }
  });
  document.querySelector('#resetPassword').addEventListener('click', async () => {
    try {
      if (document.querySelector('#authLogin').value.trim().toLocaleLowerCase('en') !== normalizedOwnerLogin) throw new Error('Сначала введите логин.');
      await sendPasswordResetEmail(auth, normalizedOwnerEmail);
      setAuthMessage('Ссылка для смены пароля отправлена на почту владельца.');
    } catch (err) { setAuthMessage(err.message); }
  });
  onAuthStateChanged(auth, user => { authUser = user; updateAdminVisibility(); });
}

render();
syncAdminRoute();
