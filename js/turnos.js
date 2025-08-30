// Variables globales
let especialidades = [];
let productos = [];
let turnos = [];
let carrito = [];

// Elementos del DOM
const especialidadSelect = document.getElementById("especialidad");
const diaSelect = document.getElementById("dia");
const horarioSelect = document.getElementById("horario");

const listaTurnos = document.getElementById("listaTurnos");
const contadorTurnos = document.getElementById("contador");
const btnConfirmarTurno = document.getElementById("confirmarTurno");
const contenedorProductos = document.getElementById("productosContainer");
const carritoItems = document.getElementById("carritoItems");
const carritoTotal = document.getElementById("carritoTotal");
const carritoCount = document.getElementById("carritoCount");
const carritoSidebar = document.getElementById("carritoSidebar");
const overlay = document.getElementById("overlay");

// ========================
// Cargar datos desde JSON
// ========================
document.addEventListener("DOMContentLoaded", () => {
  // Cargar turnos
  fetch("./data/turnos.json")
    .then((res) => res.json())
    .then((data) => {
      especialidades = data.especialidades;

      // Llenar select de especialidades
      especialidadSelect.innerHTML =
        "<option value=''>Seleccionar especialidad</option>";
      especialidades.forEach((esp) => {
        const option = document.createElement("option");
        option.value = esp.id;
        option.textContent = esp.nombre;
        especialidadSelect.appendChild(option);
      });

      // Cuando cambia la especialidad, cargar horarios
      especialidadSelect.addEventListener("change", (e) => {
        const idSeleccionado = parseInt(e.target.value);
        const especialidad = especialidades.find(
          (esp) => esp.id === idSeleccionado
        );

        horarioSelect.innerHTML =
          "<option value=''>Seleccionar horario</option>";
        if (especialidad) {
          especialidad.horarios.forEach((h) => {
            const option = document.createElement("option");
            option.value = h;
            option.textContent = h;
            horarioSelect.appendChild(option);
          });
        }
      });
    })
    .catch((err) => console.error("Error al cargar turnos.json:", err));

  // Cargar productos
  fetch("./data/productos.json")
    .then((res) => res.json())
    .then((data) => {
      productos = data.productos;
      renderProductos();
    })
    .catch((err) => console.error("Error al cargar productos.json:", err));
});

// ========================
// Funciones para cambiar de sección
// ========================
function mostrarSeccion(id) {
  document
    .querySelectorAll(".section")
    .forEach((sec) => sec.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");
}

// ========================
// Funciones Turnos
// ========================
btnConfirmarTurno.addEventListener("click", () => {
  const nombre = document.getElementById("nombre").value.trim();
  const espId = parseInt(especialidadSelect.value);
  const dia = diaSelect.value;
  const horario = horarioSelect.value;

  if (!nombre || !espId || !dia || !horario) {
    Swal.fire("Datos incompletos", "Completa todos los campos.", "warning");
    return;
  }

  const espNombre = especialidades.find((e) => e.id === espId).nombre;

  // Validar duplicados
  const turnoExistente = turnos.find(
    (t) =>
      t.especialidad === espNombre && t.horario === horario && t.dia === dia
  );
  if (turnoExistente) {
    Swal.fire("Error", "Este turno ya está reservado.", "error");
    return;
  }

  turnos.push({ nombre, especialidad: espNombre, dia, horario });
  renderTurnos();

  Swal.fire(
    "Turno reservado",
    `<b>Paciente:</b> ${nombre}<br><b>Especialidad:</b> ${espNombre}<br><b>Día:</b> ${dia}<br><b>Horario:</b> ${horario}`,
    "success"
  );

  document.getElementById("nombre").value = "";
  especialidadSelect.value = "";
  diaSelect.value = "";
  horarioSelect.innerHTML = "<option value=''>Seleccionar horario</option>";
});

function renderTurnos() {
  listaTurnos.innerHTML = "";
  turnos.forEach((t, index) => {
    const li = document.createElement("li");
    li.innerHTML = `${t.nombre} - ${t.especialidad} (${t.dia} ${t.horario})`;
    const btn = document.createElement("button");
    btn.textContent = "Cancelar";
    btn.className = "btn-cancelar";
    btn.addEventListener("click", () => {
      turnos.splice(index, 1);
      renderTurnos();
    });
    li.appendChild(btn);
    listaTurnos.appendChild(li);
  });
  contadorTurnos.textContent = `${turnos.length} turno(s) reservados`;
}

// ========================
// Funciones Productos
// ========================
function renderProductos() {
  contenedorProductos.innerHTML = "";
  productos.forEach((prod) => {
    const card = document.createElement("div");
    card.className = "producto-card";

    // Imagen
    const img = document.createElement("img");
    img.src = prod.img;
    img.alt = prod.nombre;
    img.className = "producto-imagen";

    // Nombre
    const nombre = document.createElement("h3");
    nombre.textContent = prod.nombre;
    nombre.className = "producto-nombre";

    // Precio
    const precio = document.createElement("p");
    precio.textContent = `$${prod.precio}`;
    precio.className = "producto-precio";

    // Botón agregar
    const btn = document.createElement("button");
    btn.textContent = "Agregar al carrito";
    btn.className = "btn-agregar";
    btn.addEventListener("click", () => agregarAlCarrito(prod.id));

    // Armar card
    card.appendChild(img);
    card.appendChild(nombre);
    card.appendChild(precio);
    card.appendChild(btn);

    contenedorProductos.appendChild(card);
  });
}

// ========================
// Funciones Carrito
// ========================
function agregarAlCarrito(id) {
  const prod = productos.find((p) => p.id === id);
  const item = carrito.find((i) => i.id === id);
  if (item) item.cantidad++;
  else carrito.push({ ...prod, cantidad: 1 });

  renderCarrito();

  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title: `${prod.nombre} agregado al carrito`,
    showConfirmButton: false,
    timer: 1500,
    timerProgressBar: true,
    background: "#27ae60",
    color: "white",
  });
}

function renderCarrito() {
  carritoItems.innerHTML = "";
  let total = 0;
  carrito.forEach((item, index) => {
    total += item.precio * item.cantidad;
    const div = document.createElement("div");
    div.className = "carrito-item";
    div.innerHTML = `
      <span>${item.nombre} x${item.cantidad}</span>
      <span>$${item.precio * item.cantidad}</span>
      <button onclick="quitarDelCarrito(${index})">✕</button>
    `;
    carritoItems.appendChild(div);
  });
  carritoTotal.textContent = `Total: $${total}`;
  carritoCount.textContent = carrito.reduce((acc, i) => acc + i.cantidad, 0);
}

function quitarDelCarrito(index) {
  if (carrito[index].cantidad > 1) carrito[index].cantidad--;
  else carrito.splice(index, 1);
  renderCarrito();
}

function toggleCarrito() {
  carritoSidebar.classList.toggle("active");
  overlay.classList.toggle("active");
}

function cerrarCarrito() {
  carritoSidebar.classList.remove("active");
  overlay.classList.remove("active");
}

function finalizarCompra() {
  if (!carrito.length) {
    Swal.fire("Carrito vacío", "Agrega productos antes de comprar", "info");
    return;
  }
  Swal.fire(
    "Compra exitosa",
    `Has comprado ${carrito.reduce(
      (acc, i) => acc + i.cantidad,
      0
    )} producto(s) por un total de $${carrito.reduce(
      (acc, i) => acc + i.precio * i.cantidad,
      0
    )}`,
    "success"
  );
  carrito = [];
  renderCarrito();
  cerrarCarrito();
}
