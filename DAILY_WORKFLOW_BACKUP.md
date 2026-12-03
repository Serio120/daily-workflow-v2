# Respaldo del workflow diario

## Objetivo

El workflow principal usa un horario de GitHub Actions y puede no iniciarse algún día. Un Worker de Cloudflare actúa como respaldo: comprueba si ya existe el daily de la fecha actual y solo solicita una ejecución si falta.

## Flujo y horarios

- **08:17 UTC:** GitHub Actions programa la ejecución principal mediante `daily-capture.yml`.
- **10:17 UTC:** el Worker `daily-workflow-fallback` comprueba si existe `.daily/YYYY-MM-DD.md` en la rama `main`.
- Si el archivo existe, no hace nada. Si falta, el Worker inicia `daily-capture.yml` mediante `workflow_dispatch`, con valores predeterminados y `external_trigger=true`.
- El workflow evita escribir un segundo registro si el archivo de ese día ya existe. Las ejecuciones externas tampoco crean la issue de seguimiento que se crea para ejecuciones manuales.
- **11:37 UTC:** `daily-workflow-monitor.yml` comprueba si existe el archivo diario y registra el resultado; si falta, genera una alerta.

Los horarios están en UTC y pueden tardar en iniciarse: son horarios programados de GitHub Actions y Cloudflare, no una garantía de ejecución exacta al minuto.

## Configuración desplegada

- **Worker:** `daily-workflow-fallback`
- **Cron del Worker:** `17 10 * * *` (diario a las 10:17 UTC)
- **GitHub:** repositorio `Serio120/daily-workflow-v2`, rama `main`
- **Secreto en Cloudflare:** `GITHUB_TOKEN` (el valor no se guarda en este repositorio)
- **Permisos del PAT detallado:** solo este repositorio, `Actions: Read and write`, `Contents: Read-only` y `Metadata: Read-only`.
- **Expiración del PAT:** 3 de marzo de 2027. Renovarlo antes de esa fecha y actualizar el secreto `GITHUB_TOKEN` en Cloudflare.
- **Acceso HTTP:** deshabilitado intencionalmente. El Worker se ejecuta por cron, no necesita `workers.dev`, Preview URLs ni rutas.

## Comprobación y mantenimiento

1. En Cloudflare, abre **Workers & Pages → daily-workflow-fallback** y revisa las invocaciones y los logs del cron.
2. Si el archivo diario ya existía, el log debe indicar que no hacía falta iniciar el respaldo.
3. Si faltaba, comprueba en **GitHub → Actions → Daily Standup → Runs** que apareció una ejecución `workflow_dispatch` y terminó correctamente. Un `204` de la API significa que GitHub aceptó el disparo; no confirma por sí solo que el workflow terminara bien.
4. Si el Worker informa `401` o `403`, revisa la vigencia y los permisos del PAT; no imprimas ni compartas el valor del secreto.
5. Si el token caduca, crea uno nuevo con los mismos permisos y reemplaza el secreto con `npx wrangler@latest secret put GITHUB_TOKEN` desde `cloudflare-worker/`.

## Estado al 3 de diciembre de 2026

El Worker está desplegado, el cron está activo y el secreto `GITHUB_TOKEN` está configurado. No había invocaciones todavía porque se creó después del horario de las 10:17 UTC. La primera ejecución programada se esperaba para el 4 de diciembre de 2026 a las 10:17 UTC; después de esa hora hay que revisar sus logs y confirmar el resultado en GitHub Actions.
