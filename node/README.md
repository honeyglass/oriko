# node/

The adapter to Node: the one folder of code that imports a module of Node. cli/ imports it and
hands pdf/ the name of the system oriko runs on.

## Modules

- `platform.ts`: the system oriko runs on, as Node names it, which pdf/ needs for the fonts of the
  system.
- `index.ts`: the door of the folder, which `cli/` imports as `#node`.

## Example

```ts
import { platform } from '#node';
const pdf = await toPdf(docx, platform);
```

## Connections

- **Uses:** nothing outside itself.
- **Used by:**
  - [cli/](../cli/README.md)
