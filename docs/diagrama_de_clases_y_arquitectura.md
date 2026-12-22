# Diagrama de Clases — Proyecto Trilogía Vertical (Cielo · Tierra · Infierno)

Este documento modela la estructura orientada a objetos y servicios de `src/main/js/`, los contratos compartidos (`model/`) y el punto de entrada `api/juzgar.js`, pensado para ser implementado en JavaScript/TypeScript moderno sin sobre-ingeniería.

## Diagrama(s) UML

### Diagrama de Dominio/Diseño (Versión actual)

```mermaid
classDiagram
    %% === ENUMERACIONES ===
    class Plano {
        <<enumeration>>
        CIELO
        TIERRA
        INFIERNO
    }

    class EstadoResultado {
        <<enumeration>>
        ABSUELTO
        PRORROGA
        CONDENADO
        VIVO
        HERIDO
        MUERTO
        VALIDO
        NO_CUELA
    }

    class OrigenEvaluacion {
        <<enumeration>>
        LOCAL_DICT
        PREFILTER
        AI
        FALLBACK_429
        FALLBACK_SAFETY
    }

    %% === MODELOS / DTOs (src/main/js/model/) ===
    class SolicitudJuicioDTO {
        +Plano plano
        +string escenarioId
        +string[] respuestas
        +EstadoPrevioDTO estadoPrevio
        +validar() boolean
    }

    class EstadoPrevioDTO {
        +string[] lesiones
        +string[] pecadosPrevios
        +string[] objetosHeredados
    }

    class RespuestaJuicioDTO {
        +boolean ok
        +ResultadoRondaDTO[] resultados
        +string errorCodigo
    }

    class ResultadoRondaDTO {
        +string id
        +EstadoResultado estado
        +number puntos
        +number rarezaNpc
        +string etiqueta
        +string veredicto
        +OrigenEvaluacion origen
    }

    class Escenario {
        +string id
        +Plano plano
        +string titulo
        +string enunciado
        +string[] listaNegra
        +string[] comodinesVetados
    }

    class EntradaDiccionario {
        +string terminoNormalizado
        +number puntos
        +number porcentajeNpc
        +string remateCorto
    }

    %% === ENTRADA SERVERLESS (api/) ===
    class JuzgarEndpoint {
        +handler(req, res) Promise~void~
    }

    %% === CONFIGURACIÓN Y UTILIDADES (src/main/js/configuration & util) ===
    class RateLimiter {
        -Map~string, number[]~ historialPorIp
        -number maxPeticionesMinuto
        +permitir(ip: string) boolean
    }

    class SafetyFilter {
        -string[] terminosProhibidos
        -string[] comodinesVagos
        +evaluarPreFiltro(texto: string, plano: Plano) ResultadoFiltro
    }

    class TextNormalizer {
        +limpiarEspacios(texto: string) string
        +truncar(texto: string, maxChars: number) string
        +normalizarClave(texto: string) string
        +contarPalabras(texto: string) number
    }

    class ErrorHandler {
        +construirFallback429(plano: Plano) ResultadoRondaDTO
        +construirFallbackSafety(plano: Plano) ResultadoRondaDTO
        +construirFallback402(plano: Plano) ResultadoRondaDTO
    }

    %% === CAPA DE PARTIDA Y PROMPTS (src/main/js/partida/) ===
    class PartidaService {
        -AiJudgeService aiJudge
        -InfiernoHybridService infiernoHybrid
        -SafetyFilter safetyFilter
        -DictionaryRepository dictionaryRepo
        -RateLimiter rateLimiter
        -ErrorHandler errorHandler
        +procesarJuicio(dto: SolicitudJuicioDTO, ip: string) Promise~RespuestaJuicioDTO~
        -ejecutarCielo(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
        -ejecutarTierra(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
    }

    class InfiernoHybridService {
        -DictionaryRepository dictionaryRepo
        -AiJudgeService aiJudge
        -TextNormalizer normalizer
        +evaluarTanda(escenarioIds: string[], respuestas: string[]) Promise~ResultadoRondaDTO[]~
        -buscarLocal(escenarioId: string, respuestaRaw: string) ResultadoRondaDTO|null
        -enviarBatchGemini(pendientes: object[]) Promise~ResultadoRondaDTO[]~
    }

    class PromptBuilder {
        +buildCieloPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildTierraPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildInfiernoBatchPrompt(pendientes: object[]) PromptPayload
    }

    %% === INTEGRACIÓN CON IA ===
    class AiJudgeService {
        -string apiKey
        -string modelName
        -number timeoutMs
        -object safetySettings
        +evaluar(payload: PromptPayload) Promise~object~
        -ejecutarConTimeout(promise: Promise) Promise~any~
    }

    %% === REPOSITORIOS / DATOS (src/main/js/db/) ===
    class DictionaryRepository {
        -object cieloData
        -object tierraData
        -object infiernoData
        +obtenerEscenario(plano: Plano, id: string) Escenario
        +buscarEnDiccionarioInfierno(categoriaId: string, claveNormalizada: string) EntradaDiccionario|null
    }

    class StatsRepository {
        <<interface>>
        +registrarRespuesta(categoriaId: string, clave: string) Promise~void~
        +obtenerRarezaReal(categoriaId: string, clave: string) Promise~number|null~
    }

    %% === RELACIONES ===
    JuzgarEndpoint --> PartidaService : delega
    JuzgarEndpoint --> SolicitudJuicioDTO : construye

    PartidaService --> RateLimiter : consulta
    PartidaService --> SafetyFilter : filtra
    PartidaService --> TextNormalizer : sanea
    PartidaService --> InfiernoHybridService : delega INFIERNO
    PartidaService --> AiJudgeService : invoca CIELO/TIERRA
    PartidaService --> DictionaryRepository : lee catálogos
    PartidaService --> ErrorHandler : maneja fallos
    PartidaService --> PromptBuilder : genera prompts

    InfiernoHybridService --> DictionaryRepository : busca local
    InfiernoHybridService --> TextNormalizer : normaliza
    InfiernoHybridService --> AiJudgeService : envía solo misses
    InfiernoHybridService --> PromptBuilder : genera batch

    SolicitudJuicioDTO *-- EstadoPrevioDTO : contiene
    RespuestaJuicioDTO *-- ResultadoRondaDTO : agrupa
    DictionaryRepository --> Escenario : devuelve
    DictionaryRepository --> EntradaDiccionario : devuelve
    PartidaService ..> StatsRepository : v2 (opcional)
```

