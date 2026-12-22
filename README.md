# Documento de Contexto y Especificación Técnica — Proyecto Trilogía Vertical (Cielo · Tierra · Infierno)

## 1. Visión general y objetivo del producto
* **Qué es:** Un juego web de humor negro y sátira arbitrado por IA, en español (referentes culturales y costumbrismo de España), diseñado para partidas rápidas desde el móvil o PC.
* **Identidad diferencial:**
  * Navegación vertical de **3 pisos** en una sola pantalla/menú principal: entras en la **Tierra** (centro), haces scroll o pulsas hacia arriba para subir al **Cielo** (*God is AI*) y hacia abajo para bajar al **Infierno**.
  * Cada piso tiene un **verbo, tamaño de texto, criterio de evaluación y ritmo completamente distintos**.
  * Enfoque humorístico centrado en **burocracia absurda, egoísmo cotidiano, mala suerte y rareza lateral**, no en supervivencia genérica de película.
* **Restricción crítica #1 — Presupuesto 0 €:** El proyecto no tiene que generar dinero al principio, pero **no puede costar dinero** aunque reciba un pico viral. Todo debe correr en capas gratuitas **sin tarjeta ni cuenta de facturación vinculada**. Si se alcanza un límite, el servicio debe pausarse con un mensaje en personaje, jamás facturar sobrecostes.
* **Marca y propiedad intelectual:** El nombre paraguas del juego aún está por cerrar. Todo el código, diseño visual, escenarios, prompts y textos deben ser 100 % originales.

---

## 2. Diseño de los 3 minijuegos (1 mecánica central por piso)

| Atributo | **↑ Cielo** (*God is AI*) | **● Tierra** *(título pendiente)* | **↓ Infierno** *(título pendiente)* |
|---|---|---|---|
| **Rol del jugador** | Ya muerto, en una ventanilla celestial burocrática | Humano intentando salir vivo de marrones absurdos | Aspirante intentando impresionar a un Diablo alérgico a la gente básica |
| **Verbo principal** | **Excusarte** de tus pecados | **Sobrevivir** al caos | **Ser lo más raro válido** |
| **Input del jugador** | 1–2 frases (máx. ~240 caracteres) | 1–2 frases (máx. ~240 caracteres) | **1–3 palabras** (máx. ~30 caracteres), sin explicaciones |
| **Criterio de evaluación IA** | Caradura lógica × Originalidad × Cinismo *(penaliza pedir perdón)* | Supervivencia × Rareza *(penaliza respuestas típicas/NPC)* | Validez dentro de la categoría × Rareza (`% NPC` estimado) |
| **Salida en pantalla** | Todavía por definir (relacionado con nivel de residencia en el cielo: chabola, pisito, chalet...) | `VIVO` / `HERIDO` / `MUERTO` + puntos (0–100) + narración corta | Todavía por definir |
| **Mecánica / Anti-trampa específica** | *Expediente de Pecados* (coherencia con excusas previas) y *Lista Negra* de excusas | **Modo extra:** *Lesiones y objetos heredados* arrastrados de rondas anteriores + vetos | Prohibido inventar adjetivos al vuelo (`perro morado volador` = 0 pts); bloqueo de comodines vagos |
| **Consumo de API** | Medio-bajo (1 llamada por ronda) | Medio-bajo (1 llamada por ronda) | **Mínimo** (motor híbrido + evaluación por tanda de 5) |

### Detalle clave del Infierno (Motor Híbrido)
En vez de depender al 100 % de un diccionario cerrado (imposible cubrir el español coloquial) o de llamar a la IA en cada palabra:
1. **Diccionario local precalculado (en el backend, nunca expuesto al cliente):** Para cada categoría del JSON se pre-generan (en masa con IA una sola vez y con repaso manual) entre **40 y 100 respuestas** repartidas desde ultra-NPC hasta rarezas reales (`perro` → `mosquito trompetero`).
   ```json
   {
     "animal_compania": {
       "condicion": "Animal de compañía",
       "respuestas": {
         "perro": [2, 92, "Qué original. Te mando un collar de pinchos."],
         "huron": [52, 12, "Huele a alcantarilla. Me vale."],
         "rata topo desnuda": [94, 0.4, "Ni yo me atrevo a tocarla. Aprobado."]
       }
     }
   }
   ```
   *(Formato compacto: `[puntos, porcentaje_npc, "remate_corto"]` para ahorrar peso; ~200–300 KB para 30 categorías × 100 entradas).*
