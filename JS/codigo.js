const ruteo = document.querySelector("#ruteo");
const menu = document.querySelector("#menu");
const homepage = document.querySelector("#page-home");

let categoriasGlobal = [];
let peliculasGlobal = [];
let urlBase = "https://movielist.develotion.com";

//let token = localStorage.getItem("token");
//Eliminamos Token Global para manejarlo directamente de localStorage y evitar problemas de sincronizacion entre paginas.
// Esto sirce para obtener Única Fuente de Verdad, ya que estamos utilizando el localStorage.

let map;
let toast;
inicio();
agregarEvento();

// #region ARRANQUE
async function inicio() {
	let token = localStorage.getItem("token");

	if (!token) return;

	try {
		let response = await fetch(`${urlBase}/categorias`, {
			method: "GET",
			headers: getHeaders(),
		});
		if (response.ok) {
			let data = await response.json();
			categoriasGlobal = data.categorias;

			console.log("Token es Valido");
		} else {
			console.warn("Token expirado, redirigiendo a login.");

			// Envio TRUE al logout para que no salte un mensaje si es al inicio.
			logout(true); // Envio al logout para no repetir codigo, ya que hace lo mismo.
		}
	} catch (error) {
		console.error(error);
	}
}

function agregarEvento() {
	ruteo.addEventListener("ionRouteWillChange", navegar);
	document.querySelector("#btnLogin").addEventListener("click", login);
	document.querySelector("#btnRegistro").addEventListener("click", registro);
	document.querySelector("#btnAgregarPelicula").addEventListener("click", agregarPelicula);
	document.querySelector("#slcFiltro").addEventListener("ionChange", filtrarPeliculas);
}

function cerrarMenu() {
	menu.close();
}

// #endregion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// #region LOGIN, REGISTRO, LOGOUT
async function login() {
	try {
		let usuario = document.querySelector("#txtNombreUsuario").value;
		let password = document.querySelector("#txtPassword").value;

		if (usuario && password) {
			let response = await fetch(`${urlBase}/login`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					usuario: usuario,
					password: password,
				}),
			});
			let data = await response.json();

			if (response.ok) {
				localStorage.setItem("token", data.token);
				localStorage.setItem("usuario", usuario);
				ruteo.push("/");
				mostrarMensaje(`Bienvenido ${usuario}`);
			} else {
				//SI TIRA ERROR 409 esta correcto, funciona así la API.!!!
				mostrarMensaje("Error al iniciar sesión");
			}
		} else {
			mostrarMensaje("Datos incorrectos");
		}
	} catch (error) {
		mostrarMensaje("Error de conexion");
	}
}

async function registro() {
	try {
		let usuario = document.querySelector("#txtRegUsuario").value;
		let password = document.querySelector("#txtRegPassword").value;
		let pais = document.querySelector("#slcPais").value;

		if (usuario && password && pais) {
			let response = await fetch(`${urlBase}/usuarios`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					usuario: usuario,
					password: password,
					idPais: pais,
				}),
			});
			let data = await response.json();

			if (response.ok) {
				localStorage.setItem("token", data.token);
				localStorage.setItem("usuario", usuario);
				mostrarMensaje("Usuario registrado");
				ruteo.push("/");
			} else {
				console.log(data.mensaje);
				mostrarMensaje(data.mensaje);
			}
		} else {
			mostrarMensaje("Tenemos que llenar todos los campos.");
		}
	} catch (error) {
		mostrarMensaje("Error de conexion");
	}
}

function logout(estado = false) {
	let token = localStorage.getItem("token");
	if (!token) {
		ruteo.push("/");
		return;
	} else {
		//Borramos los datos de la sesion, Vaciamos el el PeliculasGlobal, Mostramos la pagina principal
		localStorage.removeItem("token");
		localStorage.removeItem("usuario");

		peliculasGlobal = [];
		document.querySelector("#contenedorPeliculas").innerHTML = "";

		ocultarPaginas();

		homepage.style.display = "block";

		if (!estado) {
			mostrarMensaje("Logout exitoso"); // muestro mensaje si se realizo logout desde pagin y no por expiracion.
		}
		ruteo.push("/");
	}
}

// #endregion
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// #region Navegar