<details>
<summary><strong>Módulo Modelo y DTOs</strong></summary>

```mermaid
classDiagram
    class Plano {
        <<enumeration>>
        CIELO
        TIERRA
        INFIERNO
    }

    class EstadoResultado {
        <<enumeration>>
        ABSUELTO
        PRORROGA
        CONDENADO
        VIVO
        HERIDO
        MUERTO
        VALIDO
        NO_CUELA
    }

    class OrigenEvaluacion {
        <<enumeration>>
        LOCAL_DICT
        PREFILTER
        AI
        FALLBACK_429
        FALLBACK_SAFETY
    }

    class SolicitudJuicioDTO {
        +Plano plano
        +string escenarioId
        +string[] respuestas
        +EstadoPrevioDTO estadoPrevio
        +validar() boolean
    }

    class EstadoPrevioDTO {
        +string[] lesiones
        +string[] pecadosPrevios
        +string[] objetosHeredados
    }

    class RespuestaJuicioDTO {
        +boolean ok
        +ResultadoRondaDTO[] resultados
        +string errorCodigo
    }

    class ResultadoRondaDTO {
        +string id
        +EstadoResultado estado
        +number puntos
        +number rarezaNpc
        +string etiqueta
        +string veredicto
        +OrigenEvaluacion origen
    }

    class Escenario {
        +string id
        +Plano plano
        +string titulo
        +string enunciado
        +string[] listaNegra
        +string[] comodinesVetados
    }

    class EntradaDiccionario {
        +string terminoNormalizado
        +number puntos
        +number porcentajeNpc
        +string remateCorto
    }

    SolicitudJuicioDTO *-- EstadoPrevioDTO : contiene
    RespuestaJuicioDTO *-- ResultadoRondaDTO : agrupa
    SolicitudJuicioDTO --> Plano
    ResultadoRondaDTO --> EstadoResultado
    ResultadoRondaDTO --> OrigenEvaluacion
    Escenario --> Plano
```