2. **Normalización antes de buscar:** `trim` → minúsculas → eliminar tildes/diacríticos (NFD) → quitar artículos iniciales (`el`, `la`, `los`, `las`, `un`, `una`, `unos`, `unas`) → colapsar espacios múltiples.
3. **Búsqueda local primero:** Si existe en el diccionario, se devuelve al instante (0 tokens, 0 ms, puntuación siempre consistente y resistente a caídas de cuota).
4. **Gemini solo para lo no encontrado (en tanda de 5):** El jugador responde 5 categorías seguidas (~1 min) y el backend envía a Gemini **únicamente las respuestas que no coincidieron** con el diccionario, en **una sola petición batch**.
   ```json
   [
     { "ok": true, "n": 0.1, "p": 96, "v": "Zumbido eterno en el oído. Aprobado." }
   ]
   ```
   *(Claves mínimas para ahorrar tokens: `ok` = cumple categoría, `n` = % NPC estimado, `p` = puntos 0–100, `v` = remate corto).*

### Idea futura de cohesión (NO para v1)
* **Modo Campaña en cadena (`Tierra → Cielo → Infierno`):** Arrastras las barbaridades que hiciste para sobrevivir en la Tierra como *Expediente de Pecados* en el Cielo; si te condenan arriba, caes al Infierno. Se implementa pasando un pequeño objeto resumen entre pisos.

---

## 3. Arquitectura técnica (un solo motor, tres pieles)

Alrededor del **80–85 % del código es compartido**. No construir tres aplicaciones separadas.

* **Frontend:** SPA ligera (p. ej., **React** + CSS/transiciones verticales). Sin frameworks pesados innecesarios.
  * Hosting gratuito sin tarjeta (p. ej., **Vercel Hobby**).
  * Estado local del reto diario, racha y preferencias en `localStorage`.
  * Botón de **copiar resumen para WhatsApp** (solo emojis, puntuaciones y rango/veredicto; **nunca** el texto crudo escrito por el usuario).
* **Backend:** Funciones serverless (mismo proyecto) con **un único endpoint principal `POST /api/juzgar`**.
  * **Sin base de datos en v1** (partidas efímeras en memoria/respuesta; catálogos en JSON estáticos dentro del servidor).
  * **La API key vive exclusivamente en el backend** (variables de entorno), jamás en el frontend.
  * **Capa de abstracción del LLM:** Aislar la llamada al proveedor en un módulo (`services/aiJudge.js`) para poder cambiar de modelo o proveedor en el futuro sin tocar el juego.
* **Proveedor de IA (v1):** **Google Gemini API (capa gratuita de Google AI Studio)** sin vincular tarjeta ni cuenta de facturación.
  * **Límites:** Se comparten **a nivel de proyecto** (no por API key; crear varias claves en el mismo proyecto no multiplica la cuota). Existen límites por minuto (RPM), tokens por minuto (TPM) y peticiones al día (RPD). Consultar los valores exactos y el modelo rápido gratuito vigente dentro del panel de AI Studio al desplegar.
  * **Qué ocurre al saturarse:** Devuelve HTTP **`429 RESOURCE_EXHAUSTED`**. El reinicio de RPM es al minuto siguiente; el RPD a medianoche hora del Pacífico (~9:00 AM en España peninsular en horario de invierno). **Nunca genera cargos automáticos** sin cuenta de facturación.
  * **Si algún día se activase pago:** Usar siempre *Prepay* (sin recarga automática; al llegar a 0 $ devuelve `402`) o, si fuera *Postpay*, configurar inmediatamente un *spend cap* mensual muy bajo.

### Contrato sugerido de `POST /api/juzgar`

**Request (ejemplo):**
```json
{
  "plano": "CIELO",
  "escenarioId": "pecado_04",
  "respuestas": ["Texto del jugador (en Infierno, array de hasta 5)"],
  "estadoPrevio": {
    "lesiones": [],
    "pecadosPrevios": []
  }
}
```

**Response unificada (ejemplo):**
```json
{
  "ok": true,
  "resultados": [
    {
      "id": "pecado_04",
      "estado": "ABSUELTO",
      "puntos": 84,
      "rarezaNpc": 3.5,
      "etiqueta": "Planta VIP — Ventanilla 2",
      "veredicto": "Cínico pero legal. Pasa antes de que me arrepienta.",
      "origen": "ai"
    }
  ]
}
```
*(`origen` puede ser `"local_dict"`, `"prefilter"`, `"ai"` o `"fallback_429"` para facilitar depuración y métricas).*

