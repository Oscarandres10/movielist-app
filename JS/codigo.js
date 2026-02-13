const ruteo = document.querySelector("#ruteo");
const menu = document.querySelector("#menu");

let urlBase = "https://movielist.develotion.com";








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
}

function cerrarMenu(){
    menu.close();
}

async function login(){
    try {
    let usuario = document.querySelector("#txtNombreUsuario").value;
    let password = document.querySelector("#txtPassword").value;

    if(usuario && password){

        let response = await fetch(`${urlBase}/login.php`, {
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
        }else {
            mostrarMensaje(respuestaJson.error);
        }
        } else {
            mostrarMensaje("Datos incorrectos");
        }
    } catch(error){}
}


function navegar(evt) {
    let paginaDestino = evt.detail.to;
    /*Ver el JSON para darle el ruteo de paginaDestino correcto */
    ocultarPaginas();
    switch (paginaDestino) {
        case "/":
            document.querySelector("#page-home").style.display = "block";
        break;
        case "/registro":
            document.querySelector("#page-registro").style.display = "block";
        break;
        case "/agregarPelicula":
            document.querySelector("#page-agregarPelicula").style.display = "block";
        break;
        case "/pelicula":
            //    obtenerPeliculas();
            document.querySelector("#page-pelicula").style.display = "block";
        break;
        case "/estadistica":
            document.querySelector("#page-estadistica").style.display = "block";
        break;
        case "/mapa":
            setTimeout(() => {
                mostrarMapa();
            }, 50);
            document.querySelector("#page-map").style.display = "block";
        break;
        default:
            document.querySelector("#page-login").style.display = "block";
        break;
    }
}

function obtenerPeliculas(){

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