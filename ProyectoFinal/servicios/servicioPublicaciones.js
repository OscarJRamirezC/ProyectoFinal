import { database, auth, storage } from '../config/firebaseClient';

class PublicacionesService {
  static async crearPublicacion(datos = {}) {
    const usuario = auth().currentUser;
    if (!usuario) throw new Error('Usuario no autenticado');

    try {
      const nuevaPublicacionRef = database().ref('publicaciones').push();

      const timestamp = (database().ServerValue && database().ServerValue.TIMESTAMP)
        ? database().ServerValue.TIMESTAMP
        : Date.now();

      // support media: datos.media can be an array of { uri, type } (local) or remote URLs
      const mediaUrls = [];
      if (datos.media && Array.isArray(datos.media) && storage) {
        for (const item of datos.media) {
          try {
            const uploaded = await PublicacionesService.subirMedia(item, `publicaciones/${nuevaPublicacionRef.key}`);
            if (uploaded) mediaUrls.push(uploaded);
          } catch (e) {
            console.warn('Error subiendo media, continuando sin ella:', e);
          }
        }
      } else if (datos.media && Array.isArray(datos.media)) {
        // if storage not available, accept remote URLs passed in datos.media
        for (const item of datos.media) {
          if (typeof item === 'string') mediaUrls.push(item);
        }
      }

      const payload = {
        id: nuevaPublicacionRef.key,
        usuarioId: usuario.uid,
        nombreUsuario: datos.nombreUsuario || usuario.displayName || 'Anónimo',
        titulo: datos.titulo || '',
        contenido: datos.contenido || '',
        media: mediaUrls, // array of urls
        juego: datos.juego || null,
        likes: 0,
        comentarios: [],
        fechaCreacion: timestamp
      };

      await nuevaPublicacionRef.set(payload);
      return nuevaPublicacionRef.key;
    } catch (error) {
      const code = (error && (error.code || error.message) || '').toString().toLowerCase();
      if (code.includes('permission') || code.includes('permission-denied') || code.includes('permiss')) {
        const e = new Error('Permiso denegado: revisa las reglas de Realtime Database en Firebase Console');
        e.code = 'PERMISSION_DENIED';
        throw e;
      }
      console.error('Error creando publicación:', error);
      throw error;
    }
  }

  static async obtenerPublicaciones(limit = 50) {
    try {
      const snapshot = await database()
        .ref('publicaciones')
        .orderByChild('fechaCreacion')
        .limitToLast(limit)
        .once('value');

      const publicaciones = [];
      snapshot.forEach((child) => publicaciones.unshift(child.val()));
      return publicaciones;
    } catch (error) {
      console.error('Error al obtener publicaciones:', error);
      return [];
    }
  }

  static async darLike(publicacionId) {
    const usuario = auth().currentUser;
    if (!usuario) throw new Error('Usuario no autenticado');

    const likesRef = database().ref(`publicaciones/${publicacionId}/likes`);
    const userLikeRef = database().ref(`likes/${publicacionId}/${usuario.uid}`);

    const hasLiked = (await userLikeRef.once('value')).val();
    if (hasLiked) {
      await likesRef.transaction((likes) => (likes || 0) - 1);
      await userLikeRef.remove();
      return false;
    } else {
      await likesRef.transaction((likes) => (likes || 0) + 1);
      await userLikeRef.set(true);
      return true;
    }
  }

  static async subirMedia(item, basePath) {
    // item: { uri, name?, type? } or remote URL string
    if (!storage) throw new Error('Storage no está configurado en este entorno');

    if (typeof item === 'string' && item.startsWith('http')) return item;

    // On web, storage() returns firebase.storage() which accepts fetchable Blobs via fetch then put
    const path = `${basePath}/${Date.now()}_${(item.name || 'media')}`;

    // Native RN Firebase storage module expects a reference putFile with a local path
    try {
      const st = storage();
      if (st.ref) {
        // firebase/compat storage (web)
        const response = await fetch(item.uri);
        const blob = await response.blob();
        const ref = st.ref().child(path);
        await ref.put(blob);
        const url = await ref.getDownloadURL();
        return url;
      }
      // native: rn storage (has ref and putFile under different API)
      if (st().ref) {
        // try native API
        const nativeRef = st().ref(path);
        // rn-storage uses putFile on the ref
        if (typeof nativeRef.putFile === 'function') {
          await nativeRef.putFile(item.uri);
          const url = await nativeRef.getDownloadURL();
          return url;
        }
      }
    } catch (e) {
      console.error('Error uploading media:', e);
      throw e;
    }
    throw new Error('No se pudo subir media: API de storage no reconocida');
  }

  static async agregarComentario(publicacionId, comentario = {}) {
    const usuario = auth().currentUser;
    if (!usuario) throw new Error('Usuario no autenticado');

    const comentarioRef = database().ref(`publicaciones/${publicacionId}/comentarios`).push();
    const timestamp = (database().ServerValue && database().ServerValue.TIMESTAMP)
      ? database().ServerValue.TIMESTAMP
      : Date.now();

    const payload = {
      id: comentarioRef.key,
      usuarioId: usuario.uid,
      nombreUsuario: comentario.nombreUsuario || usuario.displayName || 'Anónimo',
      contenido: comentario.contenido || '',
      fechaCreacion: timestamp
    };

    await comentarioRef.set(payload);
    return comentarioRef.key;
  }

  static escucharNuevasPublicaciones(callback) {
    return database()
      .ref('publicaciones')
      .orderByChild('fechaCreacion')
      .limitToLast(1)
      .on('child_added', (snapshot) => callback(snapshot.val()));
  }

  static async obtenerPublicacion(publicacionId) {
    try {
      const snap = await database().ref(`publicaciones/${publicacionId}`).once('value');
      return snap.exists() ? snap.val() : null;
    } catch (e) {
      console.error('Error obteniendo publicación:', e);
      return null;
    }
  }

  static async crearPublicacionesIniciales() {
    const publicacionesIniciales = [
      {
        nombreUsuario: 'GameMaster',
        titulo: '¡Bienvenidos a la comunidad!',
        contenido: 'Este es un espacio para compartir nuestras experiencias gaming. ¡Comparte tus mejores momentos!',
        imagen: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f',
        juego: 'Community',
        likes: 5,
        comentarios: []
      },
      {
        nombreUsuario: 'ProGamer123',
        titulo: "Tips para The Legend of Zelda: TOTK",
        contenido: 'Descubrí estos increíbles trucos para principiantes en Tears of the Kingdom...',
        imagen: 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/software/switch/70010000063714/276a412988e07c4d55a2996c6d38abb408b464413b2dfeb44d2aa460b9f622e1',
        juego: "The Legend of Zelda: Tears of the Kingdom",
        likes: 10,
        comentarios: []
      }
    ];

    const publicacionesRef = database().ref('publicaciones');
    const snapshot = await publicacionesRef.once('value');
    if (!snapshot.exists()) {
      for (const pub of publicacionesIniciales) {
        const nuevaPublicacionRef = publicacionesRef.push();
        const ts = (database().ServerValue && database().ServerValue.TIMESTAMP)
          ? database().ServerValue.TIMESTAMP
          : Date.now();
        await nuevaPublicacionRef.set({
          ...pub,
          id: nuevaPublicacionRef.key,
          fechaCreacion: ts
        });
      }
      console.log('Publicaciones iniciales creadas con éxito');
    }
  }
}

export default PublicacionesService;
