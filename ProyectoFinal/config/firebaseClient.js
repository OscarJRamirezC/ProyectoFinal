/* Clean firebase client that works on native (react-native-firebase) and web (firebase/compat) */

let app = null;
let auth = null;
let database = null;
let firestore = null;
let storage = null;

const isWeb = typeof window !== 'undefined' && typeof window.document !== 'undefined';

// Try native react-native-firebase first (for device builds)
if (!isWeb) {
    try {
        const rnApp = require('@react-native-firebase/app');
        const rnAuth = require('@react-native-firebase/auth');
        const rnDatabase = require('@react-native-firebase/database');
        const rnFirestore = require('@react-native-firebase/firestore');

        app = rnApp.default || rnApp;
        auth = rnAuth.default || rnAuth;
        database = rnDatabase.default || rnDatabase;
        firestore = rnFirestore.default || rnFirestore;

        console.debug('[firebaseClient] loaded native react-native-firebase modules');
    } catch (e) {
        // native modules not available in this environment
        app = null;
    }
}

// If native not available, fall back to firebase web compat (for Expo web / dev without native libs)
if (!app) {
    console.debug('[firebaseClient] native modules not available — falling back to firebase/compat (web)');
    let firebase = null;
    try {
        const firebaseModule = require('firebase/compat/app');
        require('firebase/compat/auth');
        require('firebase/compat/database');
        require('firebase/compat/firestore');

        firebase = firebaseModule && firebaseModule.default ? firebaseModule.default : firebaseModule;
    } catch (err) {
        console.error('[firebaseClient] failed to require firebase/compat modules:', err);
        firebase = null;
    }

    // Replace with your project's web config if needed. This file previously contained a config — keep it or move to env.
    const firebaseConfig = {
        apiKey: 'AIzaSyCzqcvHgpXM8jjabf6a3a0ZPyaxZ0A-T3w',
        authDomain: 'pruebaapp-cfb1e.firebaseapp.com',
        projectId: 'pruebaapp-cfb1e',
        storageBucket: 'pruebaapp-cfb1e.firebasestorage.app',
        messagingSenderId: '970572905652',
        appId: '1:970572905652:web:0059bf0704bc17ac102be1',
        measurementId: 'G-MPWJHS3VCP'
    };

    if (firebase) {
        if (!firebase.apps || !firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        app = firebase;
        // expose function accessors so calling code can use auth(), database(), firestore()
        auth = () => firebase.auth();
        database = () => firebase.database();
        firestore = () => firebase.firestore();
                // storage (web)
                try {
                    require('firebase/compat/storage');
                    storage = () => firebase.storage();
                } catch (e) {
                    // storage may not be needed on all platforms
                    storage = null;
                }
    } else {
        // If nothing is available, provide functions that throw descriptive errors when used
        app = null;
        auth = () => {
            throw new Error('Firebase auth is not available in this environment. Install firebase for web or enable native react-native-firebase modules.');
        };
        database = () => {
            throw new Error('Realtime Database is not available in this environment.');
        };
        firestore = () => {
            throw new Error('Firestore is not available in this environment.');
        };
    }
}

// If native modules were used, wrap them into function accessors for consistent usage (auth(), database(), firestore())
if (auth && typeof auth !== 'function') {
    const nativeAuth = auth;
    auth = () => nativeAuth();
}
if (database && typeof database !== 'function') {
    const nativeDb = database;
    database = () => nativeDb();
}
if (firestore && typeof firestore !== 'function') {
    const nativeFs = firestore;
    firestore = () => nativeFs();
}

// Attach FieldValue helpers to the callable `firestore` accessor so existing code
// that references `firestore.FieldValue` keeps working.
try {
    let FieldValue = null;
    // web compat
    if (app && app.firestore && app.firestore.FieldValue) {
        FieldValue = app.firestore.FieldValue;
    }
    // native RN Firebase
    if (!FieldValue) {
        try {
            const rnFirestore = require('@react-native-firebase/firestore');
            FieldValue = rnFirestore.FieldValue || (rnFirestore && rnFirestore.FieldValue);
        } catch (e) {
            // ignore
        }
    }

    if (FieldValue && typeof firestore === 'function') {
        firestore.FieldValue = FieldValue;
    }
} catch (e) {
    // ignore attach errors
}

// If native storage module exists, wrap it into function accessor
try {
    if (!storage) {
        // try native module only when not on web fallback
        // use eval(require) to avoid Metro/Webpack static analysis trying to resolve native-only modules for web builds
        const rnStorage = eval('require')('@react-native-firebase/storage');
        if (rnStorage) {
            storage = () => (rnStorage.default || rnStorage)();
        }
    }
} catch (e) {
    // native storage not available — that's fine, storage stays null or web accessor
}

if (storage && typeof storage !== 'function') {
    const nativeStorage = storage;
    storage = () => nativeStorage();
}

export { app, auth, database, firestore, storage };
