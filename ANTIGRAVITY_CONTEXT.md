# Contexto para Antigravity — `Home-App`

## Qué es este proyecto
Aplicación móvil/web personal integral (**Expo / React Native** + backend Python `scripts/home_hub_backend.py`) que centraliza módulos del hogar (`github.com/BaXoMs/Home-App`).

## Módulos principales (`src/modules/`)
- `inicio/`: vista principal estilo Bento (`InicioBentoView.tsx`).
- `camaras/`: integración con cámaras Eagle (`CamarasEagleView.tsx`, `eagle-api.client.ts`).
- `acuarios/`: monitoreo y control de acuarios (`AcuariosView.tsx`).
- `domotica/`: control de dispositivos del hogar (`DomoticaView.tsx`).
- `finanzas/`: seguimiento financiero personal (`FinanzasView.tsx`, `finanzas-engine.ts`).
- Documentación de diseño: `Diseno.md` y `gu_a_y_arquitectura_app_de_cuidado_de_plantas.md`.

## Cómo trabajar
- En una máquina nueva (Windows 11), instalar dependencias con `npm install` (en Linux `node_modules` era un symlink local).
- Usar conventional commits sin `Co-Authored-By`.