</details>

<details>
<summary><strong>Módulo Partida e IA</strong></summary>

```mermaid
classDiagram
    class JuzgarEndpoint {
        +handler(req, res) Promise~void~
    }

    class PartidaService {
        -AiJudgeService aiJudge
        -InfiernoHybridService infiernoHybrid
        -SafetyFilter safetyFilter
        -DictionaryRepository dictionaryRepo
        -RateLimiter rateLimiter
        -ErrorHandler errorHandler
        +procesarJuicio(dto: SolicitudJuicioDTO, ip: string) Promise~RespuestaJuicioDTO~
        -ejecutarCielo(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
        -ejecutarTierra(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
    }

    class InfiernoHybridService {
        -DictionaryRepository dictionaryRepo
        -AiJudgeService aiJudge
        -TextNormalizer normalizer
        +evaluarTanda(escenarioIds: string[], respuestas: string[]) Promise~ResultadoRondaDTO[]~
        -buscarLocal(escenarioId: string, respuestaRaw: string) ResultadoRondaDTO|null
        -enviarBatchGemini(pendientes: object[]) Promise~ResultadoRondaDTO[]~
    }

    class PromptBuilder {
        +buildCieloPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildTierraPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildInfiernoBatchPrompt(pendientes: object[]) PromptPayload
    }

    class AiJudgeService {
        -string apiKey
        -string modelName
        -number timeoutMs
        -object safetySettings
        +evaluar(payload: PromptPayload) Promise~object~
        -ejecutarConTimeout(promise: Promise) Promise~any~
    }

    class SolicitudJuicioDTO
    class DictionaryRepository

    JuzgarEndpoint --> PartidaService : delega
    JuzgarEndpoint --> SolicitudJuicioDTO : construye
    PartidaService --> InfiernoHybridService : delega INFIERNO
    PartidaService --> AiJudgeService : invoca CIELO/TIERRA
    PartidaService --> PromptBuilder : genera prompts
    PartidaService --> DictionaryRepository : lee catálogos
    InfiernoHybridService --> AiJudgeService : envía solo misses
    InfiernoHybridService --> PromptBuilder : genera batch
    InfiernoHybridService --> DictionaryRepository : busca local
```

</details>

<details>
<summary><strong>Módulo Seguridad y Utilidades</strong></summary>

```mermaid
classDiagram
    class RateLimiter {
        -Map~string, number[]~ historialPorIp
        -number maxPeticionesMinuto
        +permitir(ip: string) boolean
    }

    class SafetyFilter {
        -string[] terminosProhibidos
        -string[] comodinesVagos
        +evaluarPreFiltro(texto: string, plano: Plano) ResultadoFiltro
    }

    class TextNormalizer {
        +limpiarEspacios(texto: string) string
        +truncar(texto: string, maxChars: number) string
        +normalizarClave(texto: string) string
        +contarPalabras(texto: string) number
    }

    class ErrorHandler {
        +construirFallback429(plano: Plano) ResultadoRondaDTO
        +construirFallbackSafety(plano: Plano) ResultadoRondaDTO
        +construirFallback402(plano: Plano) ResultadoRondaDTO
    }

    class PartidaService
    class InfiernoHybridService

    PartidaService --> RateLimiter : consulta
    PartidaService --> SafetyFilter : filtra
    PartidaService --> TextNormalizer : sanea
    PartidaService --> ErrorHandler : maneja fallos
    InfiernoHybridService --> TextNormalizer : normaliza
```

</details>

