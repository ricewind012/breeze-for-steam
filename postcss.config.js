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

const unquote = (str) => str.replace(/"/g, "");

const functions = {
	/**
	 * Output: `file("name")` => `url("data:image/svg+xml,${content}")`
	 *
	 * @param {string} name File name without the extension.
	 */
	file: async (name) => {
		const fileName = `${unquote(name)}.svg`;
		const file = join("assets", "icons", fileName);
		const content = encodeURIComponent(await readFile(file, "utf8"));
		return `url("data:image/svg+xml,${content}")`;
	},

	/**
	 * Output: `icon("name")` => `var(--icon-${name})`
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
		const content = encodeURIComponent(await readFile(file, "utf8"));
		return `url("data:image/svg+xml,${content}")`;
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
		selectorReplacementPlugin(),
		appendImportantPlugin({
			filter: [/^(:where\()?:root/],
		}),
		removeEmpty(),
	],
};
