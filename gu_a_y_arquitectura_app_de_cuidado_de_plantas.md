# 🌿 Documento de Arquitectura y Diseño: App de Cuidado de Plantas (Edición Personal & Pareja)

## 1. Visión del Proyecto
Aplicación interactiva con Dashboard para gestionar el cuidado, riego y salud de las plantas del hogar. Al ser un proyecto privado (para uso personal y en pareja), el enfoque prioriza la **facilidad de uso, costos cero (100% gratuita en alojamiento y APIs), sincronización entre dos personas** y un diseño cálido y personalizado.

---

## 2. Referencias e Inspiración
* **Apps Comerciales (Planta, Greg, Blossom):** Tomamos su idea de recordatorios inteligentes (ajustar el riego según el tipo de maceta y la estación del año) y sus fichas visuales rápidas.
* **Apps Open Source (Plant-it, Plantbase):** Tomamos su enfoque de bitácora (*timeline* de eventos), galería de fotos de progreso y catálogo propio sin suscripciones.

---

## 3. Fuentes de Datos y APIs (Poblado de Información)
Como es para uso personal, no necesitas pagar ninguna API. Puedes combinar una base de datos local con consultas gratuitas:

1. **Catálogo Semilla Local (Recomendado como base):**
   * Tener una tabla o archivo JSON precargado en español con las 30-50 plantas más comunes en casa (Monstera, Cuna de Moisés, Potos/Teléfono, Suculentas, Lengua de Suegra, Helechos, Anturios, etc.).
   * **Ventaja:** Funciona al instante, en tu idioma y con consejos redactados a tu gusto.
2. **Perenual API (Para buscar plantas nuevas):**
   * **Qué ofrece:** Más de 10,000 especies con frecuencia de riego (`watering`), requerimiento de luz (`sunlight`), toxicidad para mascotas y cuidados.
   * **Plan gratuito:** 100 peticiones al día (sobrado para uso de dos personas). Cuando agreguen una planta rara, la app consulta la API una vez y guarda los datos en su base de datos.
3. **Trefle API (trefle.io):**
   * Base de datos botánica abierta y gratuita (60 peticiones/minuto), ideal para obtener nombres científicos exactos e imágenes de referencia.

---

## 4. Anatomía del Dashboard (Módulos Principales)

### A. Resumen del Día ("Tareas de Hoy")
* **Semáforo de Hidratación:**
  * 🔴 **Sedientas (Atrasadas):** Plantas que debían regarse hace $1$ o más días.
  * 🟡 **Toca hoy:** Plantas programadas para regarse o fertilizarse hoy.
  * 🟢 **Felices:** Plantas cuyo próximo riego está en el futuro.
* **Acción Rápida (*One-click*):**
  * Botón **"💧 Regar ahora"**: Actualiza `ultimo_riego` a hoy, registra quién la regó (tú o tu novia) y recalcula automáticamente el `proximo_riego`.
  * Botón **"⏳ Posponer (+2 días)"**: Por si tocan la tierra y sigue húmeda, para no ahogar la planta sin alterar su ciclo normal.

### B. Mi Jardín (Vista de Tarjetas / Grid)
* **Filtros rápidos:**
  * **Por Ubicación:** Sala, Balcón, Recámara, Cocina, Patio.
  * **Por Luz:** Sol directo ☀️ | Semisombra / Resolana ⛅ | Sombra ☁️.
  * **Por Dueño/Responsable:** "Mis plantas", "Plantas de [Nombre de tu novia]", "De los dos".

### C. Ficha Técnica y Consejos (Detalle de cada Planta)
* **Badges (Etiquetas visuales):**
  * **Exposición:** Sol directo | Luz indirecta brillante | Sombra.
  * **Nivel de Agua:** Riego frecuente | Moderado | Escaso (Cactus/Suculentas).
  * **Pet Friendly:** ✅ Segura para mascotas vs. ⚠️ Tóxica si se muerde.
* **Caja de Consejos ("Tips de supervivencia"):**
  * Sustrato ideal (ej. *"Tierra negra con perlita para buen drenaje"*).
  * Diagnóstico rápido (ej. *"Hojas amarillas = exceso de agua. Puntas secas = falta humedad ambiental"*).

### D. Bitácora y Galería de Recuerdos (Timeline)
* **Historial de eventos:** Riego 💧, Fertilizante 🧪, Cambio de maceta 🪴, Poda ✂️, Limpieza de hojas ✨.
* **Álbum de crecimiento:** Subir fotos desde el celular a lo largo de los meses para ver cuánto ha crecido desde que la compraron o regalaron.

---

