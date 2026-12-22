# Historias de Usuario — Proyecto Trilogía Vertical (Cielo · Tierra · Infierno)

Organizadas por épicas y priorizadas según la hoja de ruta (`v1.0 MVP` → `v2.0 Trilogía` → `v3.0 Social`).

---

## Épica 1: Acceso, Navegación y Experiencia Base (v1.0)

* **HU-01 — Aceptar aviso inicial y privacidad**
  * **Como** nuevo jugador,
  * **Quiero** ver un modal claro al entrar con el aviso `+18`, las reglas de uso y la nota de RGPD sobre el envío de texto a Google Gemini,
  * **Para** entender el tono del juego y saber qué no debo escribir antes de empezar a jugar.
  * *Criterios de aceptación:* No se puede acceder a ningún piso sin pulsar aceptar; la aceptación se recuerda en `localStorage` para no repetirlo en cada recarga.

* **HU-02 — Navegar verticalmente por los 3 pisos**
  * **Como** jugador en móvil o PC,
  * **Quiero** entrar en la pantalla central (**Tierra**) y poder subir al **Cielo** o bajar al **Infierno** con scroll o botones grandes,
  * **Para** descubrir de un vistazo la identidad completa del juego sin menús complejos.
  * *Criterios de aceptación:* En la v1.0 los pisos no activos se muestran claramente con un estado de *"Próximamente"* en tono de humor.

* **HU-03 — Guardar mi progreso y racha local**
  * **Como** jugador recurrente,
  * **Quiero** que mi navegador recuerde si ya jugué el reto diario y mi racha actual sin tener que crear una cuenta,
  * **Para** jugar rápido desde el móvil manteniendo mi pique diario.
  * *Criterios de aceptación:* Persistencia en `localStorage`; cero login obligatorio.

* **HU-04 — Compartir mi resultado sin exponer mis frases**
  * **Como** jugador que acaba una partida,
  * **Quiero** pulsar un botón para copiar un resumen con emojis, puntuación y veredicto/rango,
  * **Para** picar a mis amigos sin revelar el texto concreto que escribí.

---

## Épica 2: Minijuego ↑ Cielo (*God is AI*)

* **HU-05 — Defender un pecado en ventanilla celestial**
  * **Como** jugador del Cielo,
  * **Quiero** leer un pecado absurdo y escribir una excusa en 1–2 frases (máx. 240 caracteres) antes de que acabe el temporizador,
  * **Para** convencer a un juez burocrático de que merezco pasar.

* **HU-06 — Recibir veredicto cínico y nivel de residencia**
  * **Como** jugador del Cielo,
  * **Quiero** recibir una puntuación de `0–100`, un estado (`ABSUELTO`, `PRÓRROGA` o `CONDENADO`), un nivel de residencia celestial (*chabola, pisito, chalet...*) y una frase ácida,
  * **Para** reírme con la reacción de la IA y picarme a mejorar mi caradura.

* **HU-07 — Penalización por pedir perdón**
  * **Como** jugador que intenta jugar "bien" y disculparse,
  * **Quiero** que el juez me castigue si me pongo sumiso o pido perdón,
  * **Para** entender rápido que el juego premia el cinismo ingenioso.

---

## Épica 3: Minijuego ● Tierra (Supervivencia)

* **HU-08 — Sobrevivir a una situación absurda**
  * **Como** jugador de la Tierra,
  * **Quiero** escribir un plan de acción corto (1–2 frases) frente a un peligro cotidiano o disparatado,
  * **Para** saber si salgo `VIVO`, `HERIDO` o `MUERTO` y qué puntuación saco.

* **HU-09 — Arrastrar lesiones heredadas (Modo extra — v2.0)**
  * **Como** jugador veterano de la Tierra,
  * **Quiero** activar un modo donde las lesiones u objetos de la ronda anterior sigan afectándome en la siguiente,
  * **Para** que cada partida sea una cadena de desastres cada vez más divertida.

---

## Épica 4: Minijuego ↓ Infierno (Motor Híbrido)

* **HU-10 — Jugar una tanda rápida de 5 categorías**
  * **Como** jugador del Infierno,
  * **Quiero** responder 5 categorías cortas seguidas usando solo `1–3` palabras en cada una,
  * **Para** completar una partida en menos de un minuto con ritmo ágil.

* **HU-11 — Obtener puntuación instantánea en respuestas conocidas**
  * **Como** jugador que escribe una palabra común o ya registrada (con o sin tildes/artículos),
  * **Quiero** recibir la nota, el `% NPC` y el remate del Diablo al instante sin esperar a la IA,
  * **Para** disfrutar de una experiencia rápida y consistente.

* **HU-12 — Premiar rarezas reales y frenar trampas**
  * **Como** jugador creativo que pone una marcianada real (ej. `mosquito trompetero`),
  * **Quiero** que la IA la valide y me dé una puntuación altísima, pero que invalide inventos forzados (ej. `perro morado volador`),
  * **Para** que el juego sea justo y gracioso.

---

## Épica 5: Robustez, Seguridad y Coste 0 € (Técnicas)

* **HU-13 — Seguir viendo una respuesta divertida si se agota la cuota (`429`)**
  * **Como** jugador en un pico de tráfico,
  * **Quiero** ver un mensaje en personaje explicando que la ventanilla está saturada en lugar de un error técnico en blanco,
  * **Para** mantener la inmersión aunque el servidor gratuito haya llegado al límite.

* **HU-14 — Bloquear contenido tóxico antes de gastar cuota**
  * **Como** creador del proyecto,
  * **Quiero** que el pre-filtro local descarte odio grave o spam obvio sin llamar a Gemini,
  * **Para** proteger mi clave gratuita y evitar suspensiones de cuenta.

* **HU-15 — Evaluar en batch las respuestas del Infierno**
  * **Como** creador del proyecto,
  * **Quiero** que el backend envíe a Gemini solo las respuestas del Infierno que no estén en `infierno.json` y en una sola petición por tanda,
  * **Para** multiplicar las partidas diarias soportadas por la capa gratuita.