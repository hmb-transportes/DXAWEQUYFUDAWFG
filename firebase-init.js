// Firebase Web — projeto hmb-transportes
// Carrega Firebase SDK via CDN
const firebaseConfig = {
  apiKey: "AIzaSyAzqE9Iv90gx-kvKK3glblJxIv6yhj6TTc",
  authDomain: "hmb-transportes.firebaseapp.com",
  databaseURL: "https://hmb-transportes-default-rtdb.firebaseio.com",
  projectId: "hmb-transportes",
  storageBucket: "hmb-transportes.firebasestorage.app",
  messagingSenderId: "106783909754",
  appId: "1:106783909754:web:d376ffc861faacc4cb18c3",
  measurementId: "G-89ZFWEDPWY"
};

let firebaseInitTimeout;
let firebaseRetryCount = 0;
const MAX_RETRIES = 2;

async function initFirebase() {
  try {
    if (!firebaseConfig || firebaseConfig.apiKey === 'SUA_API_KEY' || !firebaseConfig.apiKey) {
      throw new Error('Firebase não configurado. Edite firebase-config.js');
    }

    console.log('Inicializando Firebase com projectId:', firebaseConfig.projectId);
    
    // Carrega Firebase SDK dinamicamente
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js");
    const app = initializeApp(firebaseConfig);
    
    const { getAuth } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js");
    const auth = getAuth(app);
    auth.setPersistence('none');
    
    console.log('Inicializando Firestore...');
    const { initializeFirestore, persistentLocalCache } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");
    const db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        cacheSizeBytes: 5242880
      }),
      cacheTimeoutBytes: 10485760
    });
    console.log('Firestore inicializado com sucesso');

    // Carrega funções do Auth
    const {
      createUserWithEmailAndPassword,
      signInWithEmailAndPassword,
      signOut,
      onAuthStateChanged,
      updateProfile,
      sendPasswordResetEmail,
      verifyPasswordResetCode,
      confirmPasswordReset
    } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js");

    // Carrega funções do Firestore
    const {
      doc,
      setDoc,
      getDoc,
      getDocFromCache,
      getDocFromServer,
      collection,
      addDoc,
      onSnapshot,
      updateDoc,
      serverTimestamp,
      query,
      where,
      orderBy,
      limit,
      getDocs
    } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js");

    window.$auth = auth;
    window.$db = db;
    window.$firebase = {
      createUserWithEmailAndPassword,
      signInWithEmailAndPassword,
      signOut,
      onAuthStateChanged,
      updateProfile,
      sendPasswordResetEmail,
      verifyPasswordResetCode,
      confirmPasswordReset,
      doc,
      setDoc,
      getDoc,
      getDocFromCache,
      getDocFromServer,
      collection,
      addDoc,
      onSnapshot,
      updateDoc,
      serverTimestamp,
      query,
      where,
      orderBy,
      limit,
      getDocs
    };
    window.$firebaseReady = true;
    console.log('Firebase inicializado com sucesso');
    document.dispatchEvent(new Event("firebase-ready"));
    
    if (firebaseInitTimeout) {
      clearTimeout(firebaseInitTimeout);
      firebaseInitTimeout = null;
    }
    
  } catch (err) {
    console.error("Firebase init:", err);
    
    if (firebaseRetryCount < MAX_RETRIES && (err.code === 'network-error' || err.code === 'unavailable')) {
      firebaseRetryCount++;
      console.log(`Tentando novamente (${firebaseRetryCount}/${MAX_RETRIES})...`);
      firebaseInitTimeout = setTimeout(initFirebase, 2000);
      return;
    }
    
    const lo = document.getElementById("loading-overlay");
    if (lo) {
      const p = lo.querySelector("p");
      if (p) {
        p.textContent = "Erro: " + (err.message || 'Falha ao conectar Firebase');
        p.style.color = '#ef4444';
      }
      lo.classList.remove("hide");
      lo.style.display = "flex";
      
      const btn = document.createElement('button');
      btn.textContent = 'Tentar novamente';
      btn.style.cssText = 'margin-top:16px;padding:12px 24px;background:#1e40af;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;';
      btn.onclick = () => window.location.reload();
      lo.appendChild(btn);
    }
  }
}

// Timeout de segurança: se Firebase demorar mais de 3 segundos, esconde loading
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
const firebaseTimeout = isMobile ? 8000 : 3000;
firebaseInitTimeout = setTimeout(() => {
  console.warn('Firebase init timeout - continuando sem Firebase');
  window.$firebaseReady = false;
  document.dispatchEvent(new Event("firebase-ready"));

  const lo = document.getElementById("loading-overlay");
  if (lo) {
    lo.classList.add('hide');
    setTimeout(() => { lo.style.display = 'none'; }, 120);
  }
}, firebaseTimeout);

// Timeout extra de segurança - garante que loading seja escondido mesmo se Firebase falhar
setTimeout(() => {
  const lo = document.getElementById("loading-overlay");
  if (lo && lo.style.display !== 'none') {
    console.warn('Forçando hide loading - timeout extra');
    lo.classList.add('hide');
    setTimeout(() => { lo.style.display = 'none'; }, 120);
  }
}, firebaseTimeout + 2000);

// Inicializa Firebase
initFirebase();
