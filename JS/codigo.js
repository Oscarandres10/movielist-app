const ruteo = document.querySelector("#ruteo");
const menu = document.querySelector("#menu");

let peliculasGlobal = [];
let urlBase = "https://movielist.develotion.com";
let token = localStorage.getItem("token")






inicio();

function inicio(){
    if(localStorage.getItem("token")!=null && localStorage.getItem("token")!=""){
        setTimeout(() => {
            ruteo.push("/pelicula");
        }, 50);
    }
}

agregarEvento();

function agregarEvento(){
    ruteo.addEventListener("ionRouteWillChange", navegar);
    document.querySelector("#btnLogin").addEventListener("click", login);
    document.querySelector("#btnRegistro").addEventListener("click", registro);
    document.querySelector("#btnAgregarPelicula").addEventListener("click", agregarPelicula);
    document.querySelector("#slcFiltro").addEventListener("ionChange", filtrarPeliculas);
}

function cerrarMenu(){
    menu.close();
}

async function login(){
    try {
    let usuario = document.querySelector("#txtNombreUsuario").value;
    let password = document.querySelector("#txtPassword").value;

    if(usuario && password){

        let response = await fetch(`${urlBase}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json" //Aqui va Application/json? o authorization
            },
            body: JSON.stringify({
                usuario: usuario,
                password: password
            })
        });

        let data = await response.json();

        if(response.ok){
            //Aqui voy a guardar el token
            localStorage.setItem("token", data.token);
            localStorage.setItem("usuario", JSON.stringify(data.usuario));
            ruteo.push("/pelicula");//Aqui redirecciono el login a el apartado de pelicula
        } else {
            mostrarMensaje(data.mensaje || "Usuario o contraseña incorrectos");
            //SI TIRA ERROR 409 esta correcto, funciona así la API.!!!
        }
        } else {
            mostrarMensaje("Datos incorrectos");
        }
    } catch(error){
        mostrarMensaje("Error!!!!")
    }
}


/*EL REGISTRO CASI IGUAL QUE EL LOGIN,  */

async function registro(){
    try{
        let usuario = document.querySelector("#txtRegUsuario").value;
        let password = document.querySelector("#txtRegPassword").value;
        let pais = document.querySelector("#slcPais").value;

        if(usuario && password && pais){

            let response = await fetch(`${urlBase}/usuarios`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    usuario: usuario,
                    password: password,
                    pais: pais
                })
            });

            let data = await response.json();

            if(response.ok){
                localStorage.setItem("token", data.token);
                localStorage.setItem("usuario", JSON.stringify(data.usuario));
                ruteo.push("/pelicula");
            }else{
                mostrarMensaje(data.error);
            }

        }else{
            mostrarMensaje("Verifique los campos nuevamente");
        }

    }catch(error){
        mostrarMensaje("Error!!!!");
    }
}

function mostrarCategorias(categorias) {
    const select = document.getElementById("slcCategoria");

    select.innerHTML = "";

    for (let cat of categorias) {
        if (cat.estado === "Activo") {
            select.innerHTML += `
                <option value="${cat.id}">
                    ${cat.emoji} ${cat.nombre}
                </option>
            `;//Cumplo con el id, el emoji y el nombre!
        }
    };
}



/*Funcion para cargar los Paises en el REGISTRO, para crear el select */
async function cargarPaises(){
    let response = await fetch(`${urlBase}/paises`);
    let data = await response.json();

    let select = document.querySelector("#slcPais");
    select.innerHTML = "";

    for (let p of data.paises) {
        let option = document.createElement("ion-select-option");
        option.value = p.id;
        option.textContent = p.nombre;
        select.appendChild(option);
    };
}


async function cargarCategorias() {
    try {

        let miToken = localStorage.getItem("token");

        let response = await fetch(`${urlBase}/categorias`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${miToken}`
            }
        });

        let data = await response.json();
        console.log(data);

        if (response.ok) {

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






async function agregarPelicula(){
    let categoria = document.querySelector("#slcCategoria").value;
    let nombre = document.querySelector("#txtNombrePelicula").value;
    let fecha = document.querySelector("#txtFecha").value;
    let comentario = document.querySelector("#txtComentario").value;

    if(!categoria || !nombre || !fecha || !comentario){
        mostrarMensaje("Revisar que todos los campos esten completos.");
        return;
    }

    //Voy a guardar la fecha de hoy y la seleccionada para compararla.
    let hoy = new Date();
    let fechaSeleccionada = new Date(fecha);

    if(fechaSeleccionada > hoy){
        mostrarMensaje("La fecha no puede ser futura");
        return;
    }
    //Pasando las validaciones de campos y fecha ya podemos hacer el try/catch
    try{
        let token = localStorage.getItem("token");

        let response = await fetch(`${urlBase}/peliculas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                idCategoria: categoria,
                nombre: nombre,
                fecha: fecha,
                comentario: comentario
            })
        });

        let data = await response.json();

        
        if(response.ok){
            mostrarMensaje("Película agregada correctamente");
            ruteo.push("/pelicula");
        } else {
            mostrarMensaje(data.mensaje || "Error al agregar");
        }

    }catch(error){
        mostrarMensaje("Error de conexión");
    }
}




function navegar(evt) {

    let paginaDestino = evt.detail.to;  // 🔹 PRIMERO ESTO
    let token = localStorage.getItem("token");

    // 🔐 Protección de rutas
    if(!token && paginaDestino != "/login" && paginaDestino != "/registro"){
        ruteo.push("/login");
        return;
    }

    ocultarPaginas();

    switch (paginaDestino) {
        case "/":
            document.querySelector("#page-home").style.display = "block";
        break;

        case "/registro":
            document.querySelector("#page-registro").style.display = "block";
            cargarPaises();
        break;

        case "/agregarPelicula":
            document.querySelector("#page-agregarPelicula").style.display = "block";
            cargarCategorias();
        break;

        case "/pelicula":
            document.querySelector("#page-pelicula").style.display = "block";
            obtenerPeliculas();
        break;

        case "/estadistica":
            document.querySelector("#page-estadistica").style.display = "block";
        break;

        case "/mapa":
            setTimeout(() => {
                mostrarMapa();
            }, 50);
            document.querySelector("#page-mapa").style.display = "block";
        break;

        default:
            document.querySelector("#page-login").style.display = "block";
        break;
    }
}


async function obtenerPeliculas(){
    try{
        let token = localStorage.getItem("token");

        let response = await fetch(`${urlBase}/peliculas`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        let data = await response.json();

        if(response.ok){
            peliculasGlobal = data.peliculas;
            mostrarListado(peliculasGlobal);
        } else {
            mostrarMensaje(data.mensaje);
        }

    }catch(error){
        mostrarMensaje("Error al obtener películas");
    }
}

function mostrarListado(peliculas){
    let contenedor = document.querySelector("#contenedorPeliculas");
    contenedor.innerHTML = "";

    if(peliculas.length === 0){
        contenedor.innerHTML = "<p>No hay películas para mostrar.</p>";
        return;
    }

    for(let p of peliculas){
        contenedor.innerHTML += `
            <ion-card>
                <ion-card-header>
                    <ion-card-title>${p.nombre}</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                    Fecha: ${p.fecha}<br>
                    Comentario: ${p.comentario}
                </ion-card-content>
                <ion-button expand="block" color="danger" onclick="eliminarPelicula(${p.id})">
                    Eliminar
                </ion-button>
            </ion-card>
        `;
    }
}

async function eliminarPelicula(id){
    try{
        let token = localStorage.getItem("token");

        let response = await fetch(`${urlBase}/peliculas?idPelicula=${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        let data = await response.json();

        if(response.ok){
            mostrarMensaje("Película eliminada correctamente");
            obtenerPeliculas();
        } else {
            mostrarMensaje(data.mensaje);
        }

    }catch(error){
        mostrarMensaje("Error al eliminar película");
    }
}

function filtrarPeliculas(){
    let filtro = document.querySelector("#slcFiltro").value;
    let hoy = new Date();

    let filtradas = peliculasGlobal;

    if(filtro === "semana"){
        filtradas = peliculasGlobal.filter(p => {
            let fecha = new Date(p.fecha);
            let diffDias = (hoy - fecha) / (1000 * 60 * 60 * 24);
            return diffDias <= 7;
        });
    }

    if(filtro === "mes"){
        filtradas = peliculasGlobal.filter(p => {
            let fecha = new Date(p.fecha);
            let diffDias = (hoy - fecha) / (1000 * 60 * 60 * 24);
            return diffDias <= 30;
        });
    }

    mostrarListado(filtradas);
}

//Quiero que al hacer logout, me limpie el local storage y me pushee al login
function logout() {
    //Borramos los datos de la sesion
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    //Y nos vamos al loginn
    ruteo.push("/login");
}


/*FUNCIONES GENERICAS*/
function ocultarPaginas() {
    let paginas = document.querySelectorAll(".ion-page");
    for (let i = 1; i < paginas.length; i++) {
        paginas[i].style.display = "none";
    }
}

function mostrarMensaje(mensaje) {
    let toast = document.createElement("ion-toast");
    toast.duration = 1500;
    toast.message = mensaje;
    toast.position = "bottom";
    document.body.append(toast);
    toast.present();
}