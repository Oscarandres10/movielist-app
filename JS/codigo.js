document.querySelector("#registerForm").addEventListener("submit", RegistarUsuario);

function RegistarUsuario() {
	let usuario = "Oscar"; //document.querySelector("#usuario").value;
	let contrasenia = "Oscar1234"; //document.querySelector("#contrasenia").value;
	let pais = "Uruguay"; //document.querySelector("#pais").value;
	if (usuario && contrasenia && pais) {
		alert("Registro exitoso");
	} else {
		alert("Registro fallido");
	}
}