<details>
<summary><strong>Módulo Datos y Repositorios</strong></summary>

```mermaid
classDiagram
    class DictionaryRepository {
        -object cieloData
        -object tierraData
        -object infiernoData
        +obtenerEscenario(plano: Plano, id: string) Escenario
        +buscarEnDiccionarioInfierno(categoriaId: string, claveNormalizada: string) EntradaDiccionario|null
    }

    class StatsRepository {
        <<interface>>
        +registrarRespuesta(categoriaId: string, clave: string) Promise~void~
        +obtenerRarezaReal(categoriaId: string, clave: string) Promise~number|null~
    }

    class Escenario {
        +string id
        +Plano plano
        +string titulo
        +string enunciado
        +string[] listaNegra
        +string[] comodinesVetados
    }

    class EntradaDiccionario {
        +string terminoNormalizado
        +number puntos
        +number porcentajeNpc
        +string remateCorto
    }

    class PartidaService
    class InfiernoHybridService

    DictionaryRepository --> Escenario : devuelve
    DictionaryRepository --> EntradaDiccionario : devuelve
    PartidaService --> DictionaryRepository : lee catálogos
    InfiernoHybridService --> DictionaryRepository : busca local
    PartidaService ..> StatsRepository : v2 (opcional)
```

</details>

---

## Resumen de responsabilidades por capa

- **`api/juzgar.js` (`JuzgarEndpoint`):** Valida el método `POST`, extrae la IP del cliente, construye el `SolicitudJuicioDTO` y llama a `PartidaService`. Nunca contiene lógica de juego ni claves en texto plano.
- **`partida/PartidaService`:** Es el director de orquesta. Aplica *rate limit*, normalización, pre-filtro local y deriva cada plano (`CIELO`, `TIERRA`, `INFIERNO`) a su flujo correspondiente.
- **`partida/InfiernoHybridService`:** Reduce al mínimo el consumo de tokens buscando primero en `infierno.json` y enviando a Gemini únicamente las respuestas no encontradas en una sola petición *batch* (máx. 5).
- **`partida/AiJudgeService`:** Único archivo que conoce el SDK/REST de Google Gemini. Si mañana se cambia de modelo o proveedor, solo se edita esta clase.
- **`db/DictionaryRepository`:** En la **v1** lee los JSON estáticos de `src/main/resources/`. En la **v2** podrá conectarse a base de datos sin tocar el resto del sistema.

## 2. Resumen de responsabilidades por capa

* **`api/juzgar.js` (`JuzgarEndpoint`):** Valida el método `POST`, extrae la IP del cliente, construye el `SolicitudJuicioDTO` y llama a `PartidaService`. Nunca contiene lógica de juego ni claves en texto plano.
* **`partida/PartidaService`:** Es el director de orquesta. Aplica *rate limit*, normalización, pre-filtro local y deriva cada plano (`CIELO`, `TIERRA`, `INFIERNO`) a su flujo correspondiente.
* **`partida/InfiernoHybridService`:** Reduce al mínimo el consumo de tokens buscando primero en `infierno.json` y enviando a Gemini únicamente las respuestas no encontradas en una sola petición *batch* (máx. 5).
* **`partida/AiJudgeService`:** Único archivo que conoce el SDK/REST de Google Gemini. Si mañana se cambia de modelo o proveedor, solo se edita esta clase.
* **`db/DictionaryRepository`:** En la **v1** lee los JSON estáticos de `src/main/resources/`. En la **v2** podrá conectarse a base de datos sin tocar el resto del sistema.

# Diagrama de Clases — Proyecto Trilogía Vertical (Cielo · Tierra · Infierno)

Este documento modela la estructura orientada a objetos y servicios de `src/main/js/`, los contratos compartidos (`model/`) y el punto de entrada `api/juzgar.js`, pensado para ser implementado en JavaScript/TypeScript moderno sin sobre-ingeniería.

El diagrama está dividido en módulos para facilitar su lectura. Las cajas vacías dentro de un módulo indican referencias a clases detalladas en su propio apartado.