async function navegar(evt) {
	let paginaDestino = evt.detail.to;
	let token = localStorage.getItem("token");
	let usuario = localStorage.getItem("usuario");

	ocultarPaginas();

	// Estas son la paginas que requieren estar logueado.
	let paginasLogueadas = ["/agregarPelicula", "/pelicula", "/estadistica", "/mapa"];

	// Verificamos que las paginas esas sean las elegidas y que no haya token o usuario, y entonces redirigimos.
	if (paginasLogueadas.includes(paginaDestino) && (!token || !usuario)) {
		mostrarMensaje("Debes iniciar sesión.  Redirigiendo...");
		ruteo.push("/login");
		return;
	}

	// Ahora en el switch pudimos eliminar la repeticion de if Controlando Usuario y token.
	switch (paginaDestino) {
		case "/login":
		case "/registro":
			if (token && usuario) {
				mostrarMensaje("Ya estás logueado.");
				cerrarMenu();
				ruteo.push("/");
			} else {
				let idPagina = paginaDestino === "/login" ? "#page-login" : "#page-registro";
				document.querySelector(idPagina).style.display = "block";
				if (paginaDestino === "/registro") cargarPaises();
			}
			break;

		case "/agregarPelicula":
			document.querySelector("#page-agregarPelicula").style.display = "block";
			cargarCategorias();
			break;

		case "/pelicula":
			document.querySelector("#page-pelicula").style.display = "block";
			await obtenerPeliculas();
			break;

		case "/estadistica":
			document.querySelector("#page-estadistica").style.display = "block";
			await cargarCategorias();
			await obtenerPeliculas();
			cargarEstadisticas();
			break;

		case "/mapa":
			document.querySelector("#page-mapa").style.display = "block";
			setTimeout(() => mostrarMapa(), 50);
			break;

		default:
			homepage.style.display = "block";
			break;
	}
}
// #endregion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// #region Peliculas

async function agregarPelicula() {
	let categoria = document.querySelector("#slcCategoria").value;
	let nombre = document.querySelector("#txtNombrePelicula").value;
	let fecha = document.querySelector("#txtFecha").value;
	let comentario = document.querySelector("#txtComentario").value;

	if (!categoria || !nombre || !fecha || !comentario) {
		mostrarMensaje("Revisar que todos los campos esten completos.");
		return;
	}

	//Voy a guardar la fecha de hoy y la seleccionada para compararla.
	let hoy = new Date();
	let fechaSeleccionada = new Date(fecha);

	if (fechaSeleccionada > hoy) {
		mostrarMensaje("La fecha no puede ser futura");
		return;
	}
	try {
		//Aqui voy a Enviar el comentario al GenAI
		let responseIA = await fetch(`${urlBase}/genai`, {
			method: "POST",
			headers: getHeaders(),
			body: JSON.stringify({
				prompt: comentario,
			}),
		});
		let dataIA = await responseIA.json();

		if (!responseIA.ok) {
			mostrarMensaje(dataIA.mensaje || "No se pudo analizar el comentario correctamente.");
			return;
		}
		// Si es Negativo voy a arrojar el mensaje de que no puedo registrarla
		//Para ello agarro el sentiment que es donde me saldrá si es "Negativo", "Neutro" o "Positivo"
		if (dataIA.sentiment === "Negativo") {
			mostrarMensaje("No se pueden registrar peliculas con comentarios NEGATIVOS!!!!");
			return;
		}

		//Y para el resto de los casos, si es neutro o positivo, agrego!
		let response = await fetch(`${urlBase}/peliculas`, {
			method: "POST",
			headers: getHeaders(),
			body: JSON.stringify({
				idCategoria: categoria,
				nombre: nombre,
				fecha: fecha,
			}),
		});
		let data = await response.json();

		if (response.ok) {
			mostrarMensaje("Película agregada correctamente");
			ruteo.push("/");
		} else {
			mostrarMensaje("Error de Authenticacion. Redirigiendo a Login.");
			logout(true);
		}
	} catch (error) {
		mostrarMensaje("Error de conexión");
	}
}

async function obtenerPeliculas() {
	try {
		let response = await fetch(`${urlBase}/peliculas`, {
			method: "GET",
			headers: getHeaders(),
		});

		let data = await response.json();

		if (response.ok) {
			peliculasGlobal = data.peliculas;
			await mostrarListado(peliculasGlobal);
		} else {
			mostrarMensaje("Error de Authenticacion. Redirigiendo a Login.");
			logout(true);
		}
	} catch (error) {
		mostrarMensaje("Error al obtener películas");
	}
}

