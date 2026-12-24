// Writes plugin/icons.css and plugin/icons/ from the installed material-icon-theme.
// The .ft-ic attributes are Tern's: `tern docs guides/chrome`, "File icons".
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const theme_dir = new URL('node_modules/material-icon-theme/', import.meta.url);
const plugin = new URL('plugin/', import.meta.url);
const theme = JSON.parse(readFileSync(new URL('dist/material-icons.json', theme_dir), 'utf8'));

const used = new Set();
const url = (icon) => {
	const file = theme.iconDefinitions[icon].iconPath.split('/').pop();
	used.add(file);
	return `url(icons/${file})`;
};

/** Icon → the names it stands for. Tern names a row by its last folder, lowercased:
    keys with a path can't match, and a key written in lowercase wins over its variants. */
function byIcon(map) {
	const icons = new Map();
	for (const [key, icon] of Object.entries(map)) {
		const name = key.toLowerCase();
		if (!key.includes('/') && (name === key || !(name in map))) icons.set(name, icon);
	}
	return Map.groupBy(icons.keys(), (name) => icons.get(name));
}

const quote = (s) => `'${s.replace(/['\\]/g, '\\$&')}'`;
const any = (op, names) => `&:is(${names.map((n) => `[data-name${op}${quote(n)}]`).join()})`;

const parts = (ext) => ext.split('.').length;
const extensions = ({ fileExtensions }, n) =>
	[...byIcon(fileExtensions)].flatMap(([icon, exts]) => {
		const suffixes = exts.filter((ext) => parts(ext) === n).map((ext) => `.${ext}`);
		return suffixes.length ? `${any('$=', suffixes)}{--i:${url(icon)}}` : [];
	});

const names = ({ fileNames }) =>
	[...byIcon(fileNames)].map(([icon, names]) => `${any('=', names)}{--i:${url(icon)}}`);

const folders = ({ folderNames, folderNamesExpanded }) =>
	[...byIcon(folderNames)].map(
		([icon, names]) =>
			`${any('=', names)}{--i:${url(icon)};--o:${url(folderNamesExpanded[names[0]])}}`,
	);

// --i is a row's icon and --o an open folder's, so that each name is listed once.
const FILE = ".ft-ic[data-kind='file']";
const DIR = ".ft-ic[data-kind='dir']";
const LIGHT = ":where(:root:not([data-theme='dark'])) "; // no specificity of its own
const nest = (selector, rules) => (rules.length ? [`${selector}{`, ...rules, '}'] : []);

// Every match has the same specificity, so a later rule wins: the longest extension
// after the shorter ones, exact names after those, and light icons after the dark
// ones they replace but before any closer match.
const longest = Math.max(...Object.keys(theme.fileExtensions).map(parts));
const byLength = Array.from({ length: longest }, (_, i) => [
	...nest(FILE, extensions(theme, i + 1)),
	...nest(LIGHT + FILE, extensions(theme.light, i + 1)),
]).flat();
const css = [
	'/* Written by generate.mjs. Icons: Material Icon Theme (MIT), see icons/LICENSE. */',
	`${FILE}{--i:${url(theme.file)};background-image:var(--i)}`,
	...byLength,
	...nest(FILE, names(theme)),
	...nest(LIGHT + FILE, names(theme.light)),
	`${DIR}{--i:${url(theme.folder)};--o:${url(theme.folderExpanded)};background-image:var(--i)}`,
	`${DIR}[data-open='true']{background-image:var(--o)}`,
	...nest(DIR, folders(theme)),
	...nest(LIGHT + DIR, folders(theme.light)),
	'.ft-ic[data-kind]>svg.ico{display:none}',
	'',
].join('\n');

const icons = new URL('icons/', plugin);
rmSync(icons, { recursive: true, force: true });
mkdirSync(icons);
for (const file of used) copyFileSync(new URL(`icons/${file}`, theme_dir), new URL(file, icons));
copyFileSync(new URL('LICENSE', theme_dir), new URL('LICENSE', icons));
writeFileSync(new URL('icons.css', plugin), css);
console.log(`icons.css: ${Buffer.byteLength(css)} bytes, ${used.size} icons`);
