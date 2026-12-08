# Telosgard promo film

A keynote-style film about Telosgard, made with [Remotion](https://www.remotion.dev) 4.0.545.

- `Promo`: the English cut (1920×1080, 30 fps, 87.5 s).
- `PromoFr`: the French cut, same timing (docs/FRENCH.md terms and typography).
- `Scenes/*`: each of the 12 scenes on its own, for editing.

```bash
npm i
npm run dev                          # Remotion Studio: preview and edit
npx remotion render Promo out/promo-en.mp4
npx remotion render PromoFr out/promo-fr.mp4
```

Colours and fonts come from `crates/ui/style/base.css`; copy comes from `landing/*.toml`. No music yet. Remotion is free for teams of up to 3 people.
