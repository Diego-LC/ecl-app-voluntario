# ECL App Voluntario

Portal para voluntarios de EmergenciasChile. Permite explorar puntos de acopio y registrarse para colaborar, integrado con la API `ecl-api` y el resto de frontends (admin y creador).

## Requisitos rápidos

- Node.js 18+, npm 8+
- Variables de entorno (`.env`) con `VITE_API_BASE_URL`, `APP_MODE`, `VITE_LOG_LEVEL`, etc.
- API en ejecución y accesible mediante `VITE_API_BASE_URL`

## Flujo básico

1) Instala dependencias en `ecl-app-voluntario/ecl-app-voluntario-ui` con `npm install`.
2) Configura `.env` en la raíz de `ecl-app-voluntario` o usa `docker-compose.yml` con `APP_MODE` para alternar dev (`vite dev`) y prod (build + nginx).
3) Ejecuta en desarrollo: `npm run dev -- --host --port 4201` (desde `ecl-app-voluntario-ui`).
4) Ejecuta en contenedor: `docker compose up -d` (desde `ecl-architecture` o `ecl-app-voluntario` según tu setup).

## Docker

- `docker-compose.yml` soporta `APP_MODE` (`build-stage` para dev con Vite, `production-stage` para build + nginx).
- Variables `VITE_*` se inyectan al build y runtime para logging y rutas.

## Documentación completa

- Guía general y flujos: [`ecl-docs/docs-ecl-app-voluntario`](https://gitlab.com/dci-project/tis-dci/proyectos/2025-2s/emergenciaschile/ecl-doc/-/tree/main/docs-ecl-app-voluntario)
- API: [`ecl-docs/docs-ecl-api`](https://gitlab.com/dci-project/tis-dci/proyectos/2025-2s/emergenciaschile/ecl-doc/-/tree/main/docs-ecl-api)

Este README resume el uso básico. Refiérete a [`ecl-docs`](https://gitlab.com/dci-project/tis-dci/proyectos/2025-2s/emergenciaschile/ecl-doc) para instrucciones detalladas, diagramas y troubleshooting.
