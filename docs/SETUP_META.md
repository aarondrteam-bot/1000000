# Conectar Instagram a la API oficial (gratis), paso a paso

Al terminar tendrás dos valores por cuenta: el **token de larga duración** y el **ID de usuario de Instagram**.
Los dos van a GitHub Secrets, nunca al código.

## 1. Pasar la cuenta a profesional
1. En la app de Instagram, ve a **Perfil → ☰ → Configuración y actividad → Tipo de cuenta y herramientas → Cambiar a cuenta profesional**.
2. Elige **Creador** o **Empresa**. Las dos sirven; Empresa da más opciones de contacto. Categoría: *Educación* o *Emprendedor*.

## 2. Crear una página de Facebook y vincularla
1. Ve a facebook.com/pages/create, ponle el mismo nombre que a la cuenta y crea la página. No hace falta publicar nada en ella.
2. En Instagram: **Configuración → Centro de cuentas → Cuentas → Añadir cuentas**, y añade tu Facebook.
3. Después, desde la página de Facebook: **Configuración → Cuentas vinculadas → Instagram → Conectar**.

## 3. Crear la app de Meta
1. Entra en developers.facebook.com, haz clic en **Mis apps → Crear app**.
2. Caso de uso: **Otro**, y tipo **Empresa**. Ponle de nombre `reelbot`.
3. En el panel de la app, añade el producto **Instagram Graph API** (también aparece como *API de Instagram con inicio de sesión de Facebook*).
4. **No necesitas App Review**: mientras la app está en modo *Desarrollo*, funciona con las cuentas de las que eres administrador.

## 4. Sacar el token
1. Abre el **Explorador de la API Graph** (developers.facebook.com/tools/explorer) y elige tu app arriba a la derecha.
2. En *Usuario o página*, elige **Obtener token de acceso de usuario** y marca estos permisos:
   `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `instagram_manage_comments`, `pages_show_list`, `pages_read_engagement`, `business_management`.
3. Pulsa **Generate Access Token** y acepta seleccionando tu página y tu cuenta de Instagram. Esto te da un token **corto** (dura unas 1-2 h).
4. Convierte el token corto en uno **largo** (60 días). En la app de Meta, ve a **Configuración → Básica** y copia el *Identificador de la app* y la *Clave secreta*. Luego abre en el navegador:
   ```
   https://graph.facebook.com/v23.0/oauth/access_token?grant_type=fb_exchange_token&client_id=APP_ID&client_secret=APP_SECRET&fb_exchange_token=TOKEN_CORTO
   ```
   El campo `access_token` de la respuesta es el token largo.
5. **Token que no caduca (recomendado):** con el token largo, abre `https://graph.facebook.com/v23.0/me/accounts?access_token=TOKEN_LARGO`. El `access_token` que aparece junto a tu página es un token de página **sin caducidad**. Usa ese.

## 5. Sacar el ID de Instagram
En el Explorador, ejecuta `GET me/accounts?fields=instagram_business_account{id,username}`.
El `id` dentro de `instagram_business_account` es tu **IG_USER_ID**. Es un número largo que suele empezar por 1784…

## 6. Guardarlos en GitHub Secrets
En el repo, ve a **Settings → Secrets and variables → Actions → New repository secret** y crea:

| Secreto | Valor |
|---|---|
| `IG_TOKEN_EMPRENDIMIENTO` | token del paso 4 |
| `IG_USER_ID_EMPRENDIMIENTO` | id del paso 5 |
| `GEMINI_API_KEY` | aistudio.google.com/apikey (gratis) |
| `PEXELS_API_KEY` | pexels.com/api (gratis) |

Para cada cuenta nueva, crea otro par `IG_TOKEN_<NICHO>` / `IG_USER_ID_<NICHO>` y pon esos mismos nombres en su `account.yaml`.

> Nunca pegues estos valores en un chat, un archivo del repo o una captura. Si un token se filtra, en la app de Meta ve a **Configuración → Básica → Restablecer clave secreta** y genera uno nuevo.
