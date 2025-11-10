import { auth, firestore } from '../config/firebaseClient';

class UserService {
  static async registerUser(email, password, username) {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      await firestore().collection('usuarios').doc(user.uid).set({
        username,
        email,
        juegosFavoritos: [],
        comunidades: [],
        createdAt: firestore.FieldValue.serverTimestamp ? firestore.FieldValue.serverTimestamp() : new Date().toISOString()
      });

      return user;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  }

  static async loginUser(email, password) {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  }

  static async getUserProfile(userId) {
    try {
      const userDoc = await firestore().collection('usuarios').doc(userId).get();
      return userDoc.exists ? userDoc.data() : null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  static async actualizarPerfil(userId, cambios = {}) {
    try {
      cambios.updatedAt = firestore.FieldValue && firestore.FieldValue.serverTimestamp ? firestore.FieldValue.serverTimestamp() : new Date().toISOString();
      await firestore().collection('usuarios').doc(userId).set(cambios, { merge: true });
      const snap = await firestore().collection('usuarios').doc(userId).get();
      return snap.exists ? snap.data() : null;
    } catch (e) {
      console.error('Error updating profile', e);
      throw e;
    }
  }

  static async subirAvatar(userId, imagen) {
    // imagen: { uri, name? }
    // use dynamic storage accessor to upload and update avatar url
    try {
      const client = require('../config/firebaseClient');
      if (!client.storage) throw new Error('Storage no configurado');
      const st = client.storage();
      const path = `usuarios/${userId}/avatar_${Date.now()}_${(imagen.name || 'avatar')}`;
      if (st.ref) {
        const response = await fetch(imagen.uri);
        const blob = await response.blob();
        const ref = st.ref().child(path);
        await ref.put(blob);
        const url = await ref.getDownloadURL();
        await firestore().collection('usuarios').doc(userId).update({ avatar: url });
        return url;
      }
      // native storage
      const nativeRef = st().ref(path);
      if (typeof nativeRef.putFile === 'function') {
        await nativeRef.putFile(imagen.uri);
        const url = await nativeRef.getDownloadURL();
        await firestore().collection('usuarios').doc(userId).update({ avatar: url });
        return url;
      }
      throw new Error('API de storage no soportada');
    } catch (e) {
      console.error('Error uploading avatar', e);
      throw e;
    }
  }

  static async addFavoriteGame(userId, gameId) {
    try {
      await firestore().collection('usuarios').doc(userId).update({
        juegosFavoritos: firestore.FieldValue ? firestore.FieldValue.arrayUnion(gameId) : firestore.FieldValue
      });
    } catch (error) {
      console.error('Error adding favorite game:', error);
      throw error;
    }
  }

  static async removeFavoriteGame(userId, gameId) {
    try {
      await firestore().collection('usuarios').doc(userId).update({
        juegosFavoritos: firestore.FieldValue ? firestore.FieldValue.arrayRemove(gameId) : firestore.FieldValue
      });
    } catch (error) {
      console.error('Error removing favorite game:', error);
      throw error;
    }
  }
}

export default UserService;