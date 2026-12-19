# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Contenido de las escenas

El texto de cada escena está separado en `src/content/chapters/`:

- `chapter-01.ts` a `chapter-07.ts`: título, subtítulo/entradilla y párrafos de cada escena.
- `index.ts`: reúne las escenas en el orden en que aparecen.
- `types.ts`: define la estructura que comparten.

Para añadir texto, abre el archivo de la escena y agrega cada párrafo como un elemento más de `paragraphs`:

```ts
paragraphs: [
  'Primer párrafo.',
  'Segundo párrafo.',
],
```

Así puedes escribir explicaciones largas en varios párrafos sin mezclar el contenido con la estructura de la página.

En cada escena, el scroll revela los párrafos de uno en uno. Se muestran hasta tres a la vez; al avanzar al siguiente grupo, el anterior se desvanece. El enlace para continuar aparece al llegar al último párrafo.

La portada y sus estilos están en `src/components/Intro.tsx`, usando `styled-components`. Puedes revelar sus palabras con clics o desplazándote hacia abajo. La composición de las escenas sigue en `src/App.tsx` y sus estilos en `src/App.css`.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