async function mostrarListado(peliculas) {
	let mostrarPelis = document.querySelector("#contenedorPeliculas");
	let htmlCreado = "";

	if (peliculas.length === 0) {
		mostrarPelis.innerHTML = "<p>No hay películas para mostrar.</p>";
	} else {
		for (let p of peliculas) {
			htmlCreado += `
            <ion-card>
                <ion-card-header>
                    <ion-card-title>${p.nombre}</ion-card-title>
                </ion-card-header>

                <ion-card-content>
                    Fecha de Estreno: ${p.fechaEstreno}<br>
                    Categoria: ${mostrarEmoji(p.idCategoria)}<br>
                
			<ion-button expand="block" color="danger" class="eliminarPeli" data-id="${p.id}">
				Eliminar
			</ion-button>
		    </ion-card-content>
            </ion-card>
        `;
		}
		mostrarPelis.innerHTML = htmlCreado;
		let losBotones = mostrarPelis.querySelectorAll(".eliminarPeli");

		for (let btn of losBotones) {
			btn.addEventListener("click", () => {
				eliminarPelicula(btn.getAttribute("data-id"));
			});
		}
	}
}

async function eliminarPelicula(id) {
	try {
		let response = await fetch(`${urlBase}/peliculas/${id}`, {
			method: "DELETE",
			headers: getHeaders(),
		});

		let data = await response.json();

		if (response.ok) {
			mostrarMensaje("Película eliminada correctamente");
			await obtenerPeliculas();
		} else {
			mostrarMensaje(data.mensaje);
		}
	} catch (error) {
		mostrarMensaje("Error al eliminar película");
	}
}

function filtrarPeliculas() {
	let filtro = document.querySelector("#slcFiltro").value;

	if (filtro === "todas") {
		mostrarListado(peliculasGlobal);
		return;
	}

	let hoy = new Date();
	hoy.setHours(0, 0, 0, 0);

	let fechaLimite = new Date(hoy);

	if (filtro === "semana") {
		fechaLimite.setDate(hoy.getDate() - 7);
	}

	if (filtro === "mes") {
		fechaLimite.setDate(hoy.getDate() - 30);
	}

	let filtradas = peliculasGlobal.filter((p) => {
		let fecha = new Date(p.fechaEstreno);
		return fecha >= fechaLimite && fecha <= hoy;
	});

	mostrarListado(filtradas);
}

function mostrarEmoji(codigo) {
	// Cambio para Variable Global Que la actualizamos al Inicio()

	for (let c of categoriasGlobal) {
		if (c.id == codigo) {
			return `${c.nombre} ${c.emoji}`;
		}
	}
	return "La Categoria no Existe";
}

// #endregion

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// #region Cargas
/*Funcion para cargar los Paises en el REGISTRO, para crear el select */
async function cargarPaises() {
	let response = await fetch(`${urlBase}/paises`);
	let data = await response.json();

	let select = document.querySelector("#slcPais");
	select.innerHTML = "";

	for (let p of data.paises) {
		let option = document.createElement("ion-select-option");
		option.value = p.id;
		option.textContent = p.nombre;
		select.appendChild(option);
	}
}

async function cargarCategorias() {
	try {
		let response = await fetch(`${urlBase}/categorias`, {
			method: "GET",
			headers: getHeaders(),
		});

		let data = await response.json();

		if (response.ok) {
			categoriasGlobal = data.categorias; //Modifico para Estadistica y tener guardada la categoria.

			let select = document.querySelector("#slcCategoria");
			select.innerHTML = "";

			for (let c of data.categorias) {
				let option = document.createElement("ion-select-option");
				option.value = c.id;
				option.textContent = c.emoji + " " + c.nombre;
				select.appendChild(option);
			}
		} else {
			console.log("Categorias    No Autorizado");
			mostrarMensaje(data.mensaje || "No autorizado");
		}
	} catch (error) {
		console.error(error);
		mostrarMensaje("Error de conexión");
	}
}

