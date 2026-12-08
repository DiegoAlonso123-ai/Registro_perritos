// ==========================================================
// PROYECTO 3 - GESTION DE PERRITOS
// ==========================================================

const modalEditar = document.getElementById("modal-editar");
const modalEliminar = document.getElementById("modal-eliminar");
const formEditar = document.getElementById("form-editar");

let idEliminar = null;

// ==========================================================
// 1. Abrir ventana de edicion
// ==========================================================

async function abrirEdicion(id) {

  if (!tienePermiso("editar")) {
    alert("No tienes permiso para editar");
    return;
  }

  try {
    const respuesta = await fetch(`${API_URL}/api/perritos/${id}`);

    if (!respuesta.ok) {
      throw new Error("No se pudo consultar el perrito");
    }

    const perrito = await respuesta.json();

    // Obtener catalogos de razas y colores
    const [resRazas, resColores] = await Promise.all([
      fetch(`${API_URL}/api/razas`),
      fetch(`${API_URL}/api/colores`)
    ]);

    if (!resRazas.ok || !resColores.ok) {
      throw new Error("No se pudieron cargar los catalogos");
    }

    const razas = await resRazas.json();
    const colores = await resColores.json();

    if (!tienePermiso("editar") || modalEditar.open) return;

    // Cargar informacion actual
    document.getElementById("editar-id").value = perrito.id;

    document.getElementById("editar-nombre").value =
      perrito.nombre;

    const selectRaza = document.getElementById("editar-raza");

    const selectColor = document.getElementById("editar-color");

    const selectExtras = document.getElementById(
      "editar-colores-adicionales"
    );

    // Cargar razas
    selectRaza.innerHTML =
      '<option value="">Sin especificar</option>';

    razas.forEach((raza) => {
      selectRaza.add(new Option(raza.nombre, raza.id));
    });

    selectRaza.value = perrito.raza_id ?? "";

    // Cargar colores
    selectColor.innerHTML =
      '<option value="">Selecciona un color</option>';

    selectExtras.innerHTML = "";

    colores.forEach((color) => {
      selectColor.add(new Option(color.nombre, color.id));

      const opcion = new Option(color.nombre, color.id);

      opcion.selected =
        perrito.colores_adicionales_ids.includes(color.id);

      selectExtras.add(opcion);
    });

    selectColor.value = perrito.color_principal_id;

    document.getElementById("editar-mensaje").textContent = "";

    modalEditar.showModal();

  } catch (error) {
    console.error(error);
    alert("Error al cargar los datos del perrito");
  }
}

// ==========================================================
// 2. Guardar cambios del perrito
// ==========================================================

formEditar.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!tienePermiso("editar")) {
    alert("No tienes permiso para editar");
    return;
  }

  const id = document.getElementById("editar-id").value;

  const nombre = document.getElementById(
    "editar-nombre"
  ).value.trim();

  const razaId = document.getElementById("editar-raza").value;

  const colorPrincipal = Number(
    document.getElementById("editar-color").value
  );

  const coloresAdicionales = Array.from(
    document.getElementById(
      "editar-colores-adicionales"
    ).selectedOptions
  ).map((opcion) => Number(opcion.value));

  const mensaje = document.getElementById("editar-mensaje");

  const boton = document.getElementById("btn-guardar-edicion");

  // Validaciones
  if (!nombre) {
    mensaje.textContent = "Debes ingresar un nombre";
    return;
  }

  if (coloresAdicionales.length > 2) {
    mensaje.textContent = "Máximo 2 colores adicionales";
    return;
  }

  if (coloresAdicionales.includes(colorPrincipal)) {
    mensaje.textContent = "No puedes repetir el color principal";
    return;
  }

  const datos = {
    nombre: nombre,
    raza_id: razaId ? Number(razaId) : null,
    color_principal_id: colorPrincipal,
    colores_adicionales: coloresAdicionales
  };

  try {
    boton.dataset.enviando = "true";
    aplicarPermisos();

    const respuesta = await fetch(
      `${API_URL}/api/perritos/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      mensaje.textContent = resultado.error;
      return;
    }

    modalEditar.close();

    await cargarLista();

    alert("Perrito actualizado correctamente");

  } catch (error) {
    console.error(error);
    mensaje.textContent = "Error al actualizar el perrito";

  } finally {
    delete boton.dataset.enviando;
    aplicarPermisos();
  }
});

// ==========================================================
// 3. Cancelar edicion
// ==========================================================

document.getElementById("btn-cancelar-edicion")
  .addEventListener("click", () => {
    modalEditar.close();
  });

// ==========================================================
// 4. Abrir confirmacion de eliminacion
// ==========================================================

function abrirEliminacion(id, nombre) {

  if (!tienePermiso("borrar")) {
    alert("No tienes permiso para eliminar");
    return;
  }

  idEliminar = id;

  document.getElementById("eliminar-pregunta").textContent =
    `¿Estás seguro de eliminar a ${nombre}?`;

  document.getElementById("eliminar-mensaje").textContent = "";

  modalEliminar.showModal();
}

// ==========================================================
// 5. Confirmar eliminacion
// ==========================================================

document.getElementById("btn-confirmar-eliminar")
  .addEventListener("click", async () => {

    if (!tienePermiso("borrar")) {
      alert("No tienes permiso para eliminar");
      return;
    }

    if (!idEliminar) return;

    const boton = document.getElementById(
      "btn-confirmar-eliminar"
    );

    const mensaje = document.getElementById("eliminar-mensaje");

    try {
      boton.dataset.enviando = "true";
      aplicarPermisos();

      const respuesta = await fetch(
        `${API_URL}/api/perritos/${idEliminar}`,
        {
          method: "DELETE"
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        mensaje.textContent = resultado.error;
        return;
      }

      modalEliminar.close();

      idEliminar = null;

      await cargarLista();

      alert("Perrito eliminado correctamente");

    } catch (error) {
      console.error(error);
      mensaje.textContent = "Error al eliminar el perrito";

    } finally {
      delete boton.dataset.enviando;
      aplicarPermisos();
    }
  });

// ==========================================================
// 6. Cancelar eliminacion
// ==========================================================

document.getElementById("btn-cancelar-eliminar")
  .addEventListener("click", () => {
    idEliminar = null;
    modalEliminar.close();
  });