# JosueCRUD - CRUD con API Pública en React Native

**Autor:** Josue Vargas  
**Materia:** Desarrollo de Apps Móviles I  
**Tecnología:** React Native + Expo Router (SDK 54)

## Descripción

Aplicación móvil desarrollada en React Native que implementa las operaciones CRUD consumiendo la API pública **Dog CEO API** (https://dog.ceo/api), la cual proporciona información e imágenes de razas de perros.

Dado que la API es de solo lectura, las operaciones de creación, actualización y eliminación se simulan de forma local mediante el manejo de estado con React hooks.

## Operaciones implementadas

- **Read:** Al cargar la pantalla se realiza una petición GET a la API para obtener 10 razas con sus imágenes, renderizadas en un FlatList.
- **Create:** Un modal con formulario permite agregar nuevas razas al estado local usando `Date.now()` como ID único.
- **Update:** Cada elemento tiene un botón de editar que precarga el formulario con los datos actuales y actualiza el registro con `.map()`.
- **Delete:** Cada elemento tiene un botón de eliminar con confirmación que remueve el registro con `.filter()`.

## API utilizada

**Dog CEO API** - https://dog.ceo/api

- `GET /breeds/list/all` — Lista todas las razas disponibles
- `GET /breed/{raza}/images/random` — Imagen aleatoria de una raza

## Cómo ejecutar

```bash
npm install
npx expo start
```

Escanea el QR con la app **Expo Go** en tu dispositivo Android o iOS.
