// Basic SPA with hash routing, selections, particles, and theme toggle
(function(){
  const appEl = document.getElementById('app');
  const totalEl = document.getElementById('totalPrice');
  const viewSummaryBtn = document.getElementById('viewSummaryBtn');
  // Dark theme only; removed toggle

  // ---- State ----
  // Clear localStorage to force refresh pricing
  localStorage.clear();
  let build = loadState();
  function defaultState(){
    return { cpu:null, motherboard:null, gpu:null, memory:null, ssd:null, hdd:null, psu:null, case:null, cooler:null, setup:[] };
  }

  // ---- Admin Authentication ----
  function showAdminAuth(){
    appEl.innerHTML = '';
    const authContainer = el('div', {class: 'auth-container'});
    
    const header = el('div', {class: 'section'}, [ el('h2', {}, ['Admin Login']) ]);
    authContainer.appendChild(header);
    
    const content = el('div', {class: 'auth-form'});
    
    // Admin message
    const adminMsg = el('div', {class: 'admin-message'}, [
      el('p', {}, ['Admin access required. Please sign in with your Google account.'])
    ]);
    content.appendChild(adminMsg);
    
    // Google Sign-In Button
    const googleBtn = el('button', {class: 'google-btn', type: 'button'}, ['Sign in with Google']);
    googleBtn.addEventListener('click', async () => {
      const result = await signInWithGoogle();
      if(result.success){ 
        setUserSession(result.user); 
        // Check if admin user
        if(result.user.email === 'mondayproject30@gmail.com'){
          location.hash = '#/admin';
        } else {
          alert('Access denied. Admin account required.');
          setUserSession(null);
          renderHome();
        }
      } else { 
        alert('Google sign-in failed: ' + result.error); 
      }
    });
    content.appendChild(googleBtn);
    
    const nav = el('div', {class:'row', style:'margin-top:10px'});
    const backBtn = el('button', {class:'ghost', type:'button'}, ['Back']);
    backBtn.addEventListener('click', (e)=>{
      e.preventDefault();
      e.stopPropagation();
      location.hash = '#/'
      renderHome();
    });
    nav.appendChild(backBtn);
    
    authContainer.appendChild(content);
    authContainer.appendChild(nav);
    appEl.appendChild(authContainer);
  }

  function renderAuth(){
    appEl.innerHTML = '';
    const authContainer = el('div', {class: 'auth-container'});
    
    const header = el('div', {class: 'section'}, [ el('h2', {}, ['Login / Sign Up']) ]);
    authContainer.appendChild(header);
    
    const tabs = el('div', {class:'row', style:'gap:8px'});
    const content = el('div', {class: 'auth-form'});
    const signInBtn = el('button', {class:'ghost'}, ['Sign In']);
    const signUpBtn = el('button', {class:'primary'}, ['Sign Up']);
    tabs.appendChild(signInBtn); tabs.appendChild(signUpBtn);
    authContainer.appendChild(tabs);

    function showSignIn(){
      signInBtn.className = 'primary'; signUpBtn.className = 'ghost';
      content.innerHTML = '';
      
      // Google Sign-In Button
      const googleBtn = el('button', {class: 'google-btn', type: 'button'}, ['Continue with Google']);
      googleBtn.addEventListener('click', async () => {
        const result = await signInWithGoogle();
        if(result.success){ 
          setUserSession(result.user); 
          renderHome(); 
        } else { 
          alert('Google sign-in failed: ' + result.error); 
        }
      });
      content.appendChild(googleBtn);
      
      const form = el('form', {class: 'auth-form-inner'});
      const emailRow = el('div', {class: 'form-row single'});
      const email = el('input', {type:'email', placeholder:'Email', required: true});
      emailRow.appendChild(email);
      
      const credentialsRow = el('div', {class: 'form-row'});
      const pass = el('input', {type:'password', placeholder:'Password', required: true});
      credentialsRow.appendChild(pass);
      
      const submit = el('button', {type:'submit', class:'primary'}, ['Sign In']);
      credentialsRow.appendChild(submit);
      
      form.appendChild(emailRow);
      form.appendChild(credentialsRow);
      
      form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const result = await signInUser(email.value.trim(), pass.value);
        if(result.success){ 
          setUserSession(result.user); 
          renderHome(); 
        } else { 
          alert('Invalid credentials: ' + result.error); 
        }
      });
      content.appendChild(form);
    }
    
    function showSignUp(){
      signInBtn.className = 'ghost'; signUpBtn.className = 'primary';
      content.innerHTML = '';
      
      // Google Sign-Up Button
      const googleBtn = el('button', {class: 'google-btn', type: 'button'}, ['Continue with Google']);
      googleBtn.addEventListener('click', async () => {
        const result = await signInWithGoogle();
        if(result.success){ 
          setUserSession(result.user); 
          renderHome(); 
        } else { 
          alert('Google sign-up failed: ' + result.error); 
        }
      });
      content.appendChild(googleBtn);
      
      const form = el('form', {class: 'auth-form-inner'});
      const usernameRow = el('div', {class: 'form-row single'});
      const username = el('input', {type:'text', placeholder:'Username', required: true});
      usernameRow.appendChild(username);
      
      const emailRow = el('div', {class: 'form-row single'});
      const email = el('input', {type:'email', placeholder:'Email', required: true});
      emailRow.appendChild(email);
      
      const credentialsRow = el('div', {class: 'form-row'});
      const pass = el('input', {type:'password', placeholder:'Password', required: true});
      credentialsRow.appendChild(pass);
      
      const submit = el('button', {type:'submit', class:'primary'}, ['Create Account']);
      credentialsRow.appendChild(submit);
      
      form.appendChild(usernameRow);
      form.appendChild(emailRow);
      form.appendChild(credentialsRow);
      
      form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const u = username.value.trim(); const em = email.value.trim(); const pw = pass.value;
        if(!u || !em || !pw){ alert('Please fill all fields'); return; }
        const result = await signUpUser(em, pw, u);
        if(result.success){
          setUserSession(result.user);
          renderHome();
        } else {
          alert('Registration failed: ' + result.error);
        }
      });
      content.appendChild(form);
    }
    
    signInBtn.addEventListener('click', showSignIn);
    signUpBtn.addEventListener('click', showSignUp);
    authContainer.appendChild(content);
    appEl.appendChild(authContainer);
    
    showSignUp();
    
    const nav = el('div', {class:'row', style:'margin-top:10px'});
    const backBtn = el('button', {class:'ghost', type:'button'}, ['Back']);
    backBtn.addEventListener('click', (e)=>{
      e.preventDefault();
      e.stopPropagation();
      location.hash = '#/'
      renderHome();
    });
    nav.appendChild(backBtn);
    appEl.appendChild(nav);
  }
  function storageKey(){
    const u = currentUser();
    return `pcbuild_state_v1_${u?.email || 'guest'}`;
  }
  function loadState(){
    try{
      const q = parseSharedFromHash();
      if(q) { localStorage.setItem(storageKey(), JSON.stringify(q)); location.hash = '#/'; return q; }
      const raw = localStorage.getItem(storageKey());
      if(!raw) return defaultState();
      const parsed = JSON.parse(raw);
      // migrations: if prior merged storage exists, split back to ssd/hdd
      if(parsed.storage && (parsed.storage.ssd || parsed.storage.hdd)){
        parsed.ssd = parsed.ssd ?? parsed.storage.ssd ?? null;
        parsed.hdd = parsed.hdd ?? parsed.storage.hdd ?? null;
        delete parsed.storage;
      }
      // ensure setup array
      if(!Array.isArray(parsed.setup)) parsed.setup = [];
      return { ...defaultState(), ...parsed };
    }catch{ return defaultState(); }
  }
  function saveState(){
    localStorage.setItem(storageKey(), JSON.stringify(build));
    updateTotal();
  }

  // ---- Firebase Authentication ----
  let currentUserData = null;

  function waitForFirebase(){
    return new Promise((resolve)=>{
      if(window.firebaseAuth){
        resolve();
      } else {
        setTimeout(()=> waitForFirebase().then(resolve), 100);
      }
    });
  }

  async function signUpUser(email, password, username){
    try{
      await waitForFirebase();
      const userCredential = await window.createUserWithEmailAndPassword(window.firebaseAuth, email, password);
      const user = userCredential.user;
      
      // Store additional user data in Firestore
      await window.setDoc(window.doc(window.firebaseDB, 'users', user.uid), {
        username: username,
        email: email,
        createdAt: new Date().toISOString()
      });
      
      return { success: true, user: { uid: user.uid, email: user.email, username: username } };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  async function signInUser(email, password){
    try{
      await waitForFirebase();
      const userCredential = await window.signInWithEmailAndPassword(window.firebaseAuth, email, password);
      const user = userCredential.user;
      
      // Get user data from Firestore
      const userDoc = await window.getDoc(window.doc(window.firebaseDB, 'users', user.uid));
      const userData = userDoc.data();
      
      return { success: true, user: { uid: user.uid, email: user.email, username: userData?.username || email.split('@')[0] } };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  async function signInWithGoogle(){
    try{
      await waitForFirebase();
      const provider = new window.GoogleAuthProvider();
      const userCredential = await window.signInWithPopup(window.firebaseAuth, provider);
      const user = userCredential.user;
      
      // Check if user exists in Firestore, if not create a new document
      const userDoc = await window.getDoc(window.doc(window.firebaseDB, 'users', user.uid));
      if (!userDoc.exists()) {
        await window.setDoc(window.doc(window.firebaseDB, 'users', user.uid), {
          username: user.displayName || user.email.split('@')[0],
          email: user.email,
          createdAt: new Date().toISOString()
        });
      }
      
      const userData = userDoc.data();
      return { success: true, user: { uid: user.uid, email: user.email, username: userData?.username || user.displayName || user.email.split('@')[0] } };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  async function logOutUser(){
    try{
      await waitForFirebase();
      await window.signOut(window.firebaseAuth);
      return { success: true };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  function currentUser(){
    return currentUserData;
  }

  function setUserSession(user){
    currentUserData = user;
    // reload per-user state when session changes
    build = loadState();
    updateTotal();
  }

  // ---- Firestore Database Functions ----
  async function saveBuildToFirestore(userId, buildData){
    try{
      await waitForFirebase();
      console.log('Firebase ready, attempting to save build...');
      const buildRef = await window.addDoc(window.collection(window.firebaseDB, 'builds'), {
        userId: userId,
        build: buildData,
        total: calcTotal(buildData),
        createdAt: new Date().toISOString()
      });
      console.log('Build saved successfully with ID:', buildRef.id);
      return { success: true, id: buildRef.id };
    } catch(error){
      console.error('Firestore save error:', error);
      return { success: false, error: error.message };
    }
  }

  // ---- Component Data Management ----
  async function loadComponentsFromFirestore(){
    try{
      await waitForFirebase();
      const docRef = window.doc(window.firebaseDB, 'components', 'catalog');
      const docSnap = await window.getDoc(docRef);
      
      if(docSnap.exists()){
        const data = docSnap.data();
        // Update the global Catalog object
        Object.assign(Catalog, data.catalog);
        console.log('Components loaded from Firestore');
        
        // Set up real-time listener for updates
        setupComponentListener();
        
        return { success: true };
      } else {
        // If no catalog exists, save the initial one
        await saveComponentsToFirestore();
        setupComponentListener();
        return { success: true };
      }
    } catch(error){
      console.error('Error loading components:', error);
      return { success: false, error: error.message };
    }
  }

  function setupComponentListener(){
    const docRef = window.doc(window.firebaseDB, 'components', 'catalog');
    
    // Real-time listener for component updates
    window.onSnapshot(docRef, (doc) => {
      if(doc.exists()){
        const data = doc.data();
        const currentUserEmail = currentUser()?.email;
        
        // Don't update if we're the one who made the change (to avoid loops)
        if(data.updatedBy !== currentUserEmail){
          console.log('Components updated by another user, refreshing...');
          Object.assign(Catalog, data.catalog);
          
          // Refresh current view
          const currentRoute = parseRoute();
          if(currentRoute.path === '/'){
            renderHome();
          } else if(currentRoute.path === '/_select'){
            renderSelect(currentRoute.comp);
          } else if(currentRoute.path === '/summary'){
            renderSummary();
          } else if(currentRoute.path === '/admin'){
            // Refresh admin view if open
            const mainContent = document.getElementById('adminMain');
            if(mainContent && mainContent.querySelector('.admin-options')){
              // Re-render current component editor
              const activeBtn = document.querySelector('.admin-comp-btn:hover, .admin-comp-btn.active');
              if(activeBtn){
                activeBtn.click();
              }
            }
          }
          
          // Update total price
          updateTotal();
        }
      }
    }, (error) => {
      console.error('Component listener error:', error);
    });
  }

  async function saveComponentsToFirestore(){
    try{
      await waitForFirebase();
      
      // Check if user is authenticated
      const user = currentUser();
      if(!user){
        console.error('No authenticated user for Firestore save');
        return { success: false, error: 'Authentication required' };
      }
      
      // Try to save to components collection
      const docRef = window.doc(window.firebaseDB, 'components', 'catalog');
      await window.setDoc(docRef, {
        catalog: Catalog,
        updatedAt: new Date().toISOString(),
        updatedBy: user.email || 'system'
      });
      console.log('Components saved to Firestore');
      return { success: true };
    } catch(error){
      console.error('Error saving components:', error);
      
      // Handle specific Firebase permission errors
      if(error.code === 'permission-denied' || error.message.includes('Missing or insufficient permissions')){
        // Fallback: Save to user's personal collection
        try {
          const user = currentUser();
          const userDocRef = window.doc(window.firebaseDB, 'users', user.uid, 'components', 'catalog');
          await window.setDoc(userDocRef, {
            catalog: Catalog,
            updatedAt: new Date().toISOString(),
            updatedBy: user.email || 'system'
          });
          console.log('Components saved to user collection (fallback)');
          return { success: true, fallback: true };
        } catch(fallbackError){
          console.error('Fallback save also failed:', fallbackError);
          return { success: false, error: 'Permission denied. Firestore write access not available.' };
        }
      }
      
      return { success: false, error: error.message };
    }
  }

  async function loadComponentsFromFirestore(){
    try{
      await waitForFirebase();
      
      // Try main components collection first
      const docRef = window.doc(window.firebaseDB, 'components', 'catalog');
      const docSnap = await window.getDoc(docRef);
      
      if(docSnap.exists()){
        const data = docSnap.data();
        // Update the global Catalog object
        Object.assign(Catalog, data.catalog);
        console.log('Components loaded from main Firestore collection');
        
        // Set up real-time listener for updates
        setupComponentListener();
        
        return { success: true };
      } else {
        // Try user collection as fallback
        const user = currentUser();
        if(user){
          const userDocRef = window.doc(window.firebaseDB, 'users', user.uid, 'components', 'catalog');
          const userDocSnap = await window.getDoc(userDocRef);
          
          if(userDocSnap.exists()){
            const userData = userDocSnap.data();
            Object.assign(Catalog, userData.catalog);
            console.log('Components loaded from user collection (fallback)');
            setupComponentListener();
            return { success: true };
          }
        }
        
        // If no catalog exists anywhere, save the initial one
        await saveComponentsToFirestore();
        setupComponentListener();
        return { success: true };
      }
    } catch(error){
      console.error('Error loading components:', error);
      return { success: false, error: error.message };
    }
  }

  async function updateComponentInFirestore(componentType, index, updatedOption){
    try{
      await waitForFirebase();
      
      // Get current catalog
      const docRef = window.doc(window.firebaseDB, 'components', 'catalog');
      const docSnap = await window.getDoc(docRef);
      
      if(docSnap.exists()){
        const data = docSnap.data();
        const catalog = data.catalog;
        
        // Update the specific component
        if(catalog[componentType] && catalog[componentType].options[index]){
          catalog[componentType].options[index] = updatedOption;
          
          // Save back to Firestore
          await window.setDoc(docRef, {
            catalog: catalog,
            updatedAt: new Date().toISOString(),
            updatedBy: currentUser()?.email || 'admin'
          });
          
          // Update local Catalog object
          Catalog[componentType].options[index] = updatedOption;
          
          console.log('Component updated in Firestore:', componentType, index);
          return { success: true };
        }
      }
      
      return { success: false, error: 'Component not found' };
    } catch(error){
      console.error('Error updating component:', error);
      return { success: false, error: error.message };
    }
  }

  async function getBuildsFromFirestore(userId){
    try{
      await waitForFirebase();
      const q = window.query(
        window.collection(window.firebaseDB, 'builds'),
        window.where('userId', '==', userId)
      );
      const querySnapshot = await window.getDocs(q);
      const builds = [];
      querySnapshot.forEach((doc) => {
        builds.push({
          id: doc.id,
          ...doc.data()
        });
      });
      return { success: true, builds: builds };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  async function deleteBuildFromFirestore(buildId){
    try{
      await waitForFirebase();
      await window.deleteDoc(window.doc(window.firebaseDB, 'builds', buildId));
      return { success: true };
    } catch(error){
      return { success: false, error: error.message };
    }
  }

  // Listen for auth state changes
  setTimeout(async()=>{
    await waitForFirebase();
    window.onAuthStateChanged(window.firebaseAuth, async(user)=>{
      if(user){
        const userDoc = await window.getDoc(window.doc(window.firebaseDB, 'users', user.uid));
        const userData = userDoc.data();
        currentUserData = { uid: user.uid, email: user.email, username: userData?.username || user.email.split('@')[0] };
      } else {
        currentUserData = null;
      }
      // Re-render if app is ready
      if(typeof router === 'function') router();
    });
    
    // Load components from Firestore after Firebase is ready
    await loadComponentsFromFirestore();
    
    // Initialize app after components are loaded
    router();
  }, 1000);

  // ---- Routing ----
  const routes = {
    '/': renderHome,
    '/select': renderSelect,
    '/summary': renderSummary,
    '/admin': renderAdmin,
  };
  function parseRoute(){
    const h = location.hash || '#/';
    const raw = h.startsWith('#') ? h.slice(1) : h; // remove '#'
    const parts = raw.split('/').filter(Boolean);   // remove leading '' from '/'
    if(parts.length === 0) return { path:'/' };
    if(parts[0] === 'select') return { path:'/_select', comp: parts[1] };
    if(parts[0] === 'summary' || parts[0] === 'cart') return { path:'/summary' };
    if(parts[0] === 'admin') return { path:'/admin' };
    return { path:'/' };
  }

  window.addEventListener('hashchange', () => router());
  viewSummaryBtn.addEventListener('click', () => { location.hash = '#/summary'; });

  function router(){
    const r = parseRoute();
    if(r.path === '/') return renderHome();
    if(r.path === '/_select') return renderSelect(r.comp);
    if(r.path === '/summary') return renderSummary();
    if(r.path === '/admin') return renderAdmin();
    renderHome();
  }

  // ---- Utilities ----
  function el(tag, attrs={}, children=[]) {
    const e = document.createElement(tag);
    for(const [k,v] of Object.entries(attrs)){
      if(k === 'class') e.className = v;
      else if(k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else if(k === 'html') e.innerHTML = v;
      else e.setAttribute(k, v);
    }
    for(const c of [].concat(children)){
      if(c == null) continue;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }

  function updateTotal(){
    totalEl.textContent = formatPrice(calcTotal(build));
  }

  function nextComponent(current){
    const idx = ComponentOrder.indexOf(current);
    for(let i=idx+1;i<ComponentOrder.length;i++){
      if(true) return ComponentOrder[i];
    }
    return null;
  }

  function selectionBadge(key){
    const val = build[key];
    if(key === 'setup'){
      const list = (val||[]).map(id => Catalog.setup.options.find(o=>o.id===id)?.name).filter(Boolean);
      return list.length ? list.join(', ') : '';
    } else if(val){
      const opt = Catalog[key].options.find(o=>o.id===val);
      return opt ? `${opt.name} — ${formatPrice(opt.price)}` : '';
    }
    return '';
  }

  // ---- Views ----
  function renderHome(){
    appEl.innerHTML = '';
    const header = el('div', {class:'section'}, []);
    const top = el('div', {class:'row', style:'justify-content:space-between; align-items:center'});
    const left = el('div', {});
    left.appendChild(el('h2', {class:'app-title'}, ['Build Your Own PC']));
    left.appendChild(el('div', {class:'desc app-title'}, ['Pick parts directly or click Build Now to follow the guided steps.']));
    const right = el('div', {class:'row', style:'gap:8px'});
    const u = currentUser();
    if(u){
      right.appendChild(el('span', {}, [`Hello, ${u.username}`]));
      const myBuildsBtn = el('button', {class:'ghost'}, ['My Builds']);
      myBuildsBtn.addEventListener('click', ()=> renderMyBuilds());
      right.appendChild(myBuildsBtn);
      
      // Show admin button only for admin user
      if(u.email === 'mondayproject30@gmail.com'){
        const adminBtn = el('button', {class:'primary admin-header-btn'}, ['Admin Portal']);
        adminBtn.addEventListener('click', ()=> location.hash = '#/admin');
        right.appendChild(adminBtn);
      }
      
      const lo = el('button', {class:'flat'}, ['Logout']);
      lo.addEventListener('click', async ()=>{ 
        await logOutUser();
        setUserSession(null); 
        renderHome(); 
      });
      right.appendChild(lo);
    } else {
      const adminBtn = el('button', {class:'ghost admin-header-btn'}, ['Admin']);
      adminBtn.addEventListener('click', ()=> showAdminAuth());
      right.appendChild(adminBtn);
      const li = el('button', {class:'primary'}, ['Login / Sign Up']);
      li.addEventListener('click', ()=> renderAuth());
      right.appendChild(li);
    }
    const buildNowBtn = el('button', {class:'primary', onClick: ()=> location.hash = `#/select/${ComponentOrder[0]}`}, ['Build Now']);
    right.appendChild(buildNowBtn);
    top.appendChild(left); top.appendChild(right);
    header.appendChild(top);
    appEl.appendChild(header);

    const grid = el('div', {class:'grid'});
    for(const key of ComponentOrder){
      const meta = Catalog[key];
      const card = el('div', {class:'card'});
      // name
      card.appendChild(el('h3', {}, [meta.title]));
      // selection summary
      const selText = selectionBadge(key);
      card.appendChild(el('div', {class:'desc'}, [selText]));
      // actions row
      const actionsRow = el('div', {class:'row', style:'gap:8px; justify-content:flex-end; margin-top:6px'});
      const selectBtn = el('button', {class:'ghost'}, ['Select']);
      selectBtn.addEventListener('click', (e)=>{
        card.classList.add('glow');
        setTimeout(()=> card.classList.remove('glow'), 350);
        location.hash = `#/select/${key}`;
      });
      actionsRow.appendChild(selectBtn);
      if(selText && selText.length){
        const updateBtn = el('button', {class:'flat', type:'button'}, ['Update']);
        updateBtn.addEventListener('click', (e)=>{
          e.preventDefault();
          e.stopPropagation();
          location.hash = `#/select/${key}`;
        });
        actionsRow.appendChild(updateBtn);
      }
      card.appendChild(actionsRow);
      grid.appendChild(card);
    }

    const actions = el('div', {class:'row', style:'margin-top:8px'});
    actions.appendChild(el('button', {class:'primary', onClick:()=> location.hash = '#/summary'}, ['Go to Summary']));

    appEl.appendChild(grid);
    appEl.appendChild(actions);
    updateTotal();
  }

  function renderSelect(component){
    if(!Catalog[component]){ location.hash = '#/'; return; }
    appEl.innerHTML = '';
    const meta = Catalog[component];

    // Progress and top controls
    const stepIndex = Math.max(0, ComponentOrder.indexOf(component));
    const totalSteps = ComponentOrder.length;
    const pct = Math.round(((stepIndex) / totalSteps) * 100);

    const header = el('div', {class:'section'}, []);
    const titleRow = el('div', {class:'row', style:'justify-content:space-between; align-items:center'});
    const leftTitle = el('div', {}, [ el('h2', {}, [meta.title]), el('div', {class:'desc'}, [meta.desc]) ]);
    const rightNav = el('div', {class:'row'});
    const prevKey = ComponentOrder[stepIndex-1];
    const nextKey = ComponentOrder[stepIndex+1];
    const backBtn = el('button', {class:'ghost', onClick: ()=> { if(prevKey) location.hash = `#/select/${prevKey}`; else location.hash = '#/'; }}, ['Back']);
    const nextBtn = el('button', {class:'primary', onClick: ()=> { if(nextKey) location.hash = `#/select/${nextKey}`; else location.hash = '#/summary'; }}, [nextKey? 'Next' : 'Finish']);
    rightNav.appendChild(backBtn);
    rightNav.appendChild(nextBtn);
    titleRow.appendChild(leftTitle);
    titleRow.appendChild(rightNav);
    const prog = el('div', {style:'height:6px; background:var(--border); border-radius:999px; overflow:hidden; margin-top:8px'});
    const bar = el('div', {style:`height:100%; width:${pct}%; background:linear-gradient(90deg, var(--accent), var(--accent-2));`});
    prog.appendChild(bar);
    header.appendChild(titleRow);
    header.appendChild(prog);

    const list = el('div', {class:'grid'});

    if(component === 'setup'){
      // multi-select by grouped sections: OS, MS Office, Antivirus
      const groups = ['OS','MS Office','Antivirus'];
      const byGroup = new Map(groups.map(g => [g, []]));
      const sorted = [...meta.options].sort((a,b)=> (a.price||0) - (b.price||0));
      for(const opt of sorted){
        const g = groups.includes(opt.group) ? opt.group : 'OS';
        byGroup.get(g).push(opt);
      }
      for(const g of groups){
        const section = el('div', {class:'section'});
        section.appendChild(el('h3', {}, [g]));
        if(g === 'Antivirus'){
          // Render as table with rows for device counts and columns for durations
          const tbl = el('table', {class:'table'});
          const head = el('thead');
          head.appendChild(el('tr', {}, [
            el('th', {}, ['Devices']),
            el('th', {}, ['3 Months']),
            el('th', {}, ['6 Months']),
            el('th', {}, ['1 Year']),
            el('th', {}, ['2 Years']),
            el('th', {}, ['3 Years'])
          ]));
          tbl.appendChild(head);
          const durations = ['3m','6m','1y','2y','3y'];
          const body = el('tbody');
          for(const devices of [1,2,3]){
            const tr = el('tr');
            tr.appendChild(el('td', {}, [`${devices} Device${devices>1?'s':''}`]));
            for(const d of durations){
              const opt = byGroup.get(g).find(o=>o.device===devices && o.duration===d);
              const active = opt ? build.setup.includes(opt.id) : false;
              const btn = el('button', {class: active? 'flat':'primary'}, [opt? formatPrice(opt.price): '—']);
              if(opt){
                btn.addEventListener('click', ()=>{
                  const isActive = (build.setup||[]).includes(opt.id);
                  if(isActive){
                    build.setup = (build.setup||[]).filter(id => id !== opt.id);
                  } else {
                    build.setup = (build.setup||[]).filter(id => {
                      const o = Catalog.setup.options.find(x=>x.id===id);
                      return o && o.group !== 'Antivirus';
                    });
                    build.setup.push(opt.id);
                  }
                  saveState();
                  renderSelect('setup');
                });
              } else {
                btn.setAttribute('disabled','');
              }
              const td = el('td'); td.appendChild(btn); tr.appendChild(td);
            }
            body.appendChild(tr);
          }
          tbl.appendChild(body);
          section.appendChild(tbl);
        } else {
          const grid = el('div', {class:'grid'});
          for(const opt of byGroup.get(g)){
            const active = build.setup.includes(opt.id);
            const card = el('div', {class:'card'});
            card.appendChild(el('div', {class:'row'}, [
              el('h3', {}, [opt.name]),
              el('span', {class:'badge'}, [formatPrice(opt.price)])
            ]));
            const btn = el('button', {class: active? 'flat' : 'primary'} , [active? 'Selected' : 'Select']);
            btn.addEventListener('click', ()=>{
              const groupName = opt.group;
              const isActive = (build.setup||[]).includes(opt.id);
              if(isActive){
                // unselect just this one
                build.setup = (build.setup||[]).filter(id => id !== opt.id);
              } else {
                // replace any from same group, then select this one
                build.setup = (build.setup||[]).filter(id => {
                  const o = Catalog.setup.options.find(x=>x.id===id);
                  return o && o.group !== groupName;
                });
                build.setup.push(opt.id);
              }
              saveState();
              renderSelect('setup');
            });
            card.appendChild(btn);
            grid.appendChild(card);
          }
          section.appendChild(grid);
        }
        appEl.appendChild(section);
      }
    } else {
      // Special rendering for merged storage (two sections SSD/HDD)
      if(component === 'storage'){
        const groups = ['SSD','HDD'];
        const byGroup = new Map(groups.map(g => [g, []]));
        const sorted = [...meta.options].sort((a,b)=> (a.price||0) - (b.price||0));
        for(const opt of sorted){ byGroup.get(opt.group).push(opt); }
        for(const g of groups){
          const section = el('div', {class:'section'});
          section.appendChild(el('h3', {}, [g]));
          const grid2 = el('div', {class:'grid'});
          for(const opt of byGroup.get(g)){
            const keySel = g.toLowerCase();
            const selected = (build.storage && build.storage[keySel]) === opt.id;
            const card = el('div', {class:'card'});
            card.appendChild(el('div', {class:'row'}, [
              el('h3', {}, [opt.name || opt.id]),
              el('span', {class:'badge'}, [formatPrice(opt.price)])
            ]));
            const kv = el('div', {class:'kv'});
            for(const [k,v] of Object.entries(opt)){
              if(['id','name','price'].includes(k)) continue;
              kv.appendChild(el('div', {class:'k'}, [k]));
              kv.appendChild(el('div', {class:'v'}, [String(v)]));
            }
            card.appendChild(kv);
            const btn = el('button', {class: selected? 'flat':'primary'}, [selected? 'Selected':'Choose']);
            btn.addEventListener('click', ()=>{
              build.storage = build.storage || { ssd:null, hdd:null };
              build.storage[keySel] = opt.id;
              saveState();
              // do not auto-advance to allow choosing both SSD and HDD; provide Next in header
              renderSelect('storage');
            });
            card.appendChild(btn);
            grid2.appendChild(card);
          }
          section.appendChild(grid2);
          appEl.appendChild(section);
        }
        // Append header and early return
        appEl.insertBefore(header, appEl.firstChild);
        const actions = el('div', {class:'row', style:'margin-top:10px'});
        actions.appendChild(el('button', {class:'ghost', onClick: ()=> history.back()}, ['Back']));
        actions.appendChild(el('button', {class:'flat', onClick: ()=> location.hash = '#/'}, ['Home']));
        actions.appendChild(el('button', {class:'primary', onClick: downloadTxt}, ['Download TXT Bill']));
        actions.appendChild(el('button', {class:'primary', onClick: saveBuildForUser}, ['Save Build']));
        appEl.appendChild(actions);
        updateTotal();
        return;
      }
      const options = [...meta.options].sort((a,b)=> (a.price||0) - (b.price||0));
      for(const opt of options){
        const selected = build[component] === opt.id;
        const card = el('div', {class:'card'});
        card.appendChild(el('div', {class:'row'}, [
          el('h3', {}, [opt.name || opt.id]),
          el('span', {class:'badge'}, [formatPrice(opt.price)])
        ]));
        // extra lines
        const kv = el('div', {class:'kv'});
        for(const [k,v] of Object.entries(opt)){
          if(['id','name','price'].includes(k)) continue;
          kv.appendChild(el('div', {class:'k'}, [k]));
          kv.appendChild(el('div', {class:'v'}, [String(v)]));
        }
        card.appendChild(kv);

        const btn = el('button', {class: selected? 'flat':'primary'}, [selected? 'Selected':'Choose']);
        btn.addEventListener('click', ()=>{
          // toggle: if already selected, unselect, else select
          if(build[component] === opt.id){
            build[component] = null;
          } else {
            build[component] = opt.id;
          }
          saveState();
          // stay on page; Next button controls navigation
          renderSelect(component);
        });
        card.appendChild(btn);
        list.appendChild(card);
      }
      appEl.appendChild(header);
      appEl.appendChild(list);
    }

    const nav = el('div', {class:'row', style:'margin-top:10px'});
    nav.appendChild(el('button', {class:'ghost', onClick: ()=> history.back()}, ['Back']));
    nav.appendChild(el('button', {class:'flat', onClick: ()=> location.hash = '#/'}, ['Home']));
    nav.appendChild(el('button', {class:'primary', onClick: ()=> location.hash = '#/summary'}, ['Go to Summary']));

    if(component !== 'setup'){
      // header and list already appended above; for software, header appended earlier per group
    } else {
      appEl.insertBefore(header, appEl.firstChild);
    }
    appEl.appendChild(nav);
    updateTotal();
  }

  function compatibilityWarnings(b){
    const notes = [];
    // Memory type vs CPU platform assumptions
    const cpu = Catalog.cpu.options.find(o=>o.id===b.cpu);
    const mem = Catalog.memory.options.find(o=>o.id===b.memory);
    const mobo = Catalog.motherboard.options.find(o=>o.id===b.motherboard);
    if(cpu && mem){
      const intelLga1700 = cpu.socket === 'LGA1700'; // can be DDR4 or DDR5, warn softly
      if(cpu.socket === 'AM4' && mem.type === 'DDR5'){
        notes.push({severity:'error', text:'AM4 platform does not support DDR5 RAM. Choose a DDR4 kit.'});
      }
      if(cpu.socket === 'AM5' && mem.type === 'DDR4'){
        notes.push({severity:'error', text:'AM5 platform requires DDR5 RAM. Choose a DDR5 kit.'});
      }
      if(intelLga1700){
        notes.push({severity:'warn', text:'LGA1700 motherboards can be DDR4 or DDR5. Ensure your board matches the RAM type.'});
      }
    }
    // CPU vs Motherboard socket check
    if(cpu && mobo){
      if(cpu.socket && mobo.socket && cpu.socket !== mobo.socket){
        notes.push({
          severity: 'error',
          text: `CPU (${cpu.name}) uses ${cpu.socket} but Motherboard (${mobo.name}) uses ${mobo.socket}. Sockets must match.`
        });
      }
    }
    // PSU watt guidance
    const est = estimatePower(b);
    const psu = Catalog.psu.options.find(o=>o.id===b.psu);
    if(psu){
      if(psu.watt < est){
        notes.push({severity:'error', text:`Selected PSU (${psu.watt}W) is below estimated requirement (~${est}W). Consider higher wattage.`});
      } else if(psu.watt < est + 100){
        notes.push({severity:'warn', text:`PSU headroom may be low. Estimated ~${est}W, PSU ${psu.watt}W.`});
      } else {
        notes.push({severity:'ok', text:`PSU wattage looks sufficient. Estimated ~${est}W.`});
      }
    }
    return notes;
  }

  function renderSummary(){
    appEl.innerHTML = '';

    const header = el('div', {class:'section'}, [
      el('h2', {}, ['Build Summary']),
      el('div', {class:'desc'}, ['Review selections, see compatibility notes, and download your bill.'])
    ]);

    const table = el('table', {class:'table'});
    const thead = el('thead');
    thead.appendChild(el('tr', {}, [
      el('th', {}, ['Component']),
      el('th', {}, ['Selection']),
      el('th', {}, ['Price'])
    ]));
    table.appendChild(thead);

    const tbody = el('tbody');
    for(const key of ComponentOrder){
      const tr = el('tr');
      const label = Catalog[key].title;
      let name = '—'; let price = 0;
      if(key === 'setup'){
        const sw = build.setup || [];
        name = sw.map(id => Catalog.setup.options.find(o=>o.id===id)?.name).filter(Boolean).join(', ') || '—';
        price = sw.reduce((s,id)=>{
          const o = Catalog.setup.options.find(x=>x.id===id); return s + (o?o.price:0);
        }, 0);
      } else if(build[key]){
        const opt = Catalog[key].options.find(o=>o.id===build[key]);
        name = opt?.name || build[key];
        price = opt?.price || 0;
      }
      tr.appendChild(el('td', {}, [label]));
      tr.appendChild(el('td', {}, [name]));
      tr.appendChild(el('td', {}, [formatPrice(price)]));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);

    const tfoot = el('tfoot');
    const trf = el('tr');
    trf.appendChild(el('td', {colspan:'2'}, ['Total']));
    trf.appendChild(el('td', {}, [formatPrice(calcTotal(build))]));
    tfoot.appendChild(trf);
    table.appendChild(tfoot);

    const notes = compatibilityWarnings(build);
    const notesBox = el('div', {class:'section'});
    for(const n of notes){
      const klass = n.severity==='error' ? 'badge warn' : n.severity==='warn' ? 'badge warn' : 'badge ok';
      notesBox.appendChild(el('div', {class:'row'}, [ el('span', {class:klass}, [n.severity.toUpperCase()]), el('span', {}, [n.text]) ]));
    }

    const actions = el('div', {class:'row', style:'margin-top:12px'});
    actions.appendChild(el('button', {class:'ghost', onClick: ()=> location.hash = '#/'}, ['Home']));
    actions.appendChild(el('button', {class:'flat', onClick: downloadTxt}, ['Download TXT Bill']));
    actions.appendChild(el('button', {class:'primary', onClick: saveBuildForUser}, ['Save Build']));

    const shareBtn = el('button', {class:'primary'}, ['Copy Shareable Link']);
    shareBtn.addEventListener('click', ()=>{
      const link = location.origin + location.pathname + '#/share=' + encodeState(build);
      navigator.clipboard?.writeText(link);
      shareBtn.textContent = 'Link Copied!';
      setTimeout(()=> shareBtn.textContent='Copy Shareable Link', 1500);
    });
    actions.appendChild(shareBtn);

    appEl.appendChild(header);
    appEl.appendChild(table);
    appEl.appendChild(notesBox);
    appEl.appendChild(actions);
    updateTotal();
  }

  function downloadTxt(){
    const blob = new Blob([buildSummaryText()], {type:'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'pc_build_summary.txt'; a.click();
    URL.revokeObjectURL(url);
  }

  function buildSummaryText(){
    const lines = [];
    lines.push('Build Your Own PC - Bill');
    lines.push('================================');
    for(const key of ComponentOrder){
      const title = Catalog[key].title;
      if(key === 'setup'){
        const sw = build.setup || [];
        if(sw.length===0){ lines.push(`${title}: (none)`); continue; }
        for(const id of sw){
          const o = Catalog.setup.options.find(x=>x.id===id);
          if(o) lines.push(`${title}: ${o.name} - ${formatPrice(o.price)}`);
        }
      } else {
        const id = build[key];
        if(!id){ lines.push(`${title}: (none)`); continue; }
        const o = Catalog[key].options.find(x=>x.id===id);
        if(o) lines.push(`${title}: ${o.name} - ${formatPrice(o.price)}`);
      }
    }
    lines.push('--------------------------------');
    lines.push(`Total: ${formatPrice(calcTotal(build))}`);
    return lines.join('\n');
  }

  async function saveBuildForUser(){
    const u = currentUser();
    if(!u){ alert('Login required to save your build'); return; }
    console.log('Saving build for user:', u.uid);
    console.log('Build data:', build);
    const result = await saveBuildToFirestore(u.uid, JSON.parse(JSON.stringify(build)));
    console.log('Save result:', result);
    if(result.success){
      alert('Build saved to your profile');
    } else {
      alert('Failed to save build: ' + result.error);
    }
  }

  async function renderMyBuilds(){
    const u = currentUser();
    if(!u){ alert('Please login to view your builds'); return; }
    appEl.innerHTML = '';
    const header = el('div', {class:'section'}, [ el('h2', {}, ['My Saved Builds']) ]);
    appEl.appendChild(header);
    
    const result = await getBuildsFromFirestore(u.uid);
    if(!result.success){
      appEl.appendChild(el('div', {class:'desc'}, ['Error loading builds: ' + result.error]));
      return;
    }
    
    const builds = result.builds;
    if(builds.length === 0){ 
      appEl.appendChild(el('div', {class:'desc'}, ['No builds saved yet.'])); 
    }
    
    const list = el('div', {class:'section'});
    for(const it of builds){
      const row = el('div', {class:'card'});
      row.appendChild(el('div', {class:'row'}, [
        el('div', {}, [new Date(it.createdAt).toLocaleString()]),
        el('span', {class:'badge'}, [formatPrice(it.total)])
      ]));
      const actions = el('div', {class:'row', style:'gap:8px; justify-content:flex-end; margin-top:6px'});
      const loadBtn = el('button', {class:'ghost'}, ['Load Build']);
      loadBtn.addEventListener('click', ()=>{
        build = it.build;
        saveState();
        location.hash = '#/summary';
      });
      const delBtn = el('button', {class:'flat'}, ['Delete']);
      delBtn.addEventListener('click', async ()=>{
        const deleteResult = await deleteBuildFromFirestore(it.id);
        if(deleteResult.success){
          renderMyBuilds();
        } else {
          alert('Failed to delete build: ' + deleteResult.error);
        }
      });
      actions.appendChild(loadBtn);
      actions.appendChild(delBtn);
      row.appendChild(actions);
      list.appendChild(row);
    }
    appEl.appendChild(list);
    const nav = el('div', {class:'row', style:'margin-top:10px'});
    const backBtn = el('button', {class:'ghost', type:'button'}, ['Back']);
    backBtn.addEventListener('click', (e)=>{
      e.preventDefault();
      e.stopPropagation();
      location.hash = '#/'
      renderHome();
    });
    nav.appendChild(backBtn);
    appEl.appendChild(nav);
  }

  // ---- Admin Portal ----
  function renderAdmin(){
    const u = currentUser();
    console.log('Render admin called, user:', u);
    
    if(!u || u.email !== 'mondayproject30@gmail.com'){
      appEl.innerHTML = '';
      const header = el('div', {class:'section'}, [
        el('h2', {}, ['Access Denied']),
        el('div', {class:'desc'}, ['Admin access required']),
        el('div', {class:'desc', style:'color:var(--warn)'}, [`Current user: ${u?.email || 'Not logged in'}`])
      ]);
      appEl.appendChild(header);
      const backBtn = el('button', {class:'ghost', onClick: ()=> location.hash = '#/'}, ['Back to Home']);
      appEl.appendChild(backBtn);
      return;
    }

    appEl.innerHTML = '';
    const header = el('div', {class:'section'}, [
      el('h2', {}, ['Admin Portal']),
      el('div', {class:'desc'}, ['Manage PC components']),
      el('div', {class:'desc', style:'color:var(--ok)'}, [`Logged in as: ${u.email}`])
    ]);
    appEl.appendChild(header);

    const container = el('div', {class:'admin-container'});
    
    // Left sidebar - component list
    const sidebar = el('div', {class:'admin-sidebar'});
    sidebar.appendChild(el('h3', {}, ['Components']));
    
    const componentList = el('div', {class:'component-list'});
    const adminComponents = ['cpu', 'motherboard', 'gpu', 'memory', 'ssd', 'hdd', 'psu', 'cooler', 'case', 'setup'];
    
    adminComponents.forEach(comp => {
      const btn = el('button', {class:'admin-comp-btn', onClick: ()=> renderComponentEditor(comp)}, [
        el('span', {class:'comp-name'}, [Catalog[comp].title])
      ]);
      componentList.appendChild(btn);
    });
    
    sidebar.appendChild(componentList);
    container.appendChild(sidebar);
    
    // Main content area
    const mainContent = el('div', {class:'admin-main', id:'adminMain'});
    mainContent.appendChild(el('div', {class:'admin-welcome'}, [
      el('h3', {}, ['Welcome to Admin Portal']),
      el('p', {}, ['Select a component from the left to edit'])
    ]));
    container.appendChild(mainContent);
    
    appEl.appendChild(container);
    
    const backBtn = el('button', {class:'ghost', onClick: ()=> location.hash = '#/'}, ['Back to Home']);
    appEl.appendChild(backBtn);
  }

  function renderComponentEditor(componentType){
    const mainContent = document.getElementById('adminMain');
    if(!mainContent) return;
    
    const meta = Catalog[componentType];
    mainContent.innerHTML = '';
    
    const header = el('div', {class:'section'}, [
      el('h3', {}, [`Edit ${meta.title}`]),
      el('div', {class:'desc'}, ['Update component details and pricing'])
    ]);
    mainContent.appendChild(header);
    
    // Top right buttons
    const topActions = el('div', {class:'row', style:'justify-content:flex-end; gap:8px; margin-bottom:16px'});
    const backBtn = el('button', {class:'ghost'}, ['Back to Home']);
    backBtn.addEventListener('click', ()=> location.hash = '#/');
    topActions.appendChild(backBtn);
    
    const refreshBtn = el('button', {class:'ghost', style:'background:var(--warn); color:white; border-color:var(--warn)'}, ['Refresh Auth']);
    refreshBtn.addEventListener('click', async ()=>{
      await waitForFirebase();
      const auth = window.firebaseAuth;
      const user = auth.currentUser;
      if(user){
        currentUserData = {
          uid: user.uid,
          email: user.email,
          username: user.displayName || user.email.split('@')[0]
        };
        alert('Authentication refreshed! User: ' + user.email);
        renderComponentEditor(componentType);
      } else {
        alert('No authenticated user found. Please login again.');
      }
    });
    topActions.appendChild(refreshBtn);
    
    const addBtn = el('button', {class:'primary'}, ['Add New']);
    addBtn.addEventListener('click', ()=> addNewComponent(componentType));
    topActions.appendChild(addBtn);
    mainContent.appendChild(topActions);
    
    const optionsContainer = el('div', {class:'admin-options'});
    
    meta.options.forEach((option, index) => {
      const card = el('div', {class:'admin-card'});
      
      // Component ID (non-editable)
      const idRow = el('div', {class:'form-row'});
      idRow.appendChild(el('label', {}, ['ID:']));
      idRow.appendChild(el('input', {type: 'text', value: option.id, readonly: true, class: 'readonly'}));
      card.appendChild(idRow);
      
      // Name (editable)
      const nameRow = el('div', {class:'form-row'});
      nameRow.appendChild(el('label', {}, ['Name:']));
      const nameInput = el('input', {type: 'text', value: option.name || option.id, class: 'component-name'});
      nameRow.appendChild(nameInput);
      card.appendChild(nameRow);
      
      // Price (editable)
      const priceRow = el('div', {class:'form-row'});
      priceRow.appendChild(el('label', {}, ['Price:']));
      const priceInput = el('input', {type: 'number', value: option.price, class: 'component-price'});
      priceRow.appendChild(priceInput);
      card.appendChild(priceRow);
      
      // Other properties (editable)
      const otherProps = {...option};
      delete otherProps.id;
      delete otherProps.name;
      delete otherProps.price;
      
      Object.keys(otherProps).forEach(key => {
        const propRow = el('div', {class:'form-row'});
        propRow.appendChild(el('label', {}, [`${key}:`]));
        const propInput = el('input', {type: 'text', value: otherProps[key], class: 'component-prop', 'data-prop': key});
        propRow.appendChild(propInput);
        card.appendChild(propRow);
      });
      
      // Save and Delete buttons
      const actionRow = el('div', {class:'form-row'});
      const saveBtn = el('button', {class:'primary', onClick: ()=> saveComponent(componentType, index, card)}, ['Save']);
      actionRow.appendChild(saveBtn);
      
      const deleteBtn = el('button', {class:'flat', style:'background:var(--err); color:white; border-color:var(--err)', onClick: ()=> deleteComponent(componentType, index, card)}, ['Delete']);
      actionRow.appendChild(deleteBtn);
      card.appendChild(actionRow);
      
      optionsContainer.appendChild(card);
    });
    
    mainContent.appendChild(optionsContainer);
  }

  function addNewComponent(componentType){
    const meta = Catalog[componentType];
    const mainContent = document.getElementById('adminMain');
    if(!mainContent) return;
    
    // Create form for new component
    const formContainer = el('div', {class:'admin-card new-component-form'});
    
    const header = el('h4', {}, ['Add New ' + meta.title]);
    formContainer.appendChild(header);
    
    // ID field
    const idRow = el('div', {class:'form-row'});
    idRow.appendChild(el('label', {}, ['ID:']));
    const idInput = el('input', {type: 'text', placeholder: 'unique-id', class: 'new-component-id'});
    idRow.appendChild(idInput);
    formContainer.appendChild(idRow);
    
    // Name field
    const nameRow = el('div', {class:'form-row'});
    nameRow.appendChild(el('label', {}, ['Name:']));
    const nameInput = el('input', {type: 'text', placeholder: 'Component Name', class: 'new-component-name'});
    nameRow.appendChild(nameInput);
    formContainer.appendChild(nameRow);
    
    // Price field
    const priceRow = el('div', {class:'form-row'});
    priceRow.appendChild(el('label', {}, ['Price:']));
    const priceInput = el('input', {type: 'number', placeholder: '0', class: 'new-component-price'});
    priceRow.appendChild(priceInput);
    formContainer.appendChild(priceRow);
    
    // Dynamic fields based on component type
    const dynamicFields = getComponentFields(componentType);
    dynamicFields.forEach(field => {
      const fieldRow = el('div', {class:'form-row'});
      fieldRow.appendChild(el('label', {}, [field.label + ':']));
      const fieldInput = el('input', {type: 'text', placeholder: field.placeholder, class: 'new-component-prop', 'data-prop': field.key});
      fieldRow.appendChild(fieldInput);
      formContainer.appendChild(fieldRow);
    });
    
    // Action buttons
    const actionRow = el('div', {class:'form-row'});
    const createBtn = el('button', {class:'primary', onClick: ()=> createNewComponent(componentType, formContainer)}, ['Create']);
    actionRow.appendChild(createBtn);
    
    const cancelBtn = el('button', {class:'ghost', onClick: ()=> renderComponentEditor(componentType)}, ['Cancel']);
    actionRow.appendChild(cancelBtn);
    formContainer.appendChild(actionRow);
    
    // Insert at the top of options container
    const optionsContainer = mainContent.querySelector('.admin-options');
    if(optionsContainer){
      optionsContainer.insertBefore(formContainer, optionsContainer.firstChild);
    }
  }

  function getComponentFields(componentType){
    const fields = {
      cpu: [
        {key: 'brand', label: 'Brand', placeholder: 'Intel/AMD'},
        {key: 'socket', label: 'Socket', placeholder: 'LGA1700/AM5'},
        {key: 'tdp', label: 'TDP', placeholder: '65'}
      ],
      gpu: [
        {key: 'brand', label: 'Brand', placeholder: 'NVIDIA/AMD'},
        {key: 'vram', label: 'VRAM', placeholder: '8GB'},
        {key: 'tdp', label: 'TDP', placeholder: '200'}
      ],
      memory: [
        {key: 'type', label: 'Type', placeholder: 'DDR4/DDR5'},
        {key: 'size', label: 'Size', placeholder: '16'}
      ],
      ssd: [
        {key: 'type', label: 'Type', placeholder: 'SSD/NVMe'}
      ],
      hdd: [
        {key: 'type', label: 'Type', placeholder: 'HDD'}
      ],
      psu: [
        {key: 'watt', label: 'Wattage', placeholder: '650'},
        {key: 'efficiency', label: 'Efficiency', placeholder: '80+ Gold'}
      ],
      case: [
        {key: 'form', label: 'Form Factor', placeholder: 'ATX'}
      ],
      cooler: [
        {key: 'type', label: 'Type', placeholder: 'Air/Liquid'}
      ],
      motherboard: [
        {key: 'socket', label: 'Socket', placeholder: 'LGA1700/AM5'},
        {key: 'form', label: 'Form', placeholder: 'ATX'},
        {key: 'mem', label: 'Memory', placeholder: 'DDR4/DDR5'}
      ],
      setup: [
        {key: 'group', label: 'Group', placeholder: 'OS/MS Office/Antivirus'}
      ]
    };
    
    return fields[componentType] || [];
  }

  async function createNewComponent(componentType, formContainer){
    // Force refresh authentication state
    await waitForFirebase();
    const auth = window.firebaseAuth;
    const currentUser = auth.currentUser;
    
    console.log('Auth currentUser:', currentUser);
    console.log('App currentUser():', currentUser());
    
    // Update our local user state if needed
    if(currentUser && !currentUser()){
      currentUserData = {
        uid: currentUser.uid,
        email: currentUser.email,
        username: currentUser.displayName || currentUser.email.split('@')[0]
      };
      console.log('Updated currentUserData:', currentUserData);
    }
    
    // Debug: Check current user state
    const user = currentUser();
    console.log('Current user in createNewComponent:', user);
    console.log('User email:', user?.email);
    
    // Check authentication first
    if(!user){
      console.error('No user found - showing login required');
      alert('Please login first to add components');
      return;
    }
    
    if(user.email !== 'mondayproject30@gmail.com'){
      console.error('Wrong email - current:', user.email, 'expected: mondayproject30@gmail.com');
      alert('Access denied. Only mondayproject30@gmail.com can add components. Current account: ' + user.email);
      return;
    }
    
    const idInput = formContainer.querySelector('.new-component-id');
    const nameInput = formContainer.querySelector('.new-component-name');
    const priceInput = formContainer.querySelector('.new-component-price');
    const propInputs = formContainer.querySelectorAll('.new-component-prop');
    
    const newOption = {
      id: idInput.value.trim(),
      name: nameInput.value.trim(),
      price: parseInt(priceInput.value) || 0
    };
    
    // Add dynamic properties
    propInputs.forEach(input => {
      const prop = input.getAttribute('data-prop');
      newOption[prop] = input.value.trim();
    });
    
    // Validate
    if(!newOption.id || !newOption.name){
      alert('ID and Name are required');
      return;
    }
    
    // Check for duplicate ID
    const existing = Catalog[componentType].options.find(o => o.id === newOption.id);
    if(existing){
      alert('Component with this ID already exists');
      return;
    }
    
    console.log('Adding component:', newOption);
    
    // Add to catalog
    Catalog[componentType].options.push(newOption);
    
    // Save to Firestore with better error handling
    const result = await saveComponentsToFirestore();
    if(result.success){
      if(result.fallback){
        // Show success message with fallback notice
        const successMsg = el('div', {class:'admin-success'}, [
          'Component added successfully! (Saved to personal storage due to permissions)'
        ]);
        cardElement.appendChild(successMsg);
        
        setTimeout(() => {
          if(successMsg.parentNode) {
            successMsg.parentNode.removeChild(successMsg);
          }
        }, 4000);
      } else {
        // Show normal success message
        const successMsg = el('div', {class:'admin-success'}, ['Component updated successfully! Changes are now live.']);
        cardElement.appendChild(successMsg);
        
        setTimeout(() => {
          if(successMsg.parentNode) {
            successMsg.parentNode.removeChild(successMsg);
          }
        }, 3000);
      }
      
      renderComponentEditor(componentType);
    } else {
      // Revert the change if save failed
      Catalog[componentType].options.pop();
      
      if(result.error.includes('Permission denied')){
        alert('Permission denied. Only admin users can add components. Please sign out and sign in again with the admin account.');
      } else {
        alert('Failed to save: ' + result.error);
      }
    }
  }

  async function deleteComponent(componentType, index, cardElement){
    // Check authentication first
    const user = currentUser();
    if(!user || user.email !== 'mondayproject30@gmail.com'){
      alert('Admin authentication required for deleting components');
      return;
    }
    
    if(!confirm('Are you sure you want to delete this component?')){
      return;
    }
    
    // Store the component for potential rollback
    const deletedComponent = Catalog[componentType].options[index];
    
    // Remove from catalog
    Catalog[componentType].options.splice(index, 1);
    
    // Save to Firestore with better error handling
    const result = await saveComponentsToFirestore();
    if(result.success){
      renderComponentEditor(componentType);
    } else {
      // Revert the change if save failed
      Catalog[componentType].options.splice(index, 0, deletedComponent);
      
      if(result.error.includes('Permission denied')){
        alert('Permission denied. Only admin users can delete components. Please sign out and sign in again with the admin account.');
      } else {
        alert('Failed to delete: ' + result.error);
      }
    }
  }

  function saveComponent(componentType, index, cardElement){
    const meta = Catalog[componentType];
    const option = meta.options[index];
    
    // Get updated values from the card
    const nameInput = cardElement.querySelector('.component-name');
    const priceInput = cardElement.querySelector('.component-price');
    const propInputs = cardElement.querySelectorAll('.component-prop');
    
    // Create updated option object
    const updatedOption = {...option};
    updatedOption.name = nameInput.value;
    updatedOption.price = parseInt(priceInput.value) || 0;
    
    propInputs.forEach(input => {
      const prop = input.getAttribute('data-prop');
      updatedOption[prop] = input.value;
    });
    
    // Save to Firestore
    updateComponentInFirestore(componentType, index, updatedOption).then(result => {
      if(result.success){
        // Show success message
        const successMsg = el('div', {class:'admin-success'}, ['Component updated successfully! Changes are now live.']);
        cardElement.appendChild(successMsg);
        
        setTimeout(() => {
          if(successMsg.parentNode) {
            successMsg.parentNode.removeChild(successMsg);
          }
        }, 3000);
        
        // Refresh the current view to show updated prices
        updateTotal();
        if(location.hash.includes('/select/')){
          const currentComp = location.hash.split('/select/')[1];
          if(currentComp === componentType){
            renderSelect(componentType);
          }
        }
      } else {
        // Show error message
        const errorMsg = el('div', {class:'admin-error'}, ['Failed to save: ' + result.error]);
        cardElement.appendChild(errorMsg);
        
        setTimeout(() => {
          if(errorMsg.parentNode) {
            errorMsg.parentNode.removeChild(errorMsg);
          }
        }, 3000);
      }
    });
  }

  // ---- Shareable link helpers ----
  function encodeState(s){
    try{ return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); }catch{ return ''; }
  }
  function decodeState(str){
    try{ return JSON.parse(decodeURIComponent(escape(atob(str)))); }catch{ return null; }
  }
  function parseSharedFromHash(){
    const h = location.hash;
    if(h.startsWith('#/share=')){
      const encoded = h.split('=#/share=').pop(); // fallback
      const enc = h.replace('#/share=','');
      return decodeState(enc || encoded);
    }
    return null;
  }

  // ---- Particles background with gyro/mouse ----
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W=0,H=0; let particles=[]; let tiltX=0, tiltY=0; let mouseX=0, mouseY=0;

  function resize(){
    const dpr = Math.min(window.devicePixelRatio||1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W*dpr; canvas.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    spawnParticles();
  }
  window.addEventListener('resize', resize);
  resize();

  function spawnParticles(){
    const count = Math.round(Math.sqrt(W*H)/3);
    particles = new Array(count).fill(0).map(()=>({
      x: Math.random()*W,
      y: Math.random()*H,
      r: Math.random()*2 + 0.5,
      vx: (Math.random()-0.5)*0.2,
      vy: (Math.random()-0.5)*0.2,
      hue: Math.random()<0.5? 190 : 265,
    }));
  }

  function anim(){
    requestAnimationFrame(anim);
    ctx.clearRect(0,0,W,H);
    const gx = tiltX*0.4 + (mouseX/W - 0.5)*0.6;
    const gy = tiltY*0.4 + (mouseY/H - 0.5)*0.6;
    for(const p of particles){
      p.vx += gx*0.002; p.vy += gy*0.002;
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>W) p.vx*=-1;
      if(p.y<0||p.y>H) p.vy*=-1;
      ctx.beginPath();
      ctx.fillStyle = `hsla(${p.hue}, 90%, 70%, 0.5)`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
    }
  }
  anim();

  if(window.DeviceOrientationEvent){
    window.addEventListener('deviceorientation', (e)=>{
      const maxTilt = 30;
      const x = Math.max(-maxTilt, Math.min(maxTilt, e.beta||0));
      const y = Math.max(-maxTilt, Math.min(maxTilt, e.gamma||0));
      tiltX = y/maxTilt; tiltY = x/maxTilt;
    }, true);
  }
  window.addEventListener('mousemove', (e)=>{ mouseX = e.clientX; mouseY = e.clientY; });

  // ---- Init ----
  function init(){
    updateTotal();
    router();
  }
  init();
})();
