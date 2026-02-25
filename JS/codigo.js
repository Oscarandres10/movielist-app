const ruteo = document.querySelector("#ruteo");
const menu = document.querySelector("#menu");
const homepage = document.querySelector("#page-home");

let categoriasGlobal = [];
let peliculasGlobal = [];
let urlBase = "https://movielist.develotion.com";
//let urlBaseRestCountries = "https://restcountries.com/v3.1/name/";
let token = localStorage.getItem("token");
let map;
inicio();

function inicio() {
	if (localStorage.getItem("token") != null && localStorage.getItem("token") != "") {
		setTimeout(() => {
			//ruteo.push("/pelicula"); //Si quiero que me redireccione a pelicula al iniciar, descomento esta linea y comento la de abajo
			ruteo.push("/");
		}, 50);
	}
}

agregarEvento();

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
				//Aqui voy a guardar el token
				localStorage.setItem("token", data.token);
				localStorage.setItem("usuario", JSON.stringify(usuario));
				ruteo.push("/"); //Aqui redirecciono el login a el apartado de pelicula
			} else {
				mostrarMensaje(data.mensaje || "Usuario o contraseña incorrectos");
				//SI TIRA ERROR 409 esta correcto, funciona así la API.!!!
			}
		} else {
			mostrarMensaje("Datos incorrectos");
		}
	} catch (error) {
		mostrarMensaje("Error!!!!");
	}
}

/*EL REGISTRO CASI IGUAL QUE EL LOGIN,  */

async function registro() {
	try {
		let usuario = document.querySelector("#txtRegUsuario").value;
		let password = document.querySelector("#txtRegPassword").value;
		let pais = document.querySelector("#slcPais").value;
		console.log(`pais: ${pais}`);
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
				localStorage.setItem("usuario", JSON.stringify(usuario));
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
		mostrarMensaje("Error al registrar usuario");
	}
}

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
		let miToken = localStorage.getItem("token");

		let response = await fetch(`${urlBase}/categorias`, {
			method: "GET",
			headers: {
				Authorization: `Bearer ${miToken}`,
			},
		});

		let data = await response.json();
		//console.log(data);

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
	
	//contenedor.innerHTML = "";
	//peliculasGlobal = [];   // Esto es para testing cuando viene sin peliculas.
	mostrarCat.innerHTML += `<h2 class="ion-text-center">Películas por Categoría</h2>`;
	if (peliculasGlobal.length === 0) {
		mostrarCat.innerHTML += "<p class='ion-text-center '>No hay películas registradas</p>";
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
			mostrarCat.innerHTML += `<p class='ion-text-center'>${categoria.emoji} ${categoria.nombre}: ${cantidad}</p>`;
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

		mostrarPor.innerHTML += `
			<h2 class="ion-text-center">Porcentaje por Edad</h2>
			<p class='ion-text-center'>Aptas +12: ${porcentajeMayores}%</p>
			<p class='ion-text-center'>Menores de 12: ${porcentajeResto}%</p>
		`;
	}
	//contenedor.innerHTML = htmlCategorias + htmlPorcentajes;
}

/* function cargarEstadisticas() {
	let contenedor = document.querySelector("#page-estadistica ion-content");
	contenedor.innerHTML = "";

	if (peliculasGlobal.length === 0) {
		contenedor.innerHTML = "<p>No hay películas registradas</p>";
		return;
	} */
	/*//////////////////////////////////
										B) Cantidad por Caategoria
								///////////////////////////////////*/

	/* let htmlCategorias = "<h2>Películas por Categoría</h2>";

	for (let categoria of categoriasGlobal) {
		let cantidad = 0;
		for (let pelicula of peliculasGlobal) {
			if (pelicula.idCategoria == categoria.id) {
				cantidad++;
			}
		}
		htmlCategorias += `<p>${categoria.emoji} ${categoria.nombre}: ${cantidad}</p>`;
	} */

	/*//////////////////////////////////
										B) Porcentaje +12
								//////////////////////////////////*/

	/* let total = peliculasGlobal.length;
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
	} */

	/* let porcentajeMayores = ((mayores12 * 100) / total).toFixed(2);
	let porcentajeResto = (100 - porcentajeMayores).toFixed(2);

	let htmlPorcentajes = `
		<h2>Porcentaje por Edad</h2>
		<p>Aptas +12: ${porcentajeMayores}%</p>
		<p>Menores de 12: ${porcentajeResto}%</p>
	`;

	contenedor.innerHTML = htmlCategorias + htmlPorcentajes;
} */

