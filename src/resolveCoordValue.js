import Type from "./Type.js";
import { parseArgument } from "./parse.js";
import { isNone, isString } from "./util.js";

/** @import ColorSpace from "./ColorSpace.js" */
/** @import { CoordMeta, Coords } from "./types.js" */

/**
 * Resolve a coordinate value that may be given as a percentage string
 * (e.g. as returned by an `<input type="range">`) into the internal numeric
 * representation of that coordinate.
 *
 * Percentages are resolved against the coordinate’s own full scale:
 * a positive coord range maps 0–100% onto it, while a range that straddles
 * zero maps -100%–100% onto it (so `50%` is half the positive extent, not the
 * midpoint of the range).
 *
 * @param {any} value
 * @param {CoordMeta} [coordMeta]
 * @returns {any}
 */
export default function resolveCoordValue (value, coordMeta) {
	if (!isString(value)) {
		return value;
	}

	let { value: numeric, meta } = parseArgument(value);

	if (meta.type === "<percentage>") {
		if (!coordMeta) {
			// Not a color coordinate, e.g. alpha: percentages are fractions of 1
			return numeric;
		}

		if (coordMeta.type === "angle") {
			// Percentages of a full turn
			return numeric * 360;
		}

		return Type.get("<percentage>", coordMeta).resolve(numeric);
	}

	if (meta.type === "<number>" || meta.type === "<angle>") {
		return numeric;
	}

	if (isNone(numeric)) {
		return null;
	}

	return value;
}

/**
 * Resolve any percentage strings in a set of coordinates
 * using each coordinate’s own full scale.
 * @param {string | ColorSpace} space
 * @param {Coords} coords
 * @returns {Coords}
 */
export function resolveCoords (space, coords) {
	let coordMeta = Object.values(/** @type {ColorSpace} */ (space).coords);

	return /** @type {Coords} */ (
		coords.map((coord, i) => resolveCoordValue(coord, coordMeta[i]))
	);
}