## 1. Vista general de capas

```mermaid
flowchart LR
    API["api/juzgar.js"] --> PARTIDA["partida/ (Orquestación, Híbrido y Prompts)"]
    API --> MODEL["model/ (DTOs y Enumeraciones)"]
    PARTIDA --> UTIL["configuration & util/"]
    PARTIDA --> IA["AiJudgeService (Gemini)"]
    PARTIDA --> DB["db/ (Repositorios)"]
    DB --> MODEL
```

## 2. Enumeraciones (`src/main/js/model/`)

```mermaid
classDiagram
    class Plano {
        <<enumeration>>
        CIELO
        TIERRA
        INFIERNO
    }

    class EstadoResultado {
        <<enumeration>>
        ABSUELTO
        PRORROGA
        CONDENADO
        VIVO
        HERIDO
        MUERTO
        VALIDO
        NO_CUELA
    }

    class OrigenEvaluacion {
        <<enumeration>>
        LOCAL_DICT
        PREFILTER
        AI
        FALLBACK_429
        FALLBACK_SAFETY
    }
```

## 3. Modelos y DTOs (`src/main/js/model/`)

```mermaid
classDiagram
    class SolicitudJuicioDTO {
        +Plano plano
        +string escenarioId
        +string[] respuestas
        +EstadoPrevioDTO estadoPrevio
        +validar() boolean
    }

    class EstadoPrevioDTO {
        +string[] lesiones
        +string[] pecadosPrevios
        +string[] objetosHeredados
    }

    class RespuestaJuicioDTO {
        +boolean ok
        +ResultadoRondaDTO[] resultados
        +string errorCodigo
    }

    class ResultadoRondaDTO {
        +string id
        +EstadoResultado estado
        +number puntos
        +number rarezaNpc
        +string etiqueta
        +string veredicto
        +OrigenEvaluacion origen
    }

    class Escenario {
        +string id
        +Plano plano
        +string titulo
        +string enunciado
        +string[] listaNegra
        +string[] comodinesVetados
    }

    class EntradaDiccionario {
        +string terminoNormalizado
        +number puntos
        +number porcentajeNpc
        +string remateCorto
    }

    SolicitudJuicioDTO *-- EstadoPrevioDTO : contiene
    RespuestaJuicioDTO *-- ResultadoRondaDTO : agrupa
```

## 4. Entrada serverless, configuración y utilidades (`api/`, `src/main/js/configuration & util/`)

```mermaid
classDiagram
    class JuzgarEndpoint {
        +handler(req, res) Promise~void~
    }

    class RateLimiter {
        -Map~string, number[]~ historialPorIp
        -number maxPeticionesMinuto
        +permitir(ip: string) boolean
    }

    class SafetyFilter {
        -string[] terminosProhibidos
        -string[] comodinesVagos
        +evaluarPreFiltro(texto: string, plano: Plano) ResultadoFiltro
    }

    class TextNormalizer {
        +limpiarEspacios(texto: string) string
        +truncar(texto: string, maxChars: number) string
        +normalizarClave(texto: string) string
        +contarPalabras(texto: string) number
    }

    class ErrorHandler {
        +construirFallback429(plano: Plano) ResultadoRondaDTO
        +construirFallbackSafety(plano: Plano) ResultadoRondaDTO
        +construirFallback402(plano: Plano) ResultadoRondaDTO
    }

    class PartidaService
    class SolicitudJuicioDTO

    JuzgarEndpoint --> PartidaService : delega
    JuzgarEndpoint --> SolicitudJuicioDTO : construye
    PartidaService --> RateLimiter : consulta
    PartidaService --> SafetyFilter : filtra
    PartidaService --> TextNormalizer : sanea
    PartidaService --> ErrorHandler : maneja fallos
```

## 5. Orquestación principal, prompts e integración con IA (`src/main/js/partida/`)