async function agregarPelicula() {
	let categoria = document.querySelector("#slcCategoria").value;
	let nombre = document.querySelector("#txtNombrePelicula").value;
	let fecha = document.querySelector("#txtFecha").value;
	let comentario = document.querySelector("#txtComentario").value;

	if (!categoria || !nombre || !fecha || !comentario) {
		mostrarMensaje("Revisar que todos los campos esten completos.");
		return;
	}

	if (!validarNombre(nombre)) {
		mostrarMensaje("El nombre debe tener al menos 3 caracteres.");
		return;
	}

	if (!validarComentario(comentario)) {
		mostrarMensaje("El comentario debe tener al menos 3 caracteres.");
		return;
	}

	if (!validarCategoria(categoria)) {
		mostrarMensaje("La categoría seleccionada no es válida.");
		return;
	}

	if (!validarFecha(fecha)) {
		mostrarMensaje("La fecha no puede ser futura.");
		return;
	}

	//Voy a guardar la fecha de hoy y la seleccionada para compararla.
	let hoy = new Date();
	let fechaSeleccionada = new Date(fecha);

	if (fechaSeleccionada > hoy) {
		mostrarMensaje("La fecha no puede ser futura");
		return;
	}
	//Pasando las validaciones de campos y fecha ya podemos hacer el try/catch
	try {
		let token = localStorage.getItem("token");

		//Aqui voy a Enviar el comentario al GenAI
		let responseIA = await fetch(`${urlBase}/genai`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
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
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				idCategoria: categoria,
				nombre: nombre,
				fecha: fecha,
				/*comentario: comentario 
				la letra habla de que el Comentario "No Forma aprte del registro."*/
			}),
		});

		let data = await response.json();

		if (response.ok) {
			mostrarMensaje("Película agregada correctamente");
			ruteo.push("/pelicula");
		} else {
			mostrarMensaje(data.mensaje || "Error al agregar");
		}
	} catch (error) {
		mostrarMensaje("Error de conexión");
	}
}

function navegar(evt) {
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
				obtenerPeliculas();
			}
			break;

		case "/estadistica":
			if (!token && !usuario) {
				mostrarMensaje("Para ver las Estadisticas debes estar logueado. Redirigiendo a Login");
				ruteo.push("/login"); // Redirigiendo a Login Page.
			} else {
				document.querySelector("#page-estadistica").style.display = "block";
				cargarCategorias(); // 🔥 necesario
				obtenerPeliculas(); // 🔥 necesario

				setTimeout(() => {
					cargarEstadisticas();
				}, 300);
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
}

