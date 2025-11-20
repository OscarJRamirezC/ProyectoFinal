let app = null;
let auth = null;
let database = null;
let firestore = null;
let storage = null;

const isWeb = typeof window !== 'undefined' && typeof document !== 'undefined';

if (!isWeb) {
  try {
    const rnApp = require('@react-native-firebase/app');
    const rnAuth = require('@react-native-firebase/auth');
    const rnDb = require('@react-native-firebase/database');
    const rnFs = require('@react-native-firebase/firestore');
    const rnStorage = require('@react-native-firebase/storage');

    app = rnApp.default || rnApp;
    auth = () => (rnAuth.default || rnAuth)();
    database = () => (rnDb.default || rnDb)();
    firestore = () => (rnFs.default || rnFs)();
    storage = () => (rnStorage.default || rnStorage)();

    console.log('[firebaseClient] Using native react-native-firebase.');
  } catch (err) {
    console.warn('[firebaseClient] Native modules unavailable, falling back to web.');
    app = null;
  }
}
if (!app) {
  let firebase = null;

  try {
    const fb = require('firebase/compat/app');
    require('firebase/compat/auth');
    require('firebase/compat/database');
    require('firebase/compat/firestore');
    require('firebase/compat/storage');

    firebase = fb.default || fb;
  } catch (err) {
    console.error('[firebaseClient] Failed loading firebase/compat:', err);
  }

  const firebaseConfig = {
    apiKey: 'AIzaSyCzqcvHgpXM8jjabf6a3a0ZPyaxZ0A-T3w',
    authDomain: 'pruebaapp-cfb1e.firebaseapp.com',
    projectId: 'pruebaapp-cfb1e',
    storageBucket: 'pruebaapp-cfb1e.appspot.com',
    messagingSenderId: '970572905652',
    appId: '1:970572905652:web:0059bf0704bc17ac102be1',
    measurementId: 'G-MPWJHS3VCP'
  };

  if (firebase) {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    app = firebase;
    auth = () => firebase.auth();
    database = () => firebase.database();
    firestore = () => firebase.firestore();
    storage = () => firebase.storage();

    console.log('[firebaseClient] Using firebase/compat (web).');
  }
}
try {
  if (firestore && typeof firestore === 'function') {
    const fs = firestore();
    if (fs?.constructor?.FieldValue) {
      firestore.FieldValue = fs.constructor.FieldValue;
    } else if (fs?.FieldValue) {
      firestore.FieldValue = fs.FieldValue;
    }
  }
} catch {
}

export { app, auth, database, firestore, storage };
