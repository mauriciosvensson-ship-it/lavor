(() => {
  const get = id => document.getElementById(id);
  const form = get('coachform'), mode = get('cmode'), select = get('ctemplate');
  if (!form || !mode || !select) return;
  const templates = [
    ['modern','Modernt','Tydlig toppbanner'],
    ['classic','Klassiskt','Centrerat, med serifstil'],
    ['simple','Professionellt','Enkel kolumn, utan grafik (ATS)'],
    ['creative','Kreativt','Två kolumner med sidofält'],
    ['starter','Utan erfarenhet','Utbildning och kompetenser först'],
    ['career','Karriärbyte','Profil och överförbara kompetenser först']
  ];
  const sample = {name:'Sam Lind',role:'Butiksmedarbetare',contact:'sam@example.com · Malmö',goal:'Serviceinriktad och van vid att samarbeta i högt tempo.',exp:'Butikspraktik, 2025\nHjälpte kunder och organiserade varor.',edu:'Gymnasieexamen, 2025',skills:'Kundservice · Samarbete · Varuplock'};
  const headings = {goal:'Profil',exp:'Erfarenhet',edu:'Utbildning',skills:'Kompetenser'};
  const order = {starter:['edu','skills','goal','exp'],career:['goal','skills','exp','edu']};
  const getTemplate = () => templates.find(t => t[1] === select.value)?.[0] || 'modern';
  function el(tag, cls, value) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value) n.textContent = value;
    return n;
  }
  function draw(root, key, data, mini = false) {
    root.className = 'jdx-cv-sheet jdx-cv-' + key + (mini ? ' jdx-cv-mini-sheet' : '');
    const head = el('div','jdx-cv-head'), identity = el('div','jdx-cv-id');
    identity.append(el(mini ? 'div' : 'h3','jdx-cv-name',data.name || 'Mitt CV'));
    if (data.role) identity.append(el('p','jdx-cv-role',data.role));
    if (data.contact) identity.append(el('p','jdx-cv-contact',data.contact));
    head.append(identity);
    if (data.photo && key !== 'simple') {
      const photo = el('img','jdx-cv-photo');
      photo.src = data.photo;
      photo.alt = 'CV-foto';
      head.append(photo);
    }
    const body = el('div','jdx-cv-body');
    for (const name of order[key] || ['goal','exp','edu','skills']) {
      if (!data[name]) continue;
      const section = el('div','jdx-cv-part jdx-cv-part-' + name);
      section.append(el(mini ? 'div' : 'h4','jdx-cv-heading',headings[name]),el('p','jdx-cv-copy',data[name]));
      body.append(section);
    }
    root.replaceChildren(head,body);
  }
  function values() {
    const read = id => get(id).value.trim();
    return {name:read('cname'),role:read('coachrole'),contact:read('ccontact'),goal:read('cgoal'),exp:read('cexp'),edu:read('cedu'),skills:read('cskills'),photo:get('cpreview').getAttribute('src')};
  }
  const gallery = el('fieldset','jdx-cv-gallery');
  gallery.append(el('legend',null,'Välj CV-mall'),el('p','jdx-cv-gallery-note','Jämför sex mallar. Korten visar samma exempel. Välj en mall för att se den större.'));
  const grid = el('div','jdx-cv-grid'), previewTitle = el('p','jdx-cv-preview-title'), preview = el('div');
  const buttons = [];
  for (const [key,label,description] of templates) {
    const b = el('button','jdx-cv-card');
    b.type = 'button';
    b.setAttribute('aria-label',label + ': ' + description);
    const thumbnail = el('div','jdx-cv-thumbnail'), paper = el('div');
    thumbnail.setAttribute('aria-hidden','true');
    draw(paper,key,sample,true);
    thumbnail.append(paper);
    b.append(thumbnail,el('strong',null,label),el('span','jdx-cv-card-detail',description));
    b.onclick = () => {
      select.value = label;
      update();

    };
    buttons.push([key,b]);
    grid.append(b);
  }
  const viewport = el('div','jdx-cv-preview');
  viewport.append(previewTitle,preview);
  gallery.append(grid,viewport);
  select.closest('label').hidden = true;
  select.closest('label').classList.add('jdx-cv-original-select');
  select.closest('label').after(gallery);
  const storeKey = 'jobbdax-cv-draft-v1';
  const actions = el('div','jdx-cv-draft-actions'), status = el('p','jdx-cv-draft-status');
  status.setAttribute('role','status');
  const help = el('p','jdx-cv-gallery-note','Utkastet sparas bara i den här webbläsaren, utan foto. Undvik att spara kontaktuppgifter på en delad enhet.');
  const fields = ['cname','coachrole','ccontact','cgoal','cexp','cedu','cskills','ctemplate'];
  function action(label, run) {
    const b = el('button',null,label);
    b.type = 'button';
    b.onclick = () => {
      try { run(); }
      catch { status.textContent = 'Kunde inte använda webbläsarens lagring. Du kan fortfarande spara som PDF.'; }
    };
    actions.append(b);
  }
  action('Spara CV-utkast',() => {
    if (!Object.values(values()).some(Boolean)) { status.textContent = 'Skriv något i ditt CV innan du sparar.'; return; }
    localStorage.setItem(storeKey,JSON.stringify(Object.fromEntries(fields.map(id=>[id,get(id).value]))));
    status.textContent = 'CV-utkast och mall sparade i den här webbläsaren.';
  });
  action('Öppna sparat utkast',() => {
    const raw = localStorage.getItem(storeKey);
    if (!raw) { status.textContent = 'Det finns inget sparat utkast här.'; return; }
    const draft = JSON.parse(raw);
    if (fields.some(id => get(id).value && id !== 'ctemplate' && get(id).value !== draft[id]) &&
      !window.confirm('Byta innehållet på sidan mot ditt sparade utkast?')) return;
    if (get('cphoto').value) {
      get('cphoto').value = '';
      get('cphoto').dispatchEvent(new Event('change'));
    }
    for (const id of fields) if (typeof draft[id] === 'string') get(id).value = draft[id];
    if (!select.value) select.selectedIndex = 0;
    update();
    status.textContent = 'CV-utkast öppnat. Lägg till ett foto igen om du vill.';
  });
  action('Radera sparat utkast',() => {
    if (!localStorage.getItem(storeKey)) { status.textContent = 'Det finns inget sparat utkast här.'; return; }
    if (!window.confirm('Radera CV-utkastet från den här webbläsaren?')) return;
    localStorage.removeItem(storeKey);
    status.textContent = 'Det sparade utkastet är raderat. Det du har på skärmen finns kvar tills du lämnar sidan.';
  });
  const actionsBox = el('div','jdx-cv-draft-box');
  actionsBox.append(actions,help,status);
  form.append(actionsBox);
  let lastDraft;
  function update() {
    gallery.hidden = actionsBox.hidden = mode.value !== 'cv';
    if (gallery.hidden) return;
    const key = getTemplate(), data = values();
    for (const [id,b] of buttons) b.setAttribute('aria-pressed',String(id === key));
    const hasData = Object.values(data).some(Boolean);
    previewTitle.textContent = (hasData ? 'Ditt CV · ' : 'Exempel · ') + select.value + (key === 'simple' ? ' · utan foto' : '');
    draw(preview,key,hasData ? data : sample);
    const doc = get('coachdoc');
    if (doc?.classList.contains('jdx-cv-sheet') && lastDraft) {
      lastDraft = data;
      draw(doc,key,lastDraft);
    }
  }
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  get('quickletter').addEventListener('click',update);
  form.addEventListener('submit',() => {
    if (mode.value !== 'cv') { lastDraft = undefined; return; }
    const doc = get('coachdoc');
    if (!doc) return;
    lastDraft = values();
    doc.removeAttribute('style');
    draw(doc,getTemplate(),lastDraft);
  });
  update();
})();
