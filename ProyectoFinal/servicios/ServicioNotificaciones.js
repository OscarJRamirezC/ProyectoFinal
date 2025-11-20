import { database } from "../config/firebaseClient";

class ServicioNotificaciones {

    /**
     * @description
     * @param {string} uid 
     * @param {object} data
     */
    static async enviarNotificacionPersonal(uid, data) {
      const ref = database().ref(`notificaciones_personales/${uid}`).push(); 

      const payload = {
        id: ref.key,
        titulo: data.titulo,
        descripcion: data.descripcion || data.mensaje,
        fecha: data.fecha || Date.now(),
        tipo: data.tipo || "general",
        leida: false
      };

      await ref.set(payload);
      return payload.id;
    }

    /**
     * @description 
     * @param {string} uid 
     * @returns {Array}
     */
    static async obtenerNotificacionesPersonales(uid) {
        const snap = await database().ref(`notificaciones_personales/${uid}`).once("value");
        const lista = snap.val() || {};
        return Object.values(lista).sort((a, b) => b.fecha - a.fecha);
    }
    
    /**
     * @description 
     * @param {object} publicacion 
     */
    static async crearNotificacionGlobal(publicacion) {
        const notifRef = database().ref('notificaciones_globales').push();
        
        const payload = {
            id: notifRef.key,
            mensaje: `¡Nuevo post publicado! "${publicacion.titulo}".`,
            titulo: "Nueva Publicación Global",
            fecha: Date.now(),
            tipo: "nueva_publicacion",
            publicacionId: publicacion.id,
            autorUid: publicacion.autorUid,
        };

        await notifRef.set(payload);
    }
    
    /**
     * @description 
     * @param {function} callback 
     * @returns {function} 
     */
    static suscribirNotificacionesGlobales(callback) {
        const ref = database().ref('notificaciones_globales');

        const listener = ref.limitToLast(50).on("value", (snapshot) => {
            const data = snapshot.val();
            let lista = [];

            if (data) {
                lista = Object.keys(data).map(key => ({
                    ...data[key],
                    id: key 
                }));
            }
            const listaOrdenada = lista.sort((a, b) => b.fecha - a.fecha);
            
            callback(listaOrdenada);
        }, (error) => {
            console.error("Error en el listener de notificaciones globales:", error);
        });
        return () => ref.off("value", listener);
    }
}

export default ServicioNotificaciones;