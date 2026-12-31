# Detectives

Puzles de deducción por grillas, en español argentino. PWA sin backend que funciona sin conexión.

30 categorías con 1000 casos cada una (30.000 en total). Cada caso se genera en el dispositivo al abrirlo: el mismo número sale siempre igual.

## Publicar en GitHub Pages

1. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Cada push a `main` compila y publica (`.github/workflows/deploy.yml`). Si el primer intento falló porque Pages no estaba activado, en **Actions** elegí el workflow y tocá **Re-run all jobs**.
3. La dirección es `https://<usuario>.github.io/<repo>/`.
4. En el celular o la tablet: abrí la dirección en Chrome y elegí **Agregar a pantalla principal**.

## Desarrollo

```bash
npm ci
npm run dev             # servidor local
npm test                # solver y economía
npm run generate:art    # personajes e íconos
npm run verify:levels   # falla si algún caso no tiene solución única
npm run build           # chequeo de tipos y build
npm run list:content    # actualiza CONTENIDO.md
```

Además: **Caso del día** (uno distinto por fecha, paga una vez) con resultado para compartir, **Modo Culpable** (1000 casos que terminan acusando a una persona), **Contrarreloj** (casos chicos seguidos contra el tiempo), tres juegos cortos (**El sospechoso**, **Línea de tiempo**, **El intruso**), **Tu detective** (avatar y estadísticas) y **Cómo se juega**.

## Cómo funciona un caso

- Las columnas son posiciones (A a F) y las filas son quién, qué eligió y datos independientes (cómo viajó, qué tomó, qué llevaba...). Todos los casos se pueden jugar en cualquier orden.
- Celda con diagonal: lleva dos personas. Marco y esquina de color: dos columnas comparten la opción.
- Las pistas "Saber del tema" son un atajo: todo caso se resuelve sin ellas.

| Casos | Columnas × filas | Se suma |
| --- | --- | --- |
| 1 a 200 | 2 × 2 | Pistas directas |
| 201 a 400 | 3 × 3 | Vecindad |
| 401 a 600 | 4 × 3 | Celdas compartidas |
| 601 a 800 | 5 × 4 | Celdas divididas y candados |
| 801 a 1000 | 6 × 4 | Dos de cada una |

## Agregar una categoría

1. `data/facts/<id>.json` con al menos 40 entidades.
2. Registrarla en `src/engine/categories.ts`.
3. Definir sus frases en `SPECS` (`src/engine/generator.ts`).
4. `npm run generate:art && npm run verify:levels`.

## Créditos de arte

- Personajes: [Open Peeps](https://www.openpeeps.com/) de Pablo Stanley (CC0), vía DiceBear.
- Objetos: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (MIT).
- Tipografía: Baloo 2 (SIL OFL). Logos: Simple Icons y Wikimedia Commons (las marcas son de sus dueños). Datos cotejados con Wikipedia en español. Banderas: flag-icons.

Escudos de clubes, equipos y escuderías: tomados de los artículos de Wikipedia en inglés. Son marcas registradas de sus dueños y se usan solo para identificarlos en este juego gratuito; si el titular lo pide, se retiran.