async function obtenerPeliculas() {
	try {
		let token = localStorage.getItem("token");

		let response = await fetch(`${urlBase}/peliculas`, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		let data = await response.json();

		if (response.ok) {
			peliculasGlobal = data.peliculas;
			mostrarListado(peliculasGlobal);
		} else {
			mostrarMensaje(data.mensaje);
		}
	} catch (error) {
		mostrarMensaje("Error al obtener películas");
	}
}

async function mostrarListado(peliculas) {
	let contenedor = document.querySelector("#contenedorPeliculas");
	contenedor.innerHTML = "";

	if (peliculas.length === 0) {
		contenedor.innerHTML = "<p>No hay películas para mostrar.</p>";
	} else {
		for (let p of peliculas) {
			contenedor.innerHTML += `
            <ion-card>
                <ion-card-header>
                    <ion-card-title>${p.nombre}</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                    Fecha de Estreno: ${p.fechaEstreno}<br>
                    Categoria: ${await mostrarEmoji(p.idCategoria)}<br>
                </ion-card-content>
                <ion-button expand="block" color="danger" class="eliminarPeli" data-id="${p.id}">
                    Eliminar
                </ion-button>
            </ion-card>
        `;
		}
		let losBotones = contenedor.querySelectorAll(".eliminarPeli");

		for (let btn of losBotones) {
			btn.addEventListener("click", () => {
				eliminarPelicula(btn.getAttribute("data-id"));
			});
		}
	}
}

async function eliminarPelicula(id) {
	try {
		let token = localStorage.getItem("token");

		let response = await fetch(`${urlBase}/peliculas/${id}`, {
			method: "DELETE",
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		let data = await response.json();

		if (response.ok) {
			mostrarMensaje("Película eliminada correctamente");
			obtenerPeliculas();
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

//Quiero que al hacer logout, me limpie el local storage y me pushee al login
function logout() {
	let token = localStorage.getItem("token");
	if (!token) {
		console.log("test");
		mostrarMensaje("Usuario no logueado");
	} else {
		//Borramos los datos de la sesion
		localStorage.removeItem("token");
		localStorage.removeItem("usuario");
		//La lista de pelicula la limpiamos y vaciamos el contoenedor de peliculas
		peliculasGlobal = [];
		document.querySelector("#contenedorPeliculas").innerHTML = "";

		ocultarPaginas();
		homepage.style.display = "block"; // Tenemos que mostrar la Pagina Principal, porque hacemos logout y ocultamos todo.
		//Y nos vamos a la Pagina Principal
		mostrarMensaje("Logout exitoso");
		ruteo.push("/");
	}
}

/*FUNCIONES GENERICAS*/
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

let toast;
async function mostrarMensaje(mensaje) {
	// Agrego if Para borrar Multiples mensages que se muestran si se hacen mensages antes del tiempo.

	if (toast) {
		await toast.dismiss();
	}

	toast = await document.createElement("ion-toast");

	toast.duration = 1500;
	toast.message = mensaje;
	toast.position = "top";

	document.body.append(toast);
	await toast.present();
}

async function mostrarEmoji(codigo) {
	try {
		let token = localStorage.getItem("token");

		let response = await fetch(`${urlBase}/categorias`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		let data = await response.json();

		if (response.ok) {
			if (data.categorias.length > 0) {
				let catBuscada = false;
				let x = 0;
				while (x < data.categorias.length && !catBuscada) {
					if (data.categorias[x].id === codigo) {
						catBuscada = true;
						return data.categorias[x].nombre + " " + data.categorias[x].emoji;
					}
					x++;
				}
			} else {
				return "NO hay Categorias disponibles";
			}
		} else {
			console.log("ERROR");
		}
	} catch (error) {
		mostrarMensaje("Error catch");
	}
}

// . Mapa de usuarios por país: se deberán mostrar en un mapa 10 markers, cada uno
// con un tooltip que muestre la cantidad de personas registradas en la aplicación que
// son de ese país

// America del Sur
//Latitude: -15.0
//Longitude: -60.0

async function mostrarMapa() {
	map = L.map("map").setView([-15, -60], 3);
	L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
		maxZoom: 19,
		attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
	}).addTo(map);
	let paises = await obtenerPaises();

	for (let i = 0; i < paises.length; i++) {
		let latitud = paises[i].latitud;
		let longitud = paises[i].longitud;

		let usuarios = await obtenerUsuariosPorPais(paises[i].id);

		L.marker([latitud, longitud])
			.addTo(map)
			.bindPopup(`<strong>${paises[i].nombre}</strong><br>Cantidad de usuarios: ${usuarios}`)
			.openPopup();
	}
}

async function obtenerPaises() {
	try {
		let response = await fetch(`${urlBase}/paises`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
		});
		let data = await response.json();
		if (response.ok) {
			return data.paises;
		} else {
			//console.log("ERROR ACA?");
			return "NO hay paises disponibles";
		}
	} catch (error) {
		mostrarMensaje(error.message); // oh poner algo nuestro.
	}
}

async function obtenerUsuariosPorPais(id) {
	try {
		let response = await fetch(`${urlBase}/usuariosPorPais/${id}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
		});
		let data = await response.json();
		if (response.ok) {
			return data.paises[0].cantidadDeUsuarios;
		} else {
			return "NO hay paises disponibles";
		}
	} catch (error) {
		mostrarMensaje("Error al obtener paises de usuarios");
	}
}

// #region VALIDACIONES
function validarNombre(nombre) {
	if (!nombre || nombre.trim().length < 3) {
		return false;
	}
	return true;
}
function validarComentario(comentario) {
	if (!comentario || comentario.trim().length < 3) {
		return false;
	}
	return true;
}
function validarCategoria(idCategoria) {
	for (let c of categoriasGlobal) {
		if (c.id == idCategoria) {
			return true;
		}
	}
	return false;
}
function validarFecha(fecha) {
	let hoy = new Date();
	let fechaSeleccionada = new Date(fecha);

	if (fechaSeleccionada > hoy) {
		return false;
	}
	return true;
}
