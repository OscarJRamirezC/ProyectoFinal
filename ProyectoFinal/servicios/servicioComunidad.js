import { firestore } from '../config/firebaseClient';

class ComunidadService {
  static async crearComunidad(datos, imagen) {
    try {
      // Crear la comunidad primero
      const comunidadRef = firestore().collection('comunidades').doc();
      
      // If storage is not configured in the project, skip uploading images.
      // To enable uploads, install and configure @react-native-firebase/storage and
      // then import it from the firebase client.
      let urlImagen = null;
      if (imagen) {
        console.warn('Imagen recibida pero Storage no configurado: la imagen no se subirá.');
      }

      await comunidadRef.set({
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        juego: datos.juego,
        creadorId: datos.creadorId,
        imagenBanner: urlImagen,
        reglas: datos.reglas || [],
        fechaCreacion: firestore.FieldValue.serverTimestamp(),
        numeroMiembros: 1,
        moderadores: [datos.creadorId],
        etiquetas: datos.etiquetas || [],
        tipoJuego: datos.tipoJuego,
        plataformas: datos.plataformas || [],
        estado: 'activa'
      });

      // Agregar la comunidad a la lista del creador
      await firestore()
        .collection('usuarios')
        .doc(datos.creadorId)
        .update({
          comunidades: firestore.FieldValue.arrayUnion(comunidadRef.id)
        });

      return comunidadRef.id;
    } catch (error) {
      console.error('Error creando comunidad:', error);
      throw error;
    }
  }

  static async obtenerComunidades(filtros = {}) {
    try {
      let query = firestore().collection('comunidades');

      if (filtros.juego) {
        query = query.where('juego', '==', filtros.juego);
      }
      if (filtros.plataforma) {
        query = query.where('plataformas', 'array-contains', filtros.plataforma);
      }
      if (filtros.tipoJuego) {
        query = query.where('tipoJuego', '==', filtros.tipoJuego);
      }

      const snapshot = await query
        .orderBy('numeroMiembros', 'desc')
        .limit(20)
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo comunidades:', error);
      throw error;
    }
  }

  static async obtenerPublicacionesComunidad(comunidadId, ultimaPublicacion = null) {
    try {
      let query = firestore()
        .collection('publicaciones')
        .where('comunidadId', '==', comunidadId)
        .orderBy('fechaCreacion', 'desc')
        .limit(10);

      if (ultimaPublicacion) {
        query = query.startAfter(ultimaPublicacion);
      }

      const snapshot = await query.get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error obteniendo publicaciones de comunidad:', error);
      throw error;
    }
  }

  static suscribirseAActualizaciones(comunidadId, callback) {
    return firestore()
      .collection('publicaciones')
      .where('comunidadId', '==', comunidadId)
      .orderBy('fechaCreacion', 'desc')
      .limit(1)
      .onSnapshot(snapshot => {
        snapshot.docChanges().forEach(change => {
          if (change.type === 'added') {
            callback({
              id: change.doc.id,
              ...change.doc.data()
            });
          }
        });
      });
  }

  static async actualizarReglasComunidad(comunidadId, reglas) {
    try {
      await firestore()
        .collection('comunidades')
        .doc(comunidadId)
        .update({ reglas });
      
      return true;
    } catch (error) {
      console.error('Error actualizando reglas:', error);
      throw error;
    }
  }
}

export default ComunidadService;