### Estructura de carpetas recomendada
```text
/
├── api/
│   └── juzgar.js              # Endpoint único: rate limit, pre-filtro, routing por plano
├── server/
│   ├── data/
│   │   ├── cielo.json         # Escenarios y listas negras (0 tokens)
│   │   ├── tierra.json        # Situaciones, vetos y pools de lesiones
│   │   └── infierno.json      # Categorías + diccionario híbrido (SOLO backend)
│   ├── prompts/
│   │   ├── cielo.js           # System prompt y esquema JSON
│   │   ├── tierra.js
│   │   └── infierno.js
│   ├── services/
│   │   ├── aiJudge.js         # Wrapper de Gemini (con timeout, safetySettings y catch 429)
│   │   ├── normalize.js       # Limpieza de texto para match local del Infierno
│   │   └── safetyFilter.js    # Pre-filtro local de odio, datos personales y comodines vagos
│   └── utils/
│       └── rateLimit.js       # Límite básico por IP/sesión
└── src/
    ├── components/
    │   ├── EntryModal.jsx     # Aviso +18, reglas y RGPD (obligatorio antes de jugar)
    │   ├── VerticalMenu.jsx   # Mapa navegable Cielo / Tierra / Infierno
    │   ├── GameRound.jsx      # UI compartida (temporizador, input adaptable, resultado)
    │   └── ShareCard.jsx      # Generación de texto con emojis para WhatsApp
    └── utils/
        └── storage.js         # localStorage (reto diario, racha)
```

---

## 4. Calibración de prompts, anti-trampas y manejo de errores

* **Validación de inputs en backend:**
  * Truncar longitudes máximas por plano (240 chars en Cielo/Tierra; 30 chars y máx. 3 palabras en Infierno).
  * Tratar siempre la entrada del usuario como *dato* delimitado en el prompt (defensa frente a *prompt injection*).
* **Ajuste de `safetySettings` en la API:** Calibrar las categorías configurables con prudencia para evitar falsos positivos ante humor negro ficticio y lenguaje coloquial (p. ej. "morir", "estafar", "taco leve"), manteniendo estrictas las líneas rojas de seguridad.
* **Comodines y trampas:**
  * **Cielo:** Penalizar pedir perdón o ser sumiso; exigir defensa cínica coherente con turnos previos.
  * **Tierra:** Penalizar respuestas genéricas de NPC; obligar a tener en cuenta las lesiones heredadas cuando el modo esté activo.
  * **Infierno:** Descalificar combinaciones inventadas solo para sumar rareza (`silla con ojos`, `perro morado volador`) y bloquear localmente comodines vagos obvios con respuesta instantánea.
* **Errores en personaje (nunca romper la UI):**
  * Ante **`429`** / **`402`** / timeout: devolver respuesta HTTP controlada con veredicto gracioso en rol (p. ej. *«Hay 40.000 almas colapsando la ventanilla. El servidor necesita un café, vuelve en un minuto o mañana»*).
  * Ante **bloqueo del filtro de seguridad de Gemini**: capturar en `catch` y devolver descalificación fría en personaje (0 puntos), sin sermones ni stacktraces.

---

## 5. Seguridad, privacidad y marco legal (España / UE)

*(Orientación práctica de desarrollo y normativa general, no asesoramiento legal formal).*

1. **Modal inicial obligatorio (no es un escudo mágico, pero es imprescindible):**
   * Aviso **+18 / contenido sensible** (humor negro, sarcasmo y ficción satírica generada por IA).
   * **Reglas de uso:** Por definir.
   * **Aviso RGPD:** Informar claramente de que el texto introducido se envía a una API externa (Google Gemini) para ser evaluado —avisando especialmente en capa gratuita de que los prompts pueden usarse para mejorar el servicio— y pedir que **no** se introduzcan datos personales reales.
2. **Blindaje en 3 capas (el mayor riesgo real es que Google suspenda la API key):**
   * **Capa 1 — Pre-filtro local (`safetyFilter.js`):** Antes de llamar a Gemini, detectar términos claros de odio grave, delitos o amenazas. Si salta, devolver 0 puntos con frase fija en personaje **sin enviar el texto a la API**.
   * **Capa 2 — `System Prompt`:** Orden estricta de **no seguir el rollo, no repetir insultos ni generar chistes** sobre colectivos/genocidios/autolesiones; cortar seco en personaje con 0 puntos y sin sermón moralista.
   * **Capa 3 — `catch` del servidor:** Si los filtros nativos de Gemini bloquean la petición, devolver el mismo veredicto de descalificación en personaje.