## 5. Modelo de Base de Datos (SQL)

Estructura pensada para SQLite, PostgreSQL (ej. Supabase gratuito) o Firebase:

```sql
-- 1. Catálogo Botánico (Reglas generales y consejos de cada especie)
CREATE TABLE plant_species (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    common_name TEXT NOT NULL,          -- Ej: "Cuna de Moisés"
    scientific_name TEXT,               -- Ej: "Spathiphyllum"
    sunlight_type TEXT NOT NULL,        -- 'SOL_DIRECTO', 'SEMISOMBRA', 'SOMBRA'
    watering_interval_days INTEGER,     -- Ej: 5 (días base entre riegos)
    humidity_level TEXT,                -- 'BAJA', 'MEDIA', 'ALTA'
    soil_type TEXT,                     -- Ej: "Sustrato húmedo con buen drenaje"
    is_toxic_pets BOOLEAN DEFAULT 0,    -- 1 = Tóxica para perros/gatos, 0 = Segura
    care_tips TEXT,                     -- Consejos clave y síntomas comunes
    default_image_url TEXT
);

-- 2. Nuestras Plantas (Las plantas reales que tienen en casa)
CREATE TABLE user_plants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    species_id INTEGER REFERENCES plant_species(id),
    nickname TEXT NOT NULL,             -- Ej: "filomena", "El Potos de la ventana"
    owner TEXT DEFAULT 'AMBOS',         -- Tu nombre, el de tu novia, o 'AMBOS'
    room_location TEXT,                 -- Ej: "Sala", "Recámara", "Balcón"
    pot_type TEXT DEFAULT 'PLASTICO',   -- 'BARRO', 'PLASTICO', 'CERAMICA'
    custom_watering_days INTEGER,       -- Días calculados o personalizados
    last_watered_at DATETIME,
    next_watering_at DATETIME,          -- Fecha exacta del próximo riego
    acquired_date DATE,                 -- Fecha en que llegó a casa (aniversario)
    photo_url TEXT,                     -- Foto real tomada por ustedes
    notes TEXT                          -- Ej: "Nos la regalaron en nuestro viaje"
);

-- 3. Bitácora de Cuidados (Historial compartido)
CREATE TABLE care_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_plant_id INTEGER REFERENCES user_plants(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,          -- 'RIEGO', 'ABONO', 'PODA', 'TRASPLANTE', 'FOTO'
    performed_by TEXT,                  -- Quién hizo la acción (para no regar doble)
    performed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes TEXT                          -- Ej: "Le puse unas gotas de fertilizante"
);
```

---

## 6. Lógica Inteligente de Riego (Fórmula)

Para evitar que las plantas se ahoguen en invierno o se sequen en verano, la app calcula los días reales entre riegos usando esta ecuación:

$$\text{Días entre riegos} = \text{round}\left(\text{Días Base} \times F_{\text{estación}} \times F_{\text{maceta}}\right)$$

* **Factor Estación ($F_{\text{estación}}$):**
  * Primavera / Verano (Calor): $0.8$ (se riega más seguido).
  * Otoño: $1.0$ (normal).
  * Invierno (Frío): $1.4$ (tarda más en secar).
* **Factor Maceta ($F_{\text{maceta}}$):**
  * Maceta de Barro / Terracota: $0.85$ (transpira y seca rápido).
  * Maceta de Plástico o Cerámica: $1.0$ (retiene más la humedad).

*Ejemplo práctico:* Si una planta se riega cada $7\text{ días}$ ($\text{Días Base} = 7$), está en maceta de barro ($0.85$) y es verano ($0.8$):

$$\text{Días entre riegos} = \text{round}(7 \times 0.8 \times 0.85) = \text{round}(4.76) = 5\text{ días}$$

---

## 7. Ideas Especiales (Toque Personal para Ustedes)
Al ser una app para ti y tu novia, puedes incluir detalles que ninguna app comercial tiene:
1. **Evitar el "Doble Riego":** Que en la tarjeta diga *"Regada hoy a las 9:00 AM por [Nombre]"* para que el otro no la vuelva a regar por accidente.
2. **Historia de la planta:** Un campo especial para recordar si fue un regalo de aniversario, de qué vivero la trajeron o quién la rescató.
3. **Modo PWA (App instalable sin tiendas):** Si la haces web (con React/Next.js o HTML/JS), puedes configurarla como *Progressive Web App* (PWA). Así ambos pueden abrir el link en su celular, darle a *"Agregar a pantalla de inicio"* y se verá como una aplicación nativa con su propio ícono, sin pagar cuentas de desarrollador de Apple o Google.