#!/usr/bin/env bash
# bash pruebas/todas.sh : arma las demos y corre todas las pruebas a la vez. Falla si falla una.
# La fecha va fija para que el resultado no dependa del día en que se corran.
set -u
cd "$(dirname "$0")/.."
salida=$(mktemp -d); mala=0
node pruebas/armar-demo.js 2026-12-28 demo-pruebas.html && node pruebas/armar-demo.js 2027-01-03 demo-3-enero.html || exit 1
export DEMO=demo-pruebas.html
declare -A id
PARTE=servidor node pruebas/probar.js >"$salida/servidor" 2>&1 & id[servidor]=$!
PARTE=pantalla node pruebas/probar.js "$salida" >"$salida/pantalla" 2>&1 & id[pantalla]=$!
node pruebas/informes.js "$salida" >"$salida/informes" 2>&1 & id[informes]=$!
node pruebas/dia-servicio.js "$salida" >"$salida/dia-servicio" 2>&1 & id[dia-servicio]=$!
node pruebas/celulares.js >"$salida/celulares" 2>&1 & id[celulares]=$!
node pruebas/entrar.js "${FOTOS:-$salida}" >"$salida/entrar" 2>&1 & id[entrar]=$!
node pruebas/clave.js >"$salida/clave" 2>&1 & id[clave]=$!
node pruebas/rapidez.js >"$salida/rapidez" 2>&1 & id[rapidez]=$!
node pruebas/apariencia.js "$salida" >"$salida/apariencia" 2>&1 & id[apariencia]=$!
node pruebas/mes.js "${FOTOS:-$salida}" >"$salida/mes" 2>&1 & id[mes]=$!
node pruebas/registro.js "${FOTOS:-$salida}" >"$salida/registro" 2>&1 & id[registro]=$!
node pruebas/grupos.js "${FOTOS:-$salida}" >"$salida/grupos" 2>&1 & id[grupos]=$!
node pruebas/eliminar.js "${FOTOS:-$salida}" >"$salida/eliminar" 2>&1 & id[eliminar]=$!
node pruebas/listado.js "${FOTOS:-$salida}" >"$salida/listado" 2>&1 & id[listado]=$!
node pruebas/version.js "${FOTOS:-$salida}" >"$salida/version" 2>&1 & id[version]=$!
node pruebas/saludo.js "${FOTOS:-$salida}" >"$salida/saludo" 2>&1 & id[saludo]=$!
node pruebas/asistente.js "${FOTOS:-$salida}" >"$salida/asistente" 2>&1 & id[asistente]=$!
node pruebas/horarios.js "${FOTOS:-$salida}" >"$salida/horarios" 2>&1 & id[horarios]=$!
node pruebas/entrega.js "${FOTOS:-$salida}" >"$salida/entrega" 2>&1 & id[entrega]=$!
node pruebas/material.js "${FOTOS:-$salida}" >"$salida/material" 2>&1 & id[material]=$!
node pruebas/clases.js "${FOTOS:-$salida}" >"$salida/clases" 2>&1 & id[clases]=$!
node pruebas/inscribir.js "${FOTOS:-$salida}" >"$salida/inscribir" 2>&1 & id[inscribir]=$!
node pruebas/coordina.js "${FOTOS:-$salida}" >"$salida/coordina" 2>&1 & id[coordina]=$!
node pruebas/coordinador.js "${FOTOS:-$salida}" >"$salida/coordinador" 2>&1 & id[coordinador]=$!
node pruebas/cumplieron.js "${FOTOS:-$salida}" >"$salida/cumplieron" 2>&1 & id[cumplieron]=$!
node pruebas/historial.js "${FOTOS:-$salida}" >"$salida/historial" 2>&1 & id[historial]=$!
for n in "${!id[@]}"; do if wait "${id[$n]}"; then echo "bien: $n"; else echo "FALLA: $n"; tail -40 "$salida/$n"; mala=1; fi; done
exit $mala
