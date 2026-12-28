import { readFile } from "node:fs/promises";
import { join } from "node:path";
import postcssSassPlugin from "@csstools/postcss-sass";
import removeEmpty from "postcss-discard-empty";
import postcssFunctions from "postcss-functions";
import postcssSassParser from "postcss-scss";
import {
	appendImportantPlugin,
	selectorReplacementPlugin,
} from "web-app-class-maps/postcss-plugins";

const svgDataUrl = (content) =>
	`url("data:image/svg+xml,${encodeURIComponent(content)}")`;
const unquote = (str) => str.replace(/"/g, "");

/** @type {Map<string, string>} */
const icons = new Map();

const functions = {
	/**
	 * Output: `file("name")` => `url("data:image/svg+xml,${content}")`
	 *
	 * @param {string} name File name without the extension.
	 */
	file: async (name) => {
		const fileName = `${unquote(name)}.svg`;
		const file = join("assets", "icons", fileName);
		const content = await readFile(file, "utf8");
		return svgDataUrl(content);
	},

	/**
	 * Output:
	 *
	 * - `icon("name")` => `var(--icon-${name})`
	 * - `icon("actions/clock")` => `url("data:image/svg+xml,${content}")`
	 *
	 * @param {string} name File name without the extension.
	 * @param {"16" | "22" | "24" | "32" | "48" | "64"} size Icon size.
	 */
	icon: async (name, size = "16") => {
		const [lhs, rhs] = unquote(name).split("/");
		if (!rhs) {
			return `var(--icon-${lhs})`;
		}

		const file = `/usr/share/icons/breeze/${lhs}/${size}/${rhs}.svg`;
		if (icons.has(file)) {
			const content = icons.get(file);
			return svgDataUrl(content);
		}

		const content = await readFile(file, "utf8");
		icons.set(file, content);
		return svgDataUrl(content);
	},
};

/** @type {import("postcss-load-config").Config} */
export default {
	map: false,
	parser: postcssSassParser,
	plugins: [
		postcssFunctions({ functions }),
		postcssSassPlugin({
			includePaths: ["src/steam"],
			silenceDeprecations: ["legacy-js-api"],
		}),
		selectorReplacementPlugin({
			ignore: ["steam/client/millennium/styles"],
		}),
		appendImportantPlugin({
			filter: [/^(:where\()?:root/],
		}),
		removeEmpty(),
	],
};
