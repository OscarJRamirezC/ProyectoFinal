class PerfilService {
  static async actualizarPerfil(userId, datos) {
    try {
      const userRef = firestore().collection('usuarios').doc(userId);
      
      await userRef.update({
        ...datos,
        ultimaActualizacion: firestore.FieldValue.serverTimestamp()
      });

      return true;
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      throw error;
    }
  }

  static async agregarJuegoFavorito(userId, juego) {
    try {
      const userRef = firestore().collection('usuarios').doc(userId);
      
      await userRef.update({
        juegosFavoritos: firestore.FieldValue.arrayUnion({
          id: juego.id,
          nombre: juego.nombre,
          portada: juego.portada,
          fechaAgregado: firestore.FieldValue.serverTimestamp()
        })
      });

      return true;
    } catch (error) {
      console.error('Error agregando juego favorito:', error);
      throw error;
    }
  }

  static async unirseAComunidad(userId, comunidadId) {
    try {
      const batch = firestore().batch();
      
      // Actualizar lista de comunidades del usuario
      const userRef = firestore().collection('usuarios').doc(userId);
      batch.update(userRef, {
        comunidades: firestore.FieldValue.arrayUnion(comunidadId)
      });

      // Actualizar contador de miembros de la comunidad
      const comunidadRef = firestore().collection('comunidades').doc(comunidadId);
      batch.update(comunidadRef, {
        numeroMiembros: firestore.FieldValue.increment(1)
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error uniéndose a comunidad:', error);
      throw error;
    }
  }

  static async obtenerPerfilCompleto(userId) {
    try {
      const userDoc = await firestore()
        .collection('usuarios')
        .doc(userId)
        .get();

      if (!userDoc.exists) {
        throw new Error('Usuario no encontrado');
      }

      const userData = userDoc.data();

      // Obtener las últimas publicaciones del usuario
      const publicaciones = await firestore()
        .collection('publicaciones')
        .where('usuarioId', '==', userId)
        .orderBy('fechaCreacion', 'desc')
        .limit(5)
        .get();

      // Obtener nombres de las comunidades a las que pertenece
      const comunidadesRefs = userData.comunidades || [];
      const comunidadesPromises = comunidadesRefs.map(id => 
        firestore().collection('comunidades').doc(id).get()
      );
      const comunidadesSnaps = await Promise.all(comunidadesPromises);
      const comunidades = comunidadesSnaps
        .filter(snap => snap.exists)
        .map(snap => ({
          id: snap.id,
          ...snap.data()
        }));

      return {
        ...userData,
        publicaciones: publicaciones.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })),
        comunidades
      };
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      throw error;
    }
  }
}

export default PerfilService;