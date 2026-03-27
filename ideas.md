# GastroFlow - Brainstorming de Diseño

## Enfoque 1: Minimalismo Corporativo Sofisticado (Probabilidad: 0.08)

**Movimiento de Diseño:** Minimalismo corporativo con influencias de diseño escandinavo.

**Principios Centrales:**
- Máxima claridad a través de la eliminación de elementos superfluos
- Jerarquía tipográfica extremadamente clara
- Espaciado generoso y aire visual abundante
- Funcionalidad como expresión estética

**Filosofía de Color:**
- Paleta monocromática con acentos limitados: blanco puro, grises cálidos (F5F5F5, E8E8E8), y verde menta (#3EB489) como único color de acción
- Naranja suave (#F5A962) para estados de advertencia/pendiente
- Intención emocional: confianza, claridad, profesionalismo sin frialdad

**Paradigma de Layout:**
- Sidebar fijo a la izquierda (ancho mínimo 240px) con navegación vertical clara
- Contenido principal con márgenes amplios (padding 48px)
- Uso de columnas asimétricas: tabla de 2/3 de ancho, paneles flotantes en 1/3 derecho
- Separadores sutiles (bordes 1px en gris muy claro)

**Elementos Distintivos:**
- Tarjetas con sombra mínima (0 2px 8px rgba(0,0,0,0.04))
- Iconografía limpia de Lucide React
- Tipografía: Geist Sans para títulos (700), Inter para cuerpo (400/500)
- Bordes redondeados muy sutiles (4px)

**Filosofía de Interacción:**
- Transiciones suaves (200ms) en hover
- Cambios de color sutiles en lugar de transformaciones de escala
- Estados visuales claros: normal, hover, active, disabled
- Feedback inmediato pero discreto

**Animación:**
- Fade-in suave para modales (150ms)
- Deslizamiento suave de paneles flotantes (200ms)
- Animación de carga con spinner minimalista
- Transiciones de color en botones (no escala)

**Sistema Tipográfico:**
- H1: Geist Sans 32px/700 (títulos principales)
- H2: Geist Sans 24px/600 (subtítulos)
- Body: Inter 14px/400 (contenido)
- Label: Inter 12px/500 (etiquetas de tabla)

---

## Enfoque 2: Diseño Moderno con Carácter Lúdico (Probabilidad: 0.07)

**Movimiento de Diseño:** Diseño de interfaz moderna con toques de warmth y personalidad.

**Principios Centrales:**
- Modernidad con calidez humana
- Contraste visual estratégico entre elementos
- Micro-interacciones que comunican estado
- Diseño centrado en la experiencia del usuario

**Filosofía de Color:**
- Fondo: Blanco cálido (FFFBF8) con toque de beige
- Verde menta (#3EB489) como primario (botones, acciones)
- Naranja vibrante (#FF8C42) para alertas y elementos pendientes
- Grises cálidos para texto secundario (8B8B8B)
- Intención emocional: accesibilidad, energía positiva, modernidad

**Paradigma de Layout:**
- Sidebar con gradiente sutil (blanco a gris muy claro)
- Contenido con grid asimétrico: tabla principal + paneles laterales
- Uso de tarjetas elevadas con sombras más pronunciadas
- Espaciado variable según importancia del contenido

**Elementos Distintivos:**
- Botones con esquinas redondeadas (8px)
- Tarjetas con sombra media (0 4px 12px rgba(0,0,0,0.08))
- Iconografía colorida integrada en el diseño
- Tipografía: Poppins para títulos (600/700), Inter para cuerpo

**Filosofía de Interacción:**
- Hover con cambio de color + elevación sutil
- Clics con feedback visual (pulse o scale)
- Estados activos con indicador visual claro
- Transiciones fluidas entre estados

**Animación:**
- Entrance animations con fade + slide (250ms)
- Hover effects con elevación (scale 1.02)
- Pulse animations en elementos interactivos
- Transiciones de color más rápidas (150ms)

**Sistema Tipográfico:**
- H1: Poppins 36px/700 (títulos principales)
- H2: Poppins 24px/600 (subtítulos)
- Body: Inter 14px/400 (contenido)
- Label: Inter 12px/500 (etiquetas)

---

## Enfoque 3: Diseño Premium Oscuro con Acentos Dorados (Probabilidad: 0.06)

**Movimiento de Diseño:** Diseño premium/luxury con influencias de interfaces de software profesional.

**Principios Centrales:**
- Sofisticación a través del contraste oscuro-claro
- Elegancia minimalista con toques de lujo
- Legibilidad extrema en fondo oscuro
- Jerarquía visual mediante color y tamaño

**Filosofía de Color:**
- Fondo oscuro: Gris muy oscuro (1A1A1A)
- Tarjetas: Gris oscuro (2D2D2D)
- Verde menta (#3EB489) como acento primario
- Dorado suave (#D4AF37) para elementos premium/destacados
- Naranja cálido (#FF9500) para advertencias
- Intención emocional: profesionalismo, sofisticación, confianza

**Paradigma de Layout:**
- Sidebar oscuro con bordes sutiles
- Contenido con márgenes amplios
- Uso de tarjetas elevadas con bordes dorados sutiles
- Paneles flotantes con efecto de vidrio (glassmorphism)

**Elementos Distintivos:**
- Bordes dorados muy sutiles (1px) en tarjetas premium
- Sombras más pronunciadas para profundidad
- Tipografía: IBM Plex Sans para títulos, Inter para cuerpo
- Iconografía con colores cálidos

**Filosofía de Interacción:**
- Hover con cambio de borde dorado
- Transiciones suaves con efectos de brillo
- Estados activos con indicador dorado
- Feedback visual elegante

**Animación:**
- Fade-in suave para elementos (200ms)
- Glow effects en hover (sombra dorada)
- Transiciones de color cálidas (200ms)
- Micro-animaciones elegantes en botones

**Sistema Tipográfico:**
- H1: IBM Plex Sans 32px/700 (títulos principales)
- H2: IBM Plex Sans 24px/600 (subtítulos)
- Body: Inter 14px/400 (contenido)
- Label: Inter 12px/500 (etiquetas)

---

## Selección Recomendada

Se recomienda el **Enfoque 1: Minimalismo Corporativo Sofisticado** por las siguientes razones:

1. **Claridad Máxima:** Ideal para una plataforma SaaS donde la funcionalidad es crítica
2. **Profesionalismo:** Transmite confianza a usuarios de restaurantes
3. **Accesibilidad:** Fácil de navegar y entender
4. **Escalabilidad:** Fácil de extender con nuevas funcionalidades
5. **Alineación con Especificaciones:** Coincide perfectamente con la solicitud de "Material Design limpio"

Este enfoque mantiene el foco en la funcionalidad mientras proporciona una experiencia visual pulida y profesional.
