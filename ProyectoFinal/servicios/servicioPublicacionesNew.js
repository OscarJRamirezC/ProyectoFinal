import { database, auth } from '../config/firebaseClient';

class PublicacionesService {
  static async crearPublicacion(datos) {
    try {
      const usuario = auth().currentUser;
      if (!usuario) throw new Error('Usuario no autenticado');

      const nuevaPublicacionRef = database().ref('publicaciones').push();

  const ts = (database().ServerValue && database().ServerValue.TIMESTAMP) ? database().ServerValue.TIMESTAMP : Date.now();

  await nuevaPublicacionRef.set({
        id: nuevaPublicacionRef.key,
        usuarioId: usuario.uid,
        nombreUsuario: datos.nombreUsuario,
        titulo: datos.titulo,
        contenido: datos.contenido,
        imagen: datos.imagen || null,
        juego: datos.juego || null,
        likes: 0,
        comentarios: [],
        fechaCreacion: ts
      });

      return nuevaPublicacionRef.key;
    } catch (error) {
      console.error('Error al crear publicación:', error);
      throw error;
    }
  }

  static async obtenerPublicaciones() {
    try {
      const snapshot = await database()
        .ref('publicaciones')
        .orderByChild('fechaCreacion')
        .limitToLast(20)
        .once('value');

      const publicaciones = [];
      snapshot.forEach((child) => {
        publicaciones.unshift(child.val());
      });

      return publicaciones;
    } catch (error) {
      console.error('Error al obtener publicaciones:', error);
      return [];
    }
  }

  static async darLike(publicacionId) {
    try {
      const usuario = auth().currentUser;
      if (!usuario) throw new Error('Usuario no autenticado');

      const likesRef = database().ref(`publicaciones/${publicacionId}/likes`);
      const userLikeRef = database().ref(`likes/${publicacionId}/${usuario.uid}`);

      const hasLiked = (await userLikeRef.once('value')).val();
      
      if (hasLiked) {
        await likesRef.transaction((likes) => (likes || 0) - 1);
        await userLikeRef.remove();
      } else {
        await likesRef.transaction((likes) => (likes || 0) + 1);
        await userLikeRef.set(true);
      }
    } catch (error) {
      console.error('Error al dar like:', error);
      throw error;
    }
  }

  static async agregarComentario(publicacionId, comentario) {
    try {
      const usuario = auth().currentUser;
      if (!usuario) throw new Error('Usuario no autenticado');

      const comentarioRef = database().ref(`publicaciones/${publicacionId}/comentarios`).push();

  const ts2 = (database().ServerValue && database().ServerValue.TIMESTAMP) ? database().ServerValue.TIMESTAMP : Date.now();

  await comentarioRef.set({
        id: comentarioRef.key,
        usuarioId: usuario.uid,
        nombreUsuario: comentario.nombreUsuario,
        contenido: comentario.contenido,
        fechaCreacion: ts2
      });

      return comentarioRef.key;
    } catch (error) {
      console.error('Error al agregar comentario:', error);
      throw error;
    }
  }

  static escucharNuevasPublicaciones(callback) {
    return database()
      .ref('publicaciones')
      .orderByChild('fechaCreacion')
      .limitToLast(1)
      .on('child_added', (snapshot) => {
        callback(snapshot.val());
      });
  }

  static async crearPublicacionesIniciales() {
    const publicacionesIniciales = [
      {
        nombreUsuario: "GameMaster",
        titulo: "¡Bienvenidos a la comunidad!",
        contenido: "Este es un espacio para compartir nuestras experiencias gaming. ¡Comparte tus mejores momentos!",
        imagen: "https://images.unsplash.com/photo-1550745165-9bc0b252726f",
        juego: "Community",
        likes: 5,
        comentarios: []
      },
      {
        nombreUsuario: "ProGamer123",
        titulo: "Tips para The Legend of Zelda: TOTK",
        contenido: "Descubrí estos increíbles trucos para principiantes en Tears of the Kingdom...",
        imagen: "https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/software/switch/70010000063714/276a412988e07c4d55a2996c6d38abb408b464413b2dfeb44d2aa460b9f622e1",
        juego: "The Legend of Zelda: Tears of the Kingdom",
        likes: 10,
        comentarios: []
      },
      {
        nombreUsuario: "RPGLover",
        titulo: "Mi experiencia con Baldur's Gate 3",
        contenido: "Después de 100 horas de juego, puedo decir que esta obra maestra...",
        imagen: "https://cdn.akamai.steamstatic.com/steam/apps/1086940/header.jpg",
        juego: "Baldur's Gate 3",
        likes: 15,
        comentarios: []
      }
    ];

    try {
      const publicacionesRef = database().ref('publicaciones');
      const snapshot = await publicacionesRef.once('value');
      
      if (!snapshot.exists()) {
        for (const pub of publicacionesIniciales) {
          const nuevaPublicacionRef = publicacionesRef.push();
          const ts3 = (database().ServerValue && database().ServerValue.TIMESTAMP) ? database().ServerValue.TIMESTAMP : Date.now();
          await nuevaPublicacionRef.set({
            ...pub,
            id: nuevaPublicacionRef.key,
            fechaCreacion: ts3
          });
        }
        console.log('Publicaciones iniciales creadas con éxito');
      }
    } catch (error) {
      console.error('Error al crear publicaciones iniciales:', error);
    }
  }
}

export default PublicacionesService;