```mermaid
classDiagram
    class PartidaService {
        -AiJudgeService aiJudge
        -InfiernoHybridService infiernoHybrid
        -SafetyFilter safetyFilter
        -DictionaryRepository dictionaryRepo
        -RateLimiter rateLimiter
        -ErrorHandler errorHandler
        +procesarJuicio(dto: SolicitudJuicioDTO, ip: string) Promise~RespuestaJuicioDTO~
        -ejecutarCielo(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
        -ejecutarTierra(dto: SolicitudJuicioDTO) Promise~ResultadoRondaDTO[]~
    }

    class PromptBuilder {
        +buildCieloPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildTierraPrompt(escenario: Escenario, respuesta: string, estado: EstadoPrevioDTO) PromptPayload
        +buildInfiernoBatchPrompt(pendientes: object[]) PromptPayload
    }

    class AiJudgeService {
        -string apiKey
        -string modelName
        -number timeoutMs
        -object safetySettings
        +evaluar(payload: PromptPayload) Promise~object~
        -ejecutarConTimeout(promise: Promise) Promise~any~
    }

    class InfiernoHybridService
    class DictionaryRepository
    class StatsRepository

    PartidaService --> InfiernoHybridService : delega INFIERNO
    PartidaService --> AiJudgeService : invoca CIELO/TIERRA
    PartidaService --> DictionaryRepository : lee catálogos
    PartidaService --> PromptBuilder : genera prompts
    PartidaService ..> StatsRepository : v2 (opcional)
```

## 6. Flujo híbrido del Infierno (`src/main/js/partida/`)

```mermaid
classDiagram
    class InfiernoHybridService {
        -DictionaryRepository dictionaryRepo
        -AiJudgeService aiJudge
        -TextNormalizer normalizer
        +evaluarTanda(escenarioIds: string[], respuestas: string[]) Promise~ResultadoRondaDTO[]~
        -buscarLocal(escenarioId: string, respuestaRaw: string) ResultadoRondaDTO|null
        -enviarBatchGemini(pendientes: object[]) Promise~ResultadoRondaDTO[]~
    }

    class DictionaryRepository
    class TextNormalizer
    class AiJudgeService
    class PromptBuilder

    InfiernoHybridService --> DictionaryRepository : busca local
    InfiernoHybridService --> TextNormalizer : normaliza
    InfiernoHybridService --> AiJudgeService : envía solo misses
    InfiernoHybridService --> PromptBuilder : genera batch
```

## 7. Repositorios y datos (`src/main/js/db/`)

```mermaid
classDiagram
    class DictionaryRepository {
        -object cieloData
        -object tierraData
        -object infiernoData
        +obtenerEscenario(plano: Plano, id: string) Escenario
        +buscarEnDiccionarioInfierno(categoriaId: string, claveNormalizada: string) EntradaDiccionario|null
    }

    class StatsRepository {
        <<interface>>
        +registrarRespuesta(categoriaId: string, clave: string) Promise~void~
        +obtenerRarezaReal(categoriaId: string, clave: string) Promise~number|null~
    }

    class Escenario
    class EntradaDiccionario

    DictionaryRepository --> Escenario : devuelve
    DictionaryRepository --> EntradaDiccionario : devuelve
```

## 8. Resumen de responsabilidades por capa

- **`api/juzgar.js` (`JuzgarEndpoint`):** Valida el método `POST`, extrae la IP del cliente, construye el `SolicitudJuicioDTO` y llama a `PartidaService`. Nunca contiene lógica de juego ni claves en texto plano.
- **`partida/PartidaService`:** Es el director de orquesta. Aplica *rate limit*, normalización, pre-filtro local y deriva cada plano (`CIELO`, `TIERRA`, `INFIERNO`) a su flujo correspondiente.
- **`partida/InfiernoHybridService`:** Reduce al mínimo el consumo de tokens buscando primero en `infierno.json` y enviando a Gemini únicamente las respuestas no encontradas en una sola petición *batch* (máx. 5).
- **`partida/AiJudgeService`:** Único archivo que conoce el SDK/REST de Google Gemini. Si mañana se cambia de modelo o proveedor