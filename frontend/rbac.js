// ==========================================================
// PROYECTO 3 - CONTROL DE ACCESO RBAC
// ==========================================================

const selectorUsuario = document.getElementById("rbac-usuario");
const textoRol = document.getElementById("rbac-rol");
const textoPermisos = document.getElementById("rbac-permisos");

let usuariosRBAC = [];
let permisosActuales = [];
let consultaActual = 0;

// ==========================================================
// 1. Obtener usuarios desde Prolog
// ==========================================================

async function cargarUsuarios() {
  try {
    const respuesta = await fetch("/rbac/usuarios");

    if (!respuesta.ok) {
      throw new Error("Error al obtener usuarios");
    }

    usuariosRBAC = await respuesta.json();

    if (!usuariosRBAC.length) {
      throw new Error("No hay usuarios disponibles");
    }

    selectorUsuario.innerHTML = "";

    usuariosRBAC.forEach((usuario) => {
      const opcion = document.createElement("option");

      opcion.value = usuario.usuario;
      opcion.textContent =
        `${usuario.usuario} (${usuario.rol})`;

      selectorUsuario.appendChild(opcion);
    });

    selectorUsuario.disabled = false;

    await cargarPermisos();

  } catch (error) {
    console.error(error);

    textoRol.textContent = "Servicio no disponible";
    textoPermisos.textContent = "Error al consultar Prolog";

    permisosActuales = [];
    aplicarPermisos();
  }
}

// ==========================================================
// 2. Obtener permisos del usuario seleccionado
// ==========================================================

async function cargarPermisos() {
  const usuario = selectorUsuario.value;
  const consulta = ++consultaActual;

  permisosActuales = [];
  aplicarPermisos();

  textoRol.textContent = "Consultando rol...";
  textoPermisos.textContent = "Consultando permisos...";

  try {
    const respuesta = await fetch(
      `/rbac/permisos?usuario=${encodeURIComponent(usuario)}`
    );

    if (!respuesta.ok) {
      throw new Error("Error al consultar permisos");
    }

    const datos = await respuesta.json();

    // Evitar respuestas atrasadas al cambiar de usuario
    if (consulta !== consultaActual) return;

    permisosActuales = datos.permisos;

    mostrarInformacion();
    aplicarPermisos();

  } catch (error) {
    if (consulta !== consultaActual) return;

    console.error(error);

    permisosActuales = [];
    textoRol.textContent = "Error de conexión";
    textoPermisos.textContent = "Permisos no disponibles";

    aplicarPermisos();
  }
}

// ==========================================================
// 3. Mostrar informacion del usuario
// ==========================================================

function mostrarInformacion() {
  const usuario = usuariosRBAC.find(
    (u) => u.usuario === selectorUsuario.value
  );

  textoRol.textContent = `Rol: ${usuario.rol}`;

  textoPermisos.textContent =
    `Permisos: ${permisosActuales.join(", ")}`;
}

// ==========================================================
// 4. Comprobar un permiso
// ==========================================================

function tienePermiso(permiso) {
  return permisosActuales.includes(permiso);
}

// ==========================================================
// 5. Habilitar o deshabilitar botones
// ==========================================================

function aplicarPermisos() {
  const botones = document.querySelectorAll("[data-permiso]");

  botones.forEach((boton) => {
    const permiso = boton.dataset.permiso;

    boton.disabled =
      !tienePermiso(permiso) || boton.dataset.enviando === "true";

    boton.title = tienePermiso(permiso)
      ? ""
      : "No tienes permiso para realizar esta acción";
  });

  // Si la pestaña activa no esta permitida,
  // mostrar la lista de perritos cuando sea posible
  const activa = document.querySelector(".tab-btn.activo");

  if (activa && activa.disabled && tienePermiso("ver")) {
    document.querySelector('.tab-btn[data-tab="lista"]').click();
  }

  // Ocultar contenido mientras no haya permisos disponibles
  document.querySelectorAll(".tab-contenido").forEach((seccion) => {
    seccion.style.visibility =
      permisosActuales.length ? "" : "hidden";
  });
}

// ==========================================================
// 6. Detectar cambios de usuario
// ==========================================================

selectorUsuario.addEventListener("change", cargarPermisos);

// ==========================================================
// 7. Iniciar sistema RBAC
// ==========================================================

aplicarPermisos();
cargarUsuarios();