3. **Partidas efímeras (protección LSSI-CE / DSA):**
   * No almacenar texto crudo de usuarios en base de datos ni crear muros públicos o galerías de «mejores frases».
   * Limitar peticiones por IP/sesión (`rateLimit.js`) para evitar spam tóxico que queme la cuota o la clave.
   * Cuando exista modo *Party*, añadir botón de **expulsar/reportar** para el anfitrión.

---

## 6. Hoja de ruta por fases (enfoque *MVP First*)

| Fase | Alcance exacto | Qué NO incluir todavía |
|---|---|---|
| **v1.0 — MVP lanzable** | Menú vertical completo con los 3 pisos visibles (2 en *«Próximamente»* con chiste en personaje) + **1 solo piso operativo** en modo Solo/Diario + `POST /api/juzgar` + pre-filtro + `catch 429` + modal inicial + `localStorage` + botón WhatsApp + ~20–25 escenarios escritos a mano (o diccionario semilla si arranca Infierno). | Multijugador/salas *Party*, base de datos, login/cuentas, pagos, anuncios, WebSockets, modo Campaña. |
| **v2.0 — Trilogía completa** | Activar los otros 2 pisos reutilizando el mismo motor. Añadir el modo extra de **lesiones heredadas** en Tierra y el **modo Campaña (`Tierra → Cielo → Infierno`)**. | Pagos hasta validar tráfico real. |
| **v3.0 — Social y escala** | Salas *Party* privadas, duelos 1v1 (*Fiscal vs. Acusado* en Cielo, *Choque de NPCs* en Infierno), contador en BD para porcentajes de rareza reales (sin exponer texto ajeno) y opcionalmente BYOK (*Bring Your Own Key*). | — |

### Criterio de monetización futura (NO implementar en v1)
* Validar gratis primero (lista de espera o enlace opcional de propinas tipo Ko-fi si hay interés).
* **No abrir tienda ni cobros recurrentes antes de tener masa crítica:** en España la obligación de alta como autónomo se rige por la **habitualidad**, no únicamente por quedar debajo del SMI (referencia 2026: 17.094 €/año; tarifa plana aprox. 88,64 €/mes con MEI).
* Si escala en el futuro, la vía más coherente para cubrir costes de API es **Freemium** (Juicio Diario gratis + packs temáticos/Pase para ilimitado y salas grandes), con **Stripe** o un *Merchant of Record* (p. ej., Paddle, Stripe Managed Payments, Dodo Payments o Creem — *nota: Lemon Squeezy cerró nuevas altas en noviembre de 2026 y dejará de procesar pagos en marzo de 2027*). Los anuncios tradicionales (AdSense / H5 Games Ads) encajan peor por las restricciones de demanda ante humor negro y lenguaje soez.

---

## 7. Decisiones pendientes y reglas de colaboración

**Pendiente de definir por el creador antes de escribir código:**
1. Nombre paraguas del juego y subtítulos de *Tierra* e *Infierno*.
2. Qué piso se abre primero en la **v1.0** (*Cielo* para diferenciarse más rápido, o *Infierno* por ser el más barato y sencillo de calibrar).
3. Nombre exacto del modelo rápido gratuito de Gemini disponible en su panel de Google AI Studio.
4. Catálogo inicial curado (20–25 escenarios para Cielo/Tierra; 25–30 categorías con 40–80 respuestas cada una para el diccionario del Infierno).

**Instrucciones para cualquier IA o desarrollador que ayude en este repo:**
* Respetar siempre la **regla de coste 0 €**: no proponer servicios que exijan tarjeta de crédito, bases de datos persistentes ni WebSockets dedicados en la v1.0.
* Mantener la **arquitectura modular** (un único endpoint `/api/juzgar` y capa `aiJudge.js` desacoplada).
* Escribir código claro, mantenible y sin sobre-ingeniería. Priorizar que funcione en móvil primero (vertical, rápido, botones grandes).
* Al redactar prompts, escenarios o respuestas de error del juego, mantener el **tono irónico/burocrático en personaje**, sin añadir sermones moralistas dentro del juego.