function cargarEstadisticas() {
	let mostrarCat = document.querySelector("#mostrarCategorias");
	let mostrarPor = document.querySelector("#mostrarPorcentaje");

	// Aca Limpiamos los contenedores para que no nos de errores
	// de Mostrear algo y mostrar otra cosa.
	mostrarCat.innerHTML = "";
	mostrarPor.innerHTML = "";

	//peliculasGlobal = [];   // Esto es para testing cuando viene sin peliculas.
	mostrarCat.innerHTML += `
	<ion-card-header>
	<ion-card-title class="ion-text-center">Películas por Categoría</ion-card-title>
	</ion-card-header>
	<ion-card-content id="contenidoCat">
	</ion-card-content>`;

	let contenidoCat = document.querySelector("#contenidoCat");

	if (peliculasGlobal.length === 0) {
		contenidoCat.innerHTML = "<p class='ion-text-center'>No hay películas registradas</p>";

		// Titulo de Porcentaje Para Cuando Mensajes estan vacios
		mostrarPor.innerHTML += `<h2 class="ion-text-center">Porcentaje por Edad</h2>`;
		mostrarPor.innerHTML += "<p class='ion-text-center'>No hay datos para calcular porcentajes</p>";
	} else {
		/*//////////////////////////////////
		B) Cantidad por Categoria
		///////////////////////////////////*/

		for (let categoria of categoriasGlobal) {
			let cantidad = 0;
			for (let pelicula of peliculasGlobal) {
				if (pelicula.idCategoria == categoria.id) {
					cantidad++;
				}
			}
			contenidoCat.innerHTML += `<p class='ion-text-center'>${categoria.emoji} ${categoria.nombre}: ${cantidad}</p>`;
		}
		/*//////////////////////////////////
		B) Porcentaje +12
		//////////////////////////////////*/

		let total = peliculasGlobal.length;
		let mayores12 = 0;

		for (let pelicula of peliculasGlobal) {
			let categoriaEncontrada = null;
			for (let categoria of categoriasGlobal) {
				if (categoria.id == pelicula.idCategoria) {
					categoriaEncontrada = categoria;
					break;
				}
			}
			if (categoriaEncontrada && categoriaEncontrada.edad_requerida >= 12) {
				mayores12++;
			}
		}

		let porcentajeMayores = ((mayores12 * 100) / total).toFixed(2);
		let porcentajeResto = (100 - porcentajeMayores).toFixed(2);

		mostrarPor.innerHTML = `
            <ion-card-header>
		<ion-card-title class="ion-text-center">Porcentaje por Edad</ion-card-title>
            </ion-card-header>
            <ion-card-content>
		<p class='ion-text-center'>Aptas +12: ${porcentajeMayores}%</p>
		<p class='ion-text-center'>Menores de 12: ${porcentajeResto}%</p>
            </ion-card-content>
		`;
	}
}

// #endregion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//#region Mapa
// . Mapa de usuarios por país: se deberán mostrar en un mapa 10 markers, cada uno
// con un tooltip que muestre la cantidad de personas registradas en la aplicación que
// son de ese país

// America del Sur
//Latitude: -15.0
//Longitude: -60.0

async function mostrarMapa() {
	// Borramos mapas anteriores
	if (map) {
		map.remove();
	}

	map = L.map("map").setView([-15, -60], 3);
	L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
		maxZoom: 19,
		attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
	}).addTo(map);
	try {
		let response = await fetch(`${urlBase}/paises`, {
			method: "GET",
			headers: getHeaders(),
		});
		let data = await response.json();

		let listadoPopup = [];

		for (let pais of data.paises) {
			if (!map) return; // Si se apreto un link antes de que termine, salimos.

			let tarea = (async () => {
				let usuarios = await obtenerUsuariosPorPais(pais.id);

				if (map) {
					// Si se apreto un link antes de que termine, salimos.

					L.marker([pais.latitud, pais.longitud])
						.addTo(map)
						.bindPopup(`<strong>${pais.nombre}</strong><br>Cantidad de usuarios: ${usuarios}`);
				}
			})();
			listadoPopup.push(tarea);
		}

		await Promise.all(listadoPopup); // Hacemos todas las peticiones de usuarios por pais todas juntas.
	} catch (error) {
		if (error.name === "AbortError") return; // En el caso que se navega antes de terminar, no mostramos mensaje de error.
		console.log("Mapa cancelado");
	}
}

