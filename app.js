// Simple single-file app logic
const storageKey = 'mixandsip.recipes';
let recipes = loadRecipes();
let showingFavorites = false;

const cardsEl = document.getElementById('cards');
const searchEl = document.getElementById('search');
const filterEl = document.getElementById('filter');
const favoritesBtn = document.getElementById('favoritesBtn');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const newRecipeBtn = document.getElementById('newRecipeBtn');
const formPanel = document.getElementById('formPanel');
const closeForm = document.getElementById('closeForm');
const recipeForm = document.getElementById('recipeForm');
const cancelForm = document.getElementById('cancelForm');
const shoppingListBtn = document.getElementById('shoppingListBtn');

searchEl.addEventListener('input', render);
filterEl.addEventListener('change', render);
favoritesBtn.addEventListener('click', ()=>{ showingFavorites = !showingFavorites; favoritesBtn.classList.toggle('active'); render(); });
closeModal.addEventListener('click', ()=>setModal(false));
newRecipeBtn.addEventListener('click', ()=>setForm(true));
closeForm.addEventListener('click', ()=>setForm(false));
cancelForm.addEventListener('click', ()=>setForm(false));
recipeForm.addEventListener('submit', onSaveRecipe);
shoppingListBtn.addEventListener('click', showShoppingList);

render();

function loadRecipes(){
  try{
    const raw = localStorage.getItem(storageKey);
    if(raw){
      return JSON.parse(raw);
    }
  }catch(e){}
  // fall back to embedded RECIPES
  return RECIPES.map(r=>({...r, favorite:false}));
}

function saveRecipes(){
  localStorage.setItem(storageKey, JSON.stringify(recipes));
}

function render(){
  const q = searchEl.value.trim().toLowerCase();
  const type = filterEl.value;
  const list = recipes.filter(r=>{
    if(showingFavorites && !r.favorite) return false;
    if(type !== 'all' && r.type !== type) return false;
    if(!q) return true;
    const hay = [r.title, r.notes, r.ingredients.join(' '), r.steps.join(' ')].join(' ').toLowerCase();
    return hay.includes(q);
  });
  cardsEl.innerHTML = '';
  list.forEach(r=>{
    const el = document.createElement('div'); el.className='card';
    el.innerHTML = `<h4>${escapeHtml(r.title)} <span class="fav" data-id="${r.id}">${r.favorite? '★': '☆'}</span></h4>
      <div class="meta"><div>${r.type.charAt(0).toUpperCase()+r.type.slice(1)}</div><div class="pill-count">${r.ingredients.length} ingredients</div></div>
      <div class="tags"><div class="tag-pill">${r.notes? escapeHtml(r.notes).slice(0,48): ''}</div></div>`;
    el.querySelector('.fav').addEventListener('click', e=>{ e.stopPropagation(); toggleFav(r.id); });
    el.addEventListener('click', ()=>openDetail(r.id));
    cardsEl.appendChild(el);
  });
  if(list.length===0) cardsEl.innerHTML = '<div class="card">No recipes match your search.</div>';
}

function toggleFav(id){
  const r = recipes.find(x=>x.id===id); if(!r) return; r.favorite = !r.favorite; saveRecipes(); render();
}

function openDetail(id){
  const r = recipes.find(x=>x.id===id); if(!r) return;
  modalBody.innerHTML = `<h2>${escapeHtml(r.title)}</h2>
    <div class="meta">Type: ${r.type}</div>
    <h3>Ingredients</h3>
    <ul class="recipe-ingredients">${r.ingredients.map(i=>`<li>${escapeHtml(i)}</li>`).join('')}</ul>
    <h3>Steps</h3>
    <ol>${r.steps.map(s=>`<li>${escapeHtml(s)}</li>`).join('')}</ol>
    <p class="footer-note">${escapeHtml(r.notes||'')}</p>
    <div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end">
      <button id="useBtn">Use / Add to list</button>
      <button id="editBtn">Edit</button>
    </div>`;
  setModal(true);
  document.getElementById('useBtn').addEventListener('click', ()=>{ addToShopping(r); setModal(false); });
  document.getElementById('editBtn').addEventListener('click', ()=>{ populateForm(r); setModal(false); setForm(true); });
}

