// servicios/servicioUsuarios.js
import { auth, database, storage } from "../config/firebaseClient";

class ServicioUsuarios {
  static async registrarUsuario(email, password, username) {
    const cred = await auth().createUserWithEmailAndPassword(email, password);
    const usuario = cred.user;

    await database().ref(`usuarios/${usuario.uid}`).set({
      uid: usuario.uid,
      email,
      username,
      avatar: null,
      comunidades: [],
      juegosFavoritos: [],
      fechaRegistro: Date.now()
    });

    return usuario;
  }

  static async obtenerPerfil(uid) {
    const snap = await database().ref(`usuarios/${uid}`).once("value");
    return snap.val();
  }

  static async actualizarPerfil(uid, cambios) {
    await database().ref(`usuarios/${uid}`).update({
      ...cambios,
      ultimaActualizacion: Date.now()
    });
  }

  static async agregarComunidad(uid, comunidadId) {
    await database()
      .ref(`usuarios/${uid}/comunidades`)
      .transaction((lista) => {
        if (!Array.isArray(lista)) return [comunidadId];
        if (!lista.includes(comunidadId)) lista.push(comunidadId);
        return lista;
      });
  }

  static async subirAvatar(uid, imagenUri) {
    const blob = await fetch(imagenUri).then((r) => r.blob());
    const ref = storage().ref(`usuarios/${uid}/avatar.jpg`);

    await ref.put(blob);
    const url = await ref.getDownloadURL();

    await database().ref(`usuarios/${uid}`).update({ avatar: url });

    return url;
  }

  static async agregarJuegoFavorito(uid, juego) {
    await database()
      .ref(`usuarios/${uid}/juegosFavoritos`)
      .transaction((lista) => {
        if (!Array.isArray(lista)) return [juego];
        lista.push(juego);
        return lista;
      });
  }
}

export default ServicioUsuarios;
