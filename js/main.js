import { iniciarEnrutador } from "./enrutador.js";
import { crearNav, enlaces } from "./nav.js";
import { pintarCuenta } from "./sesion.js";

crearNav(enlaces);
pintarCuenta();
iniciarEnrutador();
