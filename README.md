# Layer Composer

Interactive static website for previewing transparent art layers over a fixed base image.

## Open Locally

```bash
python3 -m http.server 4178
```

Then open `http://127.0.0.1:4178`.

## Preview Links

- Default layer-check mode: `/`
- Merged view: `/?mode=merged`
- All layers in merged view: `/?mode=merged&layers=all`

## Test

```bash
node --test layers.test.mjs
```