async function obtenerUsuariosPorPais(id) {
	try {
		let response = await fetch(`${urlBase}/usuariosPorPais/${id}`, {
			method: "GET",
			headers: getHeaders(),
		});
		let data = await response.json();
		if (response.ok && data.paises.length > 0 && data.paises) {
			return data.paises[0].cantidadDeUsuarios;
		}
		return 0; // Devolvemos 0 si no tenemos info.
	} catch (error) {
		mostrarMensaje("Error al obtener paises de usuarios");
	}
}
//#endregion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//#region Funciones Repetibles
async function mostrarMensaje(mensaje) {
	// Agrego if Para borrar Multiples mensages que se muestran si se hacen mensages antes del tiempo.
	if (toast) {
		await toast.dismiss();
	}

	toast = document.createElement("ion-toast");

	toast.duration = 3000;
	toast.message = mensaje;
	toast.position = "top";

	document.body.append(toast);
	await toast.present();
}

function ocultarPaginas() {
	let paginas = document.querySelectorAll(".ion-page");
	if (map) {
		map.remove();
		map = null;
	}

	for (let i = 1; i < paginas.length; i++) {
		paginas[i].style.display = "none";
	}

	// OCULTAR BOTONES DE MENU SI CORRESPONDE

	let token = localStorage.getItem("token");
	if (token) {
		document.querySelectorAll(".ocultarLogout").forEach((e) => {
			e.style.display = "block";
		});
		document.querySelectorAll(".ocultarLogin").forEach((e) => {
			e.style.display = "none";
		});
	} else {
		document.querySelectorAll(".ocultarLogout").forEach((e) => {
			e.style.display = "none";
		});
		document.querySelectorAll(".ocultarLogin").forEach((e) => {
			e.style.display = "block";
		});
	}
}

function getHeaders() {
	let token = localStorage.getItem("token");

	// Enviamos solo application/json como metodo de seguridad.
	if (!token) {
		return { "Content-Type": "application/json" };
	}

	// Si hay token, enviamos completo con la autorizacion.
	return {
		"Content-Type": "application/json",
		Authorization: `Bearer ${token}`,
	};
}
//#endregion

//#region Codigo Viejo Cambios de Funciones
/* async function navegar(evt) {
	let paginaDestino = evt.detail.to;
	let token = localStorage.getItem("token");
	let usuario = localStorage.getItem("usuario");

	ocultarPaginas();

	switch (paginaDestino) {
		case "/login":
			if (token && usuario) {
				mostrarMensaje("Ya estás logueado. Redirigiendo a Paginal Principal.");
				cerrarMenu();
				ruteo.push("/");
			} else {
				document.querySelector("#page-login").style.display = "block";
			}
			break;

		case "/registro":
			if (token && usuario) {
				mostrarMensaje("Ya estás logueado. Redirigiendo a Paginal Principal.");
				cerrarMenu();
				ruteo.push("/");
			} else {
				document.querySelector("#page-registro").style.display = "block";
				cargarPaises();
			}
			break;

		case "/agregarPelicula":
			if (!token && !usuario) {
				mostrarMensaje("Debes iniciar sesión para agregar una película. Redirigiendo a Login");
				ruteo.push("/login"); // Redirigiendo a Login Page.
			} else {
				document.querySelector("#page-agregarPelicula").style.display = "block";
				cargarCategorias();
			}
			break;

		case "/pelicula":
			if (!token && !usuario) {
				mostrarMensaje("Para ver el listado de Peliculas debes estar logueado. Redirigiendo a Login");
				ruteo.push("/login"); // Redirigiendo a Login Page.
			} else {
				document.querySelector("#page-pelicula").style.display = "block";
				await obtenerPeliculas();
			}
			break;

		case "/estadistica":
			if (!token && !usuario) {
				mostrarMensaje("Para ver las Estadisticas debes estar logueado. Redirigiendo a Login");
				ruteo.push("/login"); // Redirigiendo a Login Page.
			} else {
				document.querySelector("#page-estadistica").style.display = "block";
				await cargarCategorias();
				await obtenerPeliculas();

				cargarEstadisticas();
			}
			break;

		case "/mapa":
			if (!token && !usuario) {
				mostrarMensaje("Para ver el Mapa debes estar logueado. Redirigiendo a Login");
				ruteo.push("/login"); // Redirigiendo a Login Page.
			} else {
				setTimeout(() => {
					mostrarMapa();
				}, 50);
				document.querySelector("#page-mapa").style.display = "block";
			}
			break;

		default:
			homepage.style.display = "block";
			break;
	}
} */
//#endregion