function setModal(shown){ modal.setAttribute('aria-hidden', !shown); if(shown) modal.style.display='flex'; else modal.style.display='none'; }
function setForm(shown){ 
  formPanel.setAttribute('aria-hidden', !shown); 
  formPanel.style.display = shown? 'flex':'none'; 
  if(!shown){ 
    recipeForm.reset(); 
    // remove hidden id when closing (so new create has a fresh id)
    const idField = recipeForm.querySelector('input[name="id"]'); if(idField) idField.remove();
  } else {
    // autofocus first field and attach autosize handlers
    setTimeout(()=>{
      const first = recipeForm.querySelector('[name="title"]'); if(first) first.focus();
      attachAutosize();
    },50);
  }
}

function onSaveRecipe(e){
  e.preventDefault();
  const fd = new FormData(recipeForm);
  const id = fd.get('id') || ('r'+Date.now());
  const newR = {
    id: id,
    title: fd.get('title'),
    type: fd.get('type'),
    ingredients: fd.get('ingredients').split('\n').map(s=>s.trim()).filter(Boolean),
    steps: fd.get('steps').split('\n').map(s=>s.trim()).filter(Boolean),
    notes: fd.get('notes'),
    favorite:false
  };
  // replace existing recipe with same id if present
  recipes = recipes.filter(r=>r.id !== newR.id);
  recipes.unshift(newR);
  saveRecipes();
  setForm(false);
  render();
}

function populateForm(r){
  recipeForm.title.value = r.title || '';
  recipeForm.type.value = r.type || 'mocktail';
  recipeForm.ingredients.value = r.ingredients.join('\n');
  recipeForm.steps.value = r.steps.join('\n');
  recipeForm.notes.value = r.notes || '';
  // ensure the saved id remains on submit by attaching to a hidden field if needed
  if(!recipeForm.querySelector('input[name="id"]')){
    const idField = document.createElement('input'); idField.type='hidden'; idField.name='id'; recipeForm.appendChild(idField);
  }
  recipeForm.id.value = r.id;
  // autosize textareas so content is visible when editing
  attachAutosize();
}

// autosize helper for textareas in the form
function attachAutosize(){
  const areas = recipeForm.querySelectorAll('textarea');
  areas.forEach(a=>{
    const resize = ()=>{ a.style.height = 'auto'; a.style.height = (a.scrollHeight) + 'px'; };
    a.removeEventListener('input', resize); // safe to remove then add
    a.addEventListener('input', resize);
    resize();
  });
}

function showShoppingList(){
  // build shopping list from currently visible recipes
  const q = searchEl.value.trim().toLowerCase();
  const type = filterEl.value;
  const list = recipes.filter(r=>{
    if(showingFavorites && !r.favorite) return false;
    if(type !== 'all' && r.type !== type) return false;
    if(!q) return true;
    const hay = [r.title, r.notes, r.ingredients.join(' '), r.steps.join(' ')].join(' ').toLowerCase();
    return hay.includes(q);
  });
  const items = {};
  list.forEach(r=> r.ingredients.forEach(i=> items[i] = (items[i]||0)+1));
  modalBody.innerHTML = `<h2>Shopping list</h2><ul>${Object.keys(items).map(i=>`<li>${escapeHtml(i)}</li>`).join('')}</ul><div style="text-align:right;margin-top:12px"><button id="closeList">Close</button></div>`;
  setModal(true);
  document.getElementById('closeList').addEventListener('click', ()=> setModal(false));
}

function addToShopping(recipe){
  // Quick add: mark in localStorage 'toBuy' list
  const key = storageKey + '.toBuy';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  recipe.ingredients.forEach(i=> { if(!list.includes(i)) list.push(i); });
  localStorage.setItem(key, JSON.stringify(list));
  alert('Added to your shopping list. Open "Generate Shopping List" to view.');
}

function escapeHtml(s){ if(!s) return ''; return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// Initial render helper
// If RECIPES exist and localStorage empty, we'll seed them in save spot
(function seed(){ if(!localStorage.getItem(storageKey)) { saveRecipes(); } }());
