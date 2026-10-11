# Convoke video production

The current release ships a 15-second captioned product tour at
`public/launch.mp4` in the repository root. It is built from the real UI by
`scripts/capture-tour-gif.mjs`.

This directory retains the original Remotion production sources. Generated
footage from the prior branding and the narration lines that said the old
product name have been retired from the current tree. To render a new
long-form film, recapture the footage from a seeded local Convoke application
using `node video/capture/capture.mjs all` from the repository root, prepare the
clips with the existing `prep-clips*.mjs` scripts, and regenerate the changed
narration from the updated text in `video/vo/lines.json`.

## Commands

**Install Dependencies**

```console
npm i
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
