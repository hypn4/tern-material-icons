# Material Icons: colored file icons for Tern

A [Tern](https://github.com/stencil-hq/tern) terminal plugin that gives the files and folders in the Files pane the colored icons of [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme), the VS Code icon theme.

| Before, dark | After, dark | Before, light | After, light |
| --- | --- | --- | --- |
| <img src="assets/before-dark.png" width="180" alt="The Files pane of a small project. Every icon is gray, like the text."> | <img src="assets/after-dark.png" width="180" alt="The same files with colored icons: a green src folder, a blue TypeScript file, an orange .gitignore."> | <img src="assets/before-light.png" width="180" alt="The gray icons in the light theme."> | <img src="assets/after-light.png" width="180" alt="The colored icons in the light theme."> |

## What does it change?

Tern draws its file icons in the color of the text. This plugin puts Material Icon Theme's original, colored icons in their place:

- **Files** get their icon by name, such as `package.json`, or else by their longest known extension: `main.test.ts` counts as `.test.ts`, not `.ts`.
- **Folders** get theirs by name, such as `src` or `.github`, and another one while they are open. A folder the theme doesn't know is blue-gray.
- **Ignored files** stay dimmed.
- **Light themes** get the theme's light icons where it has them.

Only the rows of the Files pane change. Icons elsewhere in Tern stay as they are.

## How do I install it?

```sh
tern plugin install github.com/hypn4/tern-material-icons/plugin
```

There is nothing to set up: the icons change right away.

> [!NOTE]
> Install it on the machine that shows the window. Folders on remote hosts then get the icons too, without installing anything there.

## How do I update or remove it?

Tern doesn't update plugins by itself. Install it again with `--force` to replace your copy with the latest version:

```sh
tern plugin install github.com/hypn4/tern-material-icons/plugin --force
```

If you linked a clone instead, run `git pull` in it.

There is a new version about once a month: a [workflow](.github/workflows/update-icons.yml) looks for a new Material Icon Theme every day and publishes a release of the plugin with it. See [Releases](https://github.com/hypn4/tern-material-icons/releases) for what changed.

To remove it, run `tern plugin remove material-icons`. Tern's own icons come back.

## What should I know?

- Some files get another shape, not only a color, because Tern picks a few icons differently. `AGENTS.md` becomes a robot, and `Cargo.toml` gets the TOML icon.
- Icons that depend on the parent folder, such as the one for `.github/workflows`, don't appear. Tern tells plugins only a row's own name.
- Tern in a browser (`tern web serve`) keeps its own icons, because the style sheet doesn't reach it.
- The plugin asks for no capabilities and starts no programs.
- It is tested with Tern 1.0.3 on macOS.

## How do I work on it?

Clone the repository and link it, so that Tern uses the plugin where it is:

```sh
git clone https://github.com/hypn4/tern-material-icons
tern plugin link tern-material-icons/plugin
```

[`plugin/icons.css`](plugin/icons.css) and [`plugin/icons/`](plugin/icons) are generated, so change [`generate.mjs`](generate.mjs) instead and run it with [Bun](https://bun.sh):

```sh
bun install
bun run generate
```

The workflow does the same for a new Material Icon Theme once it is three days old, then commits, tags and releases the result. If a run fails, the next one picks up where it stopped. To run it right away, use **Run workflow** on the repository's Actions page, or `gh workflow run update-icons.yml`.

## License

[MIT](LICENSE). The icons are Material Icon Theme's, under [its own MIT license](plugin/icons/LICENSE).
