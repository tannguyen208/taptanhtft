/* @aon-format/aon 0.1.0-alpha.5 (MIT), https://github.com/tannguyen208/aon — bản dựng ESM không phụ thuộc. Cập nhật: npm run vendor */
// src/errors.ts
var AONError = class extends Error {
	code;
	line;
	column;
	path;
	constructor(code, message, detail = {}) {
		const where = detail.line !== void 0 ? ` (line ${detail.line}${detail.column !== void 0 ? `:${detail.column}` : ""})` : detail.path ? ` (at ${detail.path})` : "";
		super(`${code}: ${message}${where}`);
		this.name = "AONError";
		this.code = code;
		if (detail.line !== void 0) this.line = detail.line;
		if (detail.column !== void 0) this.column = detail.column;
		if (detail.path !== void 0) this.path = detail.path;
	}
};
/** Shortens untrusted input before it goes into an error message (AGENTS.md S6). */
function excerpt(s, max = 64) {
	return s.length > max ? `${s.slice(0, max)}…` : s;
}
// src/limits.ts
const DEFAULT_LIMITS = Object.freeze({
	maxDocumentLength: 16777216,
	maxLineLength: 1048576,
	maxDepth: 64,
	maxArrayLength: 1e6,
	maxTotalValues: 1e7,
	maxStringLength: 1048576,
	maxExpandedLength: 67108864
});
/**
* Hard ceiling for `maxDepth` (decoder limits and the encoder option). Nesting is processed recursively, and this
* keeps the call stack far from the engine's limit, so deep input fails with AON_E_LIMIT_DEPTH, never RangeError.
*/
const MAX_DEPTH_CEILING = 1e3;
function checkMaxDepth(d) {
	if (!Number.isInteger(d) || d < 1 || d > 1e3) throw new TypeError(`maxDepth must be an integer from 1 to ${MAX_DEPTH_CEILING}, got ${String(d)}`);
	return d;
}
function resolveLimits(partial) {
	const l = {
		...DEFAULT_LIMITS,
		...partial
	};
	checkMaxDepth(l.maxDepth);
	return l;
}
// src/shared/text.ts
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const DECIMAL_RE = /^-?(0|[1-9][0-9]*)\.[0-9]+$/;
const NUMBER_RE = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?$/;
const NUMLIKE_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
const BAREKEY_RE = /^[A-Za-z_][A-Za-z0-9_.-]*$/;
const KEYENTRY_RE = /^("(?:[^"\\]|\\.)*"|[A-Za-z_][A-Za-z0-9_.-]*):( |$)/;
const ISO_MS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const ISO_S_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const CONTROL_RE = /[\u0000-\u001f\u007f]/;
const isPlainObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v) && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
/** Own-property read: never returns inherited members such as Object.prototype.constructor. */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : void 0;
const isPrimitive = (v) => v === null || typeof v !== "object";
/** Quote a string when the bare form would be ambiguous in the given position. */
function formatString(s, pos, delim = ",") {
	const c0 = s.charCodeAt(0);
	if (c0 >= 97 && c0 <= 122 || c0 >= 65 && c0 <= 90) return s === "null" || s === "true" || s === "false" || /\s$/.test(s) || CONTROL_RE.test(s) || pos === "cell" && s.includes(delim) || pos === "sub" && /[,|[\]{}"]/.test(s) || pos === "spec" && /[,|()[\]{}"]/.test(s) || pos === "item" && KEYENTRY_RE.test(s) ? JSON.stringify(s) : s;
	return s === "" || /^\s|\s$/.test(s) || s === "null" || s === "true" || s === "false" || NUMLIKE_RE.test(s) || /^["@%~#[{]/.test(s) || s === "-" || s.startsWith("- ") || CONTROL_RE.test(s) || pos === "cell" && s.includes(delim) || pos === "sub" && /[,|[\]{}"]/.test(s) || pos === "spec" && /[,|()[\]{}"]/.test(s) || pos === "item" && KEYENTRY_RE.test(s) ? JSON.stringify(s) : s;
}
function formatNumber(n) {
	if (Number.isNaN(n)) return "%f64(NaN)";
	if (n === 1e400) return "%f64(Inf)";
	if (n === -1e400) return "%f64(-Inf)";
	return Object.is(n, -0) ? "-0" : String(n);
}
function formatScalar(v, pos, delim = ",") {
	if (v === null) return "null";
	if (typeof v === "boolean") return v ? "true" : "false";
	if (typeof v === "number") return formatNumber(v);
	return formatString(v, pos, delim);
}
const formatKey = (k) => BAREKEY_RE.test(k) ? k : JSON.stringify(k);
/** Own-property assignment that never triggers setters (prototype-pollution safe, AGENTS.md §3). */
function defineProp(o, k, v) {
	if (k in Object.prototype) Object.defineProperty(o, k, {
		value: v,
		enumerable: true,
		writable: true,
		configurable: true
	});
	else o[k] = v;
}
let isoDay = NaN;
let isoDayPrefix = "";
const pad2 = (n) => (n < 10 ? "0" : "") + n;
function isoFromMs(ms, withMs) {
	if (!Number.isInteger(ms) || Math.abs(ms) > 864e13) {
		const s = new Date(ms).toISOString();
		return withMs ? s : s.replace(/\.\d{3}Z$/, "Z");
	}
	const day = Math.floor(ms / 864e5);
	if (day !== isoDay) {
		const s = (/* @__PURE__ */ new Date(day * 864e5)).toISOString();
		isoDayPrefix = s.slice(0, s.indexOf("T") + 1);
		isoDay = day;
	}
	let r = ms - day * 864e5;
	const h = Math.floor(r / 36e5);
	r -= h * 36e5;
	const m = Math.floor(r / 6e4);
	r -= m * 6e4;
	const sec = Math.floor(r / 1e3);
	const frac = r - sec * 1e3;
	const t = isoDayPrefix + pad2(h) + ":" + pad2(m) + ":" + pad2(sec);
	return withMs ? t + "." + (frac < 10 ? "00" : frac < 100 ? "0" : "") + frac + "Z" : t + "Z";
}
// src/shared/json.ts
function parseStrictJSON(text, maxDepth, line) {
	let i = 0;
	const fail = (msg) => {
		throw new AONError("AON_E_SYNTAX_VALUE", `invalid JSON: ${msg}`, line !== void 0 ? {
			line,
			column: i + 1
		} : {});
	};
	const ws = () => {
		while (i < text.length && (text[i] === " " || text[i] === "	" || text[i] === "\n" || text[i] === "\r")) i++;
	};
	const str = () => {
		const start = i;
		i++;
		while (i < text.length && text[i] !== "\"") {
			if (text[i] === "\\") i++;
			else if (text.charCodeAt(i) < 32) fail("control character in string");
			i++;
		}
		if (i >= text.length) fail("unterminated string");
		i++;
		try {
			return JSON.parse(text.slice(start, i));
		} catch {
			return fail("bad string escape");
		}
	};
	const value = (depth) => {
		if (depth > maxDepth) throw new AONError("AON_E_LIMIT_DEPTH", `JSON nesting exceeds ${maxDepth}`, line !== void 0 ? { line } : {});
		ws();
		const c = text[i];
		if (c === "{") {
			i++;
			const o = {};
			const seen = /* @__PURE__ */ new Set();
			ws();
			if (text[i] === "}") {
				i++;
				return o;
			}
			for (;;) {
				ws();
				if (text[i] !== "\"") fail("expected object key");
				const k = str();
				if (seen.has(k)) throw new AONError("AON_E_DUPLICATE_KEY", `duplicate key ${JSON.stringify(k).slice(0, 66)} in JSON`, line !== void 0 ? { line } : {});
				seen.add(k);
				ws();
				if (text[i] !== ":") fail("expected ':'");
				i++;
				defineProp(o, k, value(depth + 1));
				ws();
				if (text[i] === ",") {
					i++;
					continue;
				}
				if (text[i] === "}") {
					i++;
					return o;
				}
				fail("expected ',' or '}'");
			}
		}
		if (c === "[") {
			i++;
			const a = [];
			ws();
			if (text[i] === "]") {
				i++;
				return a;
			}
			for (;;) {
				a.push(value(depth + 1));
				ws();
				if (text[i] === ",") {
					i++;
					continue;
				}
				if (text[i] === "]") {
					i++;
					return a;
				}
				fail("expected ',' or ']'");
			}
		}
		if (c === "\"") return str();
		const m = /^(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(text.slice(i, i + 400));
		if (!m) return fail("unexpected token");
		i += m[0].length;
		if (m[0] === "true") return true;
		if (m[0] === "false") return false;
		if (m[0] === "null") return null;
		return Number(m[0]);
	};
	const v = value(1);
	ws();
	if (i !== text.length) fail("trailing characters");
	return v;
}
/** Length of the bracket-balanced JSON value starting at `start` (string-aware), or -1 if unbalanced. */
function scanJSONValue(s, start) {
	let depth = 0;
	let inStr = false;
	for (let j = start; j < s.length; j++) {
		const ch = s[j];
		if (inStr) {
			if (ch === "\\") j++;
			else if (ch === "\"") inStr = false;
			continue;
		}
		if (ch === "\"") inStr = true;
		else if (ch === "[" || ch === "{") depth++;
		else if (ch === "]" || ch === "}") {
			depth--;
			if (depth === 0) return j - start + 1;
		}
	}
	return -1;
}
// src/shared/binary.ts
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B64U = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function uuidToBase58(uuid) {
	let n = BigInt("0x" + uuid.replace(/-/g, ""));
	let out = "";
	while (n > 0n) {
		out = B58[Number(n % 58n)] + out;
		n /= 58n;
	}
	return out || "1";
}
function uuidFromBase58(s) {
	if (s.length === 0 || s.length > 23) return null;
	let n = 0n;
	for (const ch of s) {
		const v = B58.indexOf(ch);
		if (v < 0) return null;
		n = n * 58n + BigInt(v);
	}
	if (n >= 1n << 128n) return null;
	const h = n.toString(16).padStart(32, "0");
	return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function hexToBase64Url(hex) {
	let out = "";
	const bytes = hex.length / 2;
	for (let i = 0; i < bytes; i += 3) {
		const b0 = parseInt(hex.substr(i * 2, 2), 16);
		const b1 = i + 1 < bytes ? parseInt(hex.substr(i * 2 + 2, 2), 16) : 0;
		const b2 = i + 2 < bytes ? parseInt(hex.substr(i * 2 + 4, 2), 16) : 0;
		const n = b0 << 16 | b1 << 8 | b2;
		out += B64U[n >> 18 & 63] + B64U[n >> 12 & 63];
		if (i + 1 < bytes) out += B64U[n >> 6 & 63];
		if (i + 2 < bytes) out += B64U[n & 63];
	}
	return out;
}
function base64UrlToHex(s) {
	if (s.length % 4 === 1) return null;
	let hex = "";
	for (let i = 0; i < s.length; i += 4) {
		const chunk = s.slice(i, i + 4);
		let n = 0;
		for (let j = 0; j < 4; j++) {
			const v = j < chunk.length ? B64U.indexOf(chunk[j]) : 0;
			if (v < 0) return null;
			n = n << 6 | v;
		}
		const bytes = chunk.length - 1;
		for (let j = 0; j < bytes; j++) hex += (n >> 16 - 8 * j & 255).toString(16).padStart(2, "0");
	}
	return hex;
}
const K = new Uint32Array([
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
]);
function sha256Hex(text) {
	const msg = new TextEncoder().encode(text);
	const bitLen = msg.length * 8;
	const padded = new Uint8Array(msg.length + 9 + 63 >> 6 << 6);
	padded.set(msg);
	padded[msg.length] = 128;
	const view = new DataView(padded.buffer);
	view.setUint32(padded.length - 8, Math.floor(bitLen / 2 ** 32));
	view.setUint32(padded.length - 4, bitLen >>> 0);
	const h = new Uint32Array([
		0x6a09e667,
		0xbb67ae85,
		0x3c6ef372,
		0xa54ff53a,
		0x510e527f,
		0x9b05688c,
		528734635,
		0x5be0cd19
	]);
	const w = /* @__PURE__ */ new Uint32Array(64);
	const rotr = (x, n) => x >>> n | x << 32 - n;
	for (let off = 0; off < padded.length; off += 64) {
		for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
		for (let i = 16; i < 64; i++) {
			const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3;
			const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10;
			w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
		}
		let [a, b, c, d, e, f, g, hh] = [
			h[0],
			h[1],
			h[2],
			h[3],
			h[4],
			h[5],
			h[6],
			h[7]
		];
		for (let i = 0; i < 64; i++) {
			const t1 = hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] >>> 0;
			const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
			hh = g;
			g = f;
			f = e;
			e = d + t1 >>> 0;
			d = c;
			c = b;
			b = a;
			a = t1 + t2 >>> 0;
		}
		h[0] = h[0] + a >>> 0;
		h[1] = h[1] + b >>> 0;
		h[2] = h[2] + c >>> 0;
		h[3] = h[3] + d >>> 0;
		h[4] = h[4] + e >>> 0;
		h[5] = h[5] + f >>> 0;
		h[6] = h[6] + g >>> 0;
		h[7] = h[7] + hh >>> 0;
	}
	return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("");
}
// src/registry.ts
/** Canonical serialization: sorted prefixes, scope fields in fixed order. */
function canonical(scope, namespaces) {
	const ns = Object.keys(namespaces).sort().map((k) => [k, namespaces[k]]);
	return JSON.stringify({
		tenant: scope.tenant,
		session: scope.session ?? null,
		ns
	});
}
/**
* Creates an immutable registry snapshot. The hash pins documents to this exact content and scope.
* A registry is NOT an authorization mechanism: resolving an alias never grants access to the entity.
*/
function createRegistry(namespaces, scope, id) {
	if (!scope || typeof scope.tenant !== "string" || scope.tenant === "") throw new TypeError("createRegistry: scope.tenant is required");
	const frozenNs = {};
	for (const [k, v] of Object.entries(namespaces)) frozenNs[k] = Object.freeze([...v]);
	const hash = sha256Hex(canonical(scope, frozenNs)).slice(0, 16);
	return Object.freeze({
		id: id ?? `r-${hash}`,
		scope: Object.freeze({ ...scope }),
		namespaces: Object.freeze(frozenNs),
		hash
	});
}
/** Recomputes the hash; false means the snapshot was tampered with or built inconsistently. */
function verifyRegistry(r) {
	return sha256Hex(canonical(r.scope, r.namespaces)).slice(0, 16) === r.hash;
}
// src/decode/decode.ts
const NON_CORE = /* @__PURE__ */ new Set([
	"dict",
	"rle",
	"sparse",
	"delta",
	"uuid58",
	"hex64",
	"rows"
]);
const ALIAS_RE = /^([A-Z]{1,3})([1-9][0-9]*)$/;
const DEC_LIT = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?$/;
const INT_LIT = /^-?(0|[1-9][0-9]*)$/;
const DATETIME_LIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/;
const DATE_LIT = /^\d{4}-\d{2}-\d{2}$/;
const DURATION_LIT = /^-?P(?!$)(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+(\.\d+)?S)?)?$/;
const B64U_LIT = /^[A-Za-z0-9_-]*$/;
/** Cells a spec list consumes per row: codec leaves and implicit labels take none, groups flatten, sub-tables take one. */
function countCells(list) {
	return list.reduce((a, s) => a + (s.kind === "gen" || s.kind === "label" && s.implicit ? 0 : s.kind === "group" ? countCells(s.sub) : 1), 0);
}
const MAX_SUB_DEPTH$1 = 8;
var Decoder = class {
	limits;
	registry;
	lines;
	i = 0;
	delim = ",";
	declared = /* @__PURE__ */ new Set();
	namespaces = /* @__PURE__ */ new Map();
	pending = [];
	totalValues = 0;
	/** characters of string values that codecs, prefixes and references add beyond the document text (T1) */
	expanded = 0;
	context = false;
	headerRegistry;
	constructor(text, limits, registry) {
		this.limits = limits;
		this.registry = registry;
		if (text.length > limits.maxDocumentLength) throw new AONError("AON_E_LIMIT_DOCUMENT_BYTES", `document longer than ${limits.maxDocumentLength}`);
		if (text.includes("\r")) throw new AONError("AON_E_SYNTAX_LINE_END", "CR line endings are not allowed; use LF");
		const raw = text.split("\n");
		this.lines = [];
		for (let n = 0; n < raw.length; n++) {
			const l = raw[n];
			if (l.length > limits.maxLineLength) throw new AONError("AON_E_LIMIT_LINE_LENGTH", `line longer than ${limits.maxLineLength}`, { line: n + 1 });
			const body = l.trimStart();
			if (body === "" || body.startsWith("#")) continue;
			const lead = l.slice(0, l.length - body.length);
			if (lead.includes("	")) throw new AONError("AON_E_SYNTAX_INDENT", "tab in indentation", { line: n + 1 });
			if (lead.length % 2) throw new AONError("AON_E_SYNTAX_INDENT", "indentation must be a multiple of 2 spaces", { line: n + 1 });
			if (/[ \t]$/.test(body)) throw new AONError("AON_E_SYNTAX_TRAILING_SPACE", "trailing whitespace", { line: n + 1 });
			const depth = lead.length / 2;
			if (depth > limits.maxDepth) throw new AONError("AON_E_LIMIT_DEPTH", `indentation depth exceeds ${limits.maxDepth}`, { line: n + 1 });
			this.lines.push({
				depth,
				text: body,
				no: n + 1
			});
		}
	}
	fail(code, msg, line) {
		const no = typeof line === "number" ? line : (line ?? this.lines[this.i])?.no;
		throw new AONError(code, msg, no !== void 0 ? { line: no } : {});
	}
	peek() {
		return this.lines[this.i];
	}
	header() {
		const l = this.peek();
		if (!l || !l.text.startsWith("@aon")) return;
		if (l.depth !== 0) this.fail("AON_E_SYNTAX_HEADER", "header must not be indented", l);
		const parts = l.text.split(" ");
		if (parts[0] !== "@aon" || !/^\d+\.\d+$/.test(parts[1] ?? "")) this.fail("AON_E_SYNTAX_HEADER", "expected `@aon <major>.<minor>`", l);
		const [major, minor] = parts[1].split(".").map(Number);
		if (major !== 0 || minor > 1) this.fail("AON_E_UNSUPPORTED_VERSION", `format version ${parts[1]} is not supported (this decoder reads 0.0–0.1)`, l);
		let rhash;
		let id;
		for (const p of parts.slice(2)) {
			const m = /^(profile|codecs|registry|rhash|delim)=(.+)$/.exec(p);
			if (!m) this.fail("AON_E_SYNTAX_HEADER", `unknown header parameter ${excerpt(p, 32)}`, l);
			const [, k, v] = m;
			if (k === "profile") {
				if (v !== "text" && v !== "context") this.fail("AON_E_SYNTAX_HEADER", `unknown profile ${excerpt(v, 32)}`, l);
				this.context = v === "context";
			} else if (k === "codecs") for (const c of v.split(",")) {
				if (!NON_CORE.has(c)) this.fail("AON_E_UNKNOWN_CODEC", `unknown codec ${excerpt(c, 32)}`, l);
				this.declared.add(c);
			}
			else if (k === "registry") {
				if (!/^[A-Za-z0-9._:-]{1,64}$/.test(v)) this.fail("AON_E_SYNTAX_HEADER", "invalid registry id", l);
				id = v;
			} else if (k === "rhash") {
				if (!/^[0-9a-f]{16}$/.test(v)) this.fail("AON_E_SYNTAX_HEADER", "rhash must be 16 lowercase hex chars", l);
				rhash = v;
			} else {
				if (v !== "comma" && v !== "tab") this.fail("AON_E_SYNTAX_HEADER", "delim must be comma or tab", l);
				this.delim = v === "tab" ? "	" : ",";
			}
		}
		this.i++;
		if (this.context) {
			if (!this.registry) this.fail("AON_E_REGISTRY_REQUIRED", "context-profile document: decode it with decodeContext() and the matching registry", l);
			if (!id || !rhash) this.fail("AON_E_SYNTAX_HEADER", "context profile requires registry= and rhash=", l);
			this.headerRegistry = {
				id,
				rhash
			};
			if (id !== this.registry.id || rhash !== this.registry.hash) this.fail("AON_E_REGISTRY_MISMATCH", "document is pinned to a different registry snapshot", l);
		}
	}
	requireCodec(name, line) {
		if (!this.declared.has(name)) this.fail("AON_E_UNKNOWN_CODEC", `codec/feature "${name}" used but not declared in the @aon header (codecs=${name})`, line);
	}
	defineNamespace(prefix, ids, line) {
		if (this.namespaces.has(prefix)) this.fail("AON_E_ALIAS_REDEFINED", `alias namespace ${prefix} defined twice`, line);
		this.namespaces.set(prefix, ids);
	}
	refsBlocks() {
		for (;;) {
			const l = this.peek();
			if (!l || !l.text.startsWith("@refs ")) return;
			const m = /^@refs ([A-Z]{1,3})\((\d{1,16})\)(?: ([a-z0-9]+))?$/.exec(l.text);
			if (!m || l.depth !== 0) this.fail("AON_E_SYNTAX_HEADER", "expected `@refs P(N) type`", l);
			const n = this.count(m[2], l);
			this.i++;
			const ids = [];
			for (let k = 1; k <= n; k++) {
				const row = this.peek();
				if (!row || row.depth !== 0) this.fail("AON_E_COUNT_MISMATCH", `@refs ${m[1]} declares ${n} rows, found ${k - 1}`, row ?? l);
				const cells = this.cells(row.text, row);
				if (cells.length !== 2 || cells[0] !== `${m[1]}${k}`) this.fail("AON_E_CODEC_INVALID", `legend row must be ${m[1]}${k},<value>`, row);
				const v = this.typed(cells[1], m[3], row);
				if (typeof v !== "string") this.fail("AON_E_TYPE", "legend values must be strings", row);
				ids.push(v);
				this.i++;
			}
			this.defineNamespace(m[1], ids, l);
		}
	}
	count(digits, line) {
		if (digits.length > 16) this.fail("AON_E_LIMIT_ARRAY_LENGTH", "declared count too large", line);
		const n = Number(digits);
		if (n > this.limits.maxArrayLength) this.fail("AON_E_LIMIT_ARRAY_LENGTH", `declared count ${n} exceeds maxArrayLength ${this.limits.maxArrayLength}`, line);
		return n;
	}
	/** Counts a generated value against maxExpandedLength and returns it (T1: `fmt`/`prefix`/constant bombs). */
	expand(v, line) {
		if (typeof v === "string") {
			this.expanded += v.length;
			if (this.expanded > this.limits.maxExpandedLength) this.fail("AON_E_LIMIT_TOTAL_VALUES", `codecs, prefixes and references expand beyond maxExpandedLength ${this.limits.maxExpandedLength} characters`, line);
		}
		return v;
	}
	addValues(n, line) {
		this.totalValues += n;
		if (this.totalValues > this.limits.maxTotalValues) this.fail("AON_E_LIMIT_TOTAL_VALUES", `document expands beyond maxTotalValues ${this.limits.maxTotalValues}`, line);
	}
	scalar(s, line, pos) {
		if (s.length > this.limits.maxStringLength) this.fail("AON_E_LIMIT_STRING_LENGTH", "string too long", line);
		if (s === "null") return null;
		if (s === "true") return true;
		if (s === "false") return false;
		if (NUMBER_RE.test(s)) return s === "-0" ? -0 : Number(s);
		if (s.startsWith("\"")) try {
			const v = JSON.parse(s);
			if (typeof v !== "string") throw new Error();
			return v;
		} catch {
			return this.fail("AON_E_SYNTAX_VALUE", `invalid quoted string ${excerpt(s, 40)}`, line);
		}
		if (s.startsWith("[") || s.startsWith("{")) {
			if (pos !== "cell") this.fail("AON_E_SYNTAX_VALUE", "a value starting with [ or { must be quoted (or use @json)", line);
			return parseStrictJSON(s, this.limits.maxDepth, line.no);
		}
		if (s.startsWith("%")) return this.literal(s, line);
		if (s.startsWith("@")) this.fail("AON_E_UNKNOWN_DIRECTIVE", `unknown keyword ${excerpt(s, 24)}`, line);
		if (s === "~") this.fail("AON_E_SYNTAX_VALUE", "`~` (absent) is only valid as a table cell", line);
		return s;
	}
	/** Typed literals. In 0.1 the JSON-model library returns non-f64 literals as validated strings. */
	literal(s, line) {
		const m = /^%(uuid|dec|big|f64|dt|date|dur|bin)\(([^)]*)\)$/.exec(s);
		if (!m) this.fail("AON_E_TYPE", `invalid typed literal ${excerpt(s, 40)}`, line);
		const [, tag, p] = m;
		if (!(tag === "uuid" && UUID_RE.test(p) || tag === "dec" && DEC_LIT.test(p) || tag === "big" && INT_LIT.test(p) || tag === "f64" && (p === "NaN" || p === "Inf" || p === "-Inf") || tag === "dt" && DATETIME_LIT.test(p) || tag === "date" && DATE_LIT.test(p) || tag === "dur" && DURATION_LIT.test(p) || tag === "bin" && B64U_LIT.test(p))) this.fail("AON_E_TYPE", `invalid %${tag} payload ${excerpt(p, 40)}`, line);
		if (tag === "f64") return p === "NaN" ? NaN : p === "Inf" ? 1e400 : -1e400;
		return p;
	}
	cells(s, line) {
		const out = [];
		const d = this.delim;
		let i = 0;
		for (;;) {
			const c = s[i];
			let end;
			if (c === "\"") {
				let j = i + 1;
				while (j < s.length && s[j] !== "\"") j += s[j] === "\\" ? 2 : 1;
				if (j >= s.length) this.fail("AON_E_SYNTAX_VALUE", "unterminated quoted cell", line);
				end = j + 1;
			} else if (c === "[" || c === "{") {
				const len = scanJSONValue(s, i);
				if (len < 0) this.fail("AON_E_SYNTAX_VALUE", "unbalanced JSON cell", line);
				end = i + len;
			} else {
				const j = s.indexOf(d, i);
				end = j < 0 ? s.length : j;
			}
			out.push(s.slice(i, end));
			if (end === s.length) return out;
			if (s[end] !== d) this.fail("AON_E_SYNTAX_VALUE", "unexpected characters after cell", line);
			i = end + 1;
		}
	}
	typed(c, type, line) {
		if (!type || type === "string" || c === "null" || c.startsWith("\"")) return this.scalar(c, line, "cell");
		switch (type) {
			case "uuid":
				if (!UUID_RE.test(c)) this.fail("AON_E_TYPE", `not a canonical lowercase uuid: ${excerpt(c, 40)}`, line);
				return c;
			case "decimal":
				if (!DEC_LIT.test(c)) this.fail("AON_E_TYPE", `not a decimal: ${excerpt(c, 40)}`, line);
				return c;
			case "int":
			case "bigint":
				if (!INT_LIT.test(c)) this.fail("AON_E_TYPE", `not an integer: ${excerpt(c, 40)}`, line);
				return type === "int" ? Number(c) : c;
			case "float":
				if (!NUMBER_RE.test(c)) this.fail("AON_E_TYPE", `not a number: ${excerpt(c, 40)}`, line);
				return c === "-0" ? -0 : Number(c);
			case "f64":
				if (c === "NaN") return NaN;
				if (c === "Inf") return 1e400;
				if (c === "-Inf") return -1e400;
				if (!NUMBER_RE.test(c)) this.fail("AON_E_TYPE", `not an f64: ${excerpt(c, 40)}`, line);
				return c === "-0" ? -0 : Number(c);
			case "bool":
				if (c !== "true" && c !== "false") this.fail("AON_E_TYPE", "not a bool", line);
				return c === "true";
			case "datetime":
				if (!DATETIME_LIT.test(c)) this.fail("AON_E_TYPE", `not an RFC 3339 datetime: ${excerpt(c, 40)}`, line);
				return c;
			case "date":
				if (!DATE_LIT.test(c)) this.fail("AON_E_TYPE", "not a date", line);
				return c;
			case "duration":
				if (!DURATION_LIT.test(c)) this.fail("AON_E_TYPE", "not an ISO 8601 duration", line);
				return c;
			case "binary":
				if (!B64U_LIT.test(c)) this.fail("AON_E_TYPE", "not base64url", line);
				return c;
			case "uuid58": {
				const u = uuidFromBase58(c);
				if (!u) this.fail("AON_E_TYPE", `invalid base58 uuid ${excerpt(c, 40)}`, line);
				return u;
			}
			case "hex64": {
				const h = base64UrlToHex(c);
				if (h === null || !B64U_LIT.test(c)) this.fail("AON_E_TYPE", "invalid base64url", line);
				return h;
			}
			default: return this.fail("AON_E_TYPE", `unknown type ${excerpt(type, 24)}`, line);
		}
	}
	splitTop(s, sep) {
		const out = [];
		let depth = 0;
		let q = false;
		let cur = "";
		for (let i = 0; i < s.length; i++) {
			const c = s[i];
			if (q) {
				cur += c;
				if (c === "\\") cur += s[++i] ?? "";
				else if (c === "\"") q = false;
				continue;
			}
			if (c === "\"") q = true;
			else if (c === "(" || c === "{" || c === "[") depth++;
			else if (c === ")" || c === "}" || c === "]") depth--;
			if (c === sep && depth === 0) {
				out.push(cur);
				cur = "";
			} else cur += c;
		}
		out.push(cur);
		return out;
	}
	spec(raw, n, line) {
		let m = /^@:([A-Z]{1,3})(=rows)?$/.exec(raw);
		if (m) {
			if (m[2]) this.requireCodec("rows", line);
			return {
				kind: "label",
				prefix: m[1],
				implicit: !!m[2]
			};
		}
		m = /^(.+)@:([A-Z]{1,3})$/.exec(raw);
		if (m) return {
			kind: "labelfield",
			key: this.key(m[1], line),
			prefix: m[2]
		};
		let key;
		let rest;
		let keyed = false;
		if (raw.startsWith("@key")) {
			keyed = true;
			key = "@key";
			rest = raw.slice(4);
		} else if (raw.startsWith("\"")) {
			let end = 1;
			while (end < raw.length && raw[end] !== "\"") end += raw[end] === "\\" ? 2 : 1;
			key = this.key(raw.slice(0, end + 1), line);
			rest = raw.slice(end + 1);
		} else {
			const km = /^([A-Za-z_][A-Za-z0-9_.-]*)(.*)$/.exec(raw);
			if (!km) this.fail("AON_E_SYNTAX_HEADER", `invalid column spec ${excerpt(raw, 40)}`, line);
			key = km[1];
			rest = km[2];
		}
		const tm0 = /^\[\]\{(.*)\}$/.exec(rest);
		if (tm0) {
			const sub = this.splitTop(tm0[1], ",").map((x) => this.spec(x, n, line));
			const check = (list) => {
				for (const c of list) {
					if (c.kind === "gen") this.fail("AON_E_SYNTAX_HEADER", "value codecs are not allowed inside a sub-table", line);
					if (c.kind === "label" || c.kind === "labelfield" || c.kind === "ref") this.fail("AON_E_SYNTAX_HEADER", "labels and references are not allowed inside a sub-table", line);
					if (c.kind === "cell" && (c.keyed || c.pre !== void 0)) this.fail("AON_E_SYNTAX_HEADER", "@key and prefix= are not allowed inside a sub-table", line);
					if (c.kind === "group") check(c.sub);
				}
			};
			check(sub);
			if (sub.length === 0) this.fail("AON_E_SYNTAX_HEADER", "a sub-table needs at least one field", line);
			return {
				kind: "subtable",
				key,
				sub
			};
		}
		const gm = /^\{(.*)\}$/.exec(rest);
		if (gm) {
			const sub = this.splitTop(gm[1], ",").map((x) => this.spec(x, n, line));
			for (const c of sub) if (c.kind !== "cell" && c.kind !== "gen" && c.kind !== "group" && c.kind !== "subtable") this.fail("AON_E_SYNTAX_HEADER", "labels and references are not allowed inside a column group", line);
			else if (c.kind === "cell" && c.keyed) this.fail("AON_E_SYNTAX_HEADER", "@key is not allowed inside a column group", line);
			if (sub.length === 0) this.fail("AON_E_SYNTAX_HEADER", "a column group needs at least one field", line);
			return {
				kind: "group",
				key,
				sub
			};
		}
		let pre;
		const pm = /^(.*?) prefix=("(?:[^"\\]|\\.)*")$/.exec(rest);
		if (pm) {
			rest = pm[1];
			pre = this.quoted(pm[2], "AON_E_SYNTAX_HEADER", "prefix", line);
		}
		let type;
		let dict;
		const dm = /^:dict\((.*)\)$/.exec(rest);
		if (dm) {
			this.requireCodec("dict", line);
			dict = this.splitTop(dm[1], ",").map((x) => this.scalar(x, line, "cell"));
			return {
				kind: "cell",
				key,
				type: "dict",
				dict
			};
		}
		const tm = /^:([a-z0-9]+)(?:\(([A-Z]{1,3})\))?(.*)$/.exec(rest);
		if (tm) {
			type = tm[1];
			rest = tm[3];
			if (type === "ref") {
				if (!tm[2] || rest) this.fail("AON_E_SYNTAX_HEADER", "expected ref(P)", line);
				return {
					kind: "ref",
					key,
					prefix: tm[2]
				};
			}
			if (type === "uuid58" || type === "hex64") this.requireCodec(type, line);
		}
		if (rest.startsWith("=")) return {
			kind: "gen",
			key,
			gen: this.codec(rest.slice(1), type, n, line)
		};
		if (rest !== "") this.fail("AON_E_SYNTAX_HEADER", `invalid column spec ${excerpt(raw, 40)}`, line);
		return {
			kind: "cell",
			key,
			...type ? { type } : {},
			...pre !== void 0 ? { pre } : {},
			...keyed ? { keyed: true } : {}
		};
	}
	codec(body, type, n, line) {
		const call = /^(seq|cycle|fmt|delta|rle|sparse)\((.*)\)$/.exec(body);
		const invalid = (msg) => this.fail("AON_E_CODEC_INVALID", msg, line);
		const seqFn = (args) => {
			if (args.length < 2 || args.length > 3 || !args.every((a) => INT_LIT.test(a))) invalid("seq(a,d[,k]) needs integer arguments");
			const [a, d, k = 1] = args.map(Number);
			if (k < 1) invalid("seq repeat k must be ≥ 1");
			const last = n > 0 ? a + Math.floor((n - 1) / k) * d : a;
			if (!Number.isSafeInteger(a) || !Number.isSafeInteger(last) || type === "int" && !Number.isSafeInteger(last)) invalid("seq overflows the safe integer range");
			return (i) => a + Math.floor(i / k) * d;
		};
		if (!call) {
			const v = this.typed(body, type, line);
			return () => v;
		}
		const [, fn, inner] = call;
		if (fn === "seq" && type === "datetime") {
			const [start, step, k] = this.splitTop(inner, ",");
			if (!start || !step || !(ISO_MS_RE.test(start) || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(start)) || !/^-?\d+(ms|s)$/.test(step)) invalid("datetime seq(t0,step[,k])");
			const withMs = ISO_MS_RE.test(start);
			const stepMs = step.endsWith("ms") ? Number(step.slice(0, -2)) : Number(step.slice(0, -1)) * 1e3;
			const f = seqFn([
				String(Date.parse(start)),
				String(stepMs),
				...k ? [k] : []
			]);
			return (i) => isoFromMs(f(i), withMs);
		}
		if (fn === "seq") return seqFn(this.splitTop(inner, ","));
		if (fn === "cycle") {
			const vals = this.splitTop(inner, ",").map((x) => this.typed(x, type, line));
			if (vals.length < 1) invalid("cycle needs values");
			return (i) => vals[i % vals.length];
		}
		if (fn === "fmt") {
			const [tpl, sq] = this.splitTop(inner, ",");
			if (!tpl?.startsWith("\"") || !sq) invalid("fmt(\"template\",seq(a,d[,k]))");
			const t = this.quoted(tpl, "AON_E_CODEC_INVALID", "fmt template", line);
			const holes = t.match(/\{(:0\d{1,2})?\}/g);
			if (!holes || holes.length !== 1) invalid("fmt template needs exactly one {} placeholder");
			const sm = /^seq\((.*)\)$/.exec(sq);
			if (!sm) invalid("fmt second argument must be seq(...)");
			const f = seqFn(this.splitTop(sm[1], ","));
			const pad = /\{:0(\d+)\}/.exec(t);
			return (i) => t.replace(/\{(:0\d+)?\}/, pad ? String(f(i)).padStart(Number(pad[1]), "0") : String(f(i)));
		}
		if (fn === "delta") {
			this.requireCodec("delta", line);
			const [first, ds, q] = this.splitTop(inner, ";");
			const deltas = ds ? ds.split(",") : [];
			if (deltas.length !== Math.max(0, n - 1)) invalid(`delta needs exactly ${Math.max(0, n - 1)} deltas, found ${deltas.length}`);
			if (!deltas.every((x) => INT_LIT.test(x))) invalid("delta values must be integers");
			if (type === "decimal") {
				if (!first || !DEC_LIT.test(first) || !q || !/^0\.0*1$/.test(q)) invalid("decimal delta(first;d…;0.0…1)");
				const scale = q.split(".")[1].length;
				if ((first.split(".")[1] ?? "").length !== scale) invalid("delta first value scale must match q");
				let cur = BigInt(first.replace(".", ""));
				const vals = [cur, ...deltas.map((x) => cur += BigInt(x))];
				const fmtDec = (v) => {
					const neg = v < 0n;
					const s = (neg ? -v : v).toString().padStart(scale + 1, "0");
					return (neg ? "-" : "") + s.slice(0, -scale) + "." + s.slice(-scale);
				};
				return (i) => fmtDec(vals[i]);
			}
			if (!first || !INT_LIT.test(first) || q !== "1") invalid("integer delta(first;d…;1)");
			let cur = Number(first);
			const vals = [cur, ...deltas.map((x) => cur += Number(x))];
			if (!vals.every(Number.isSafeInteger)) invalid("delta overflows the safe integer range");
			return (i) => vals[i];
		}
		if (fn === "rle") {
			this.requireCodec("rle", line);
			const runs = this.splitTop(inner, ",").map((r) => {
				const star = r.lastIndexOf("*");
				if (star < 1 || !INT_LIT.test(r.slice(star + 1))) invalid("rle run must be value*count");
				return {
					v: this.typed(r.slice(0, star), type, line),
					c: Number(r.slice(star + 1))
				};
			});
			if (runs.reduce((a, r) => a + r.c, 0) !== n) invalid(`rle counts must sum to ${n}`);
			const ends = [];
			runs.reduce((a, r) => (ends.push(a + r.c), a + r.c), 0);
			return (i) => {
				let lo = 0;
				let hi = ends.length - 1;
				while (lo < hi) {
					const mid = lo + hi >> 1;
					if (ends[mid] > i) hi = mid;
					else lo = mid + 1;
				}
				return runs[lo].v;
			};
		}
		this.requireCodec("sparse", line);
		const semi = inner.indexOf(";");
		if (semi < 0) invalid("sparse(default;i:v,…)");
		const dflt = this.typed(inner.slice(0, semi), type, line);
		const map = /* @__PURE__ */ new Map();
		let last = -1;
		const entries = inner.slice(semi + 1);
		if (entries) for (const e of this.splitTop(entries, ",")) {
			const c = e.indexOf(":");
			const idx = Number(e.slice(0, c));
			if (c < 1 || !INT_LIT.test(e.slice(0, c)) || idx <= last || idx >= n) invalid("sparse indices must be increasing and < N");
			last = idx;
			map.set(idx, this.typed(e.slice(c + 1), type, line));
		}
		return (i) => map.has(i) ? map.get(i) : dflt;
	}
	/** A JSON string literal from the header; malformed input is an AONError, never a native SyntaxError. */
	quoted(raw, code, what, line) {
		try {
			const v = JSON.parse(raw);
			if (typeof v === "string") return v;
		} catch {}
		return this.fail(code, `invalid ${what} string ${excerpt(raw, 40)}`, line);
	}
	key(raw, line) {
		if (raw.startsWith("\"")) try {
			return JSON.parse(raw);
		} catch {
			return this.fail("AON_E_SYNTAX_HEADER", `invalid quoted key ${excerpt(raw, 40)}`, line);
		}
		if (!/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(raw)) this.fail("AON_E_SYNTAX_HEADER", `invalid key ${excerpt(raw, 40)}`, line);
		return raw;
	}
	table(head, rowDepth, line) {
		const m = /^@table\((\d+)\)(?: (.*))?$/.exec(head);
		if (!m) this.fail("AON_E_SYNTAX_HEADER", "expected `@table(N) spec,…`", line);
		const n = this.count(m[1], line);
		const specs = m[2] ? this.splitTop(m[2], ",").map((s) => this.spec(s, n, line)) : [];
		const keyedGen = specs[0]?.kind === "gen" && /^@key(?![A-Za-z0-9_.-])/.test(m[2]) ? specs[0] : void 0;
		const keyed = specs[0]?.kind === "cell" && specs[0].keyed || keyedGen !== void 0;
		specs.forEach((s, idx) => {
			if ((s.kind === "label" || s.kind === "cell" && s.keyed) && idx !== 0) this.fail("AON_E_SYNTAX_HEADER", "@: label and @key must be the first spec", line);
		});
		this.addValues(n * Math.max(1, specs.length), line);
		const cellCount = countCells(specs);
		const rows = [];
		const rowKeys = [];
		const idxKeyedGen = keyedGen;
		for (let i = 0; i < n; i++) {
			let cells = [];
			let rowLine = line;
			if (cellCount > 0) {
				const l = this.peek();
				if (!l || l.depth !== rowDepth) this.fail("AON_E_COUNT_MISMATCH", `table declares ${n} rows, found ${i}`, l ?? line);
				rowLine = l;
				this.i++;
				cells = this.cells(l.text, l);
				if (cells.length !== cellCount) this.fail("AON_E_SYNTAX_CELL_COUNT", `row has ${cells.length} cells, header needs ${cellCount}`, l);
			}
			const o = {};
			const cur = { i: 0 };
			for (const s of specs) {
				if (s.kind === "label") {
					if (!s.implicit && cells[cur.i++] !== `${s.prefix}${i + 1}`) this.fail("AON_E_CODEC_INVALID", `label must be ${s.prefix}${i + 1}`, rowLine);
					continue;
				}
				if (s.kind === "gen") {
					if (idxKeyedGen === s) rowKeys.push(String(this.expand(s.gen(i), rowLine)));
					else defineProp(o, s.key, this.expand(s.gen(i), rowLine));
					continue;
				}
				if (s.kind === "group") {
					defineProp(o, s.key, this.group(s.sub, cells, cur, i, rowLine));
					continue;
				}
				if (s.kind === "subtable") {
					const c = cells[cur.i++];
					if (c === "~") continue;
					defineProp(o, s.key, c === "null" ? null : this.subtable(s.sub, c, rowLine, 1));
					continue;
				}
				const c = cells[cur.i++];
				if (s.kind === "labelfield") {
					if (c !== `${s.prefix}${i + 1}`) this.fail("AON_E_CODEC_INVALID", `label must be ${s.prefix}${i + 1}`, rowLine);
					const ids = this.contextIds(s.prefix, rowLine);
					if (ids[i] === void 0) this.fail("AON_E_ALIAS_UNDEFINED", `registry has no ${c}`, rowLine);
					defineProp(o, s.key, this.expand(ids[i], rowLine));
					continue;
				}
				if (c === "~") continue;
				if (s.kind === "ref") {
					if (c === "null") defineProp(o, s.key, null);
					else {
						if (!ALIAS_RE.test(c)) this.fail("AON_E_TYPE", `expected an alias like ${s.prefix}1, got ${excerpt(c, 24)}`, rowLine);
						this.pending.push({
							target: o,
							key: s.key,
							alias: c,
							line: rowLine.no
						});
						defineProp(o, s.key, null);
					}
					continue;
				}
				if (s.type === "dict") {
					if (!INT_LIT.test(c) || Number(c) >= s.dict.length) this.fail("AON_E_TYPE", "dict cell must be an index into the dictionary", rowLine);
					defineProp(o, s.key, this.expand(s.dict[Number(c)], rowLine));
					continue;
				}
				if (s.keyed) {
					const k = s.type ? this.typed(c, s.type, rowLine) : c.startsWith("\"") ? this.scalar(c, rowLine, "cell") : c;
					rowKeys.push(this.expand(s.pre ?? "", rowLine) + (typeof k === "string" ? k : c));
					continue;
				}
				if (s.pre !== void 0) {
					const rest = this.scalar(c, rowLine, "cell");
					if (typeof rest !== "string") this.fail("AON_E_TYPE", "prefix column cells must be strings", rowLine);
					defineProp(o, s.key, this.expand(s.pre, rowLine) + rest);
					continue;
				}
				defineProp(o, s.key, this.typed(c, s.type, rowLine));
			}
			rows.push(o);
		}
		const label = specs[0]?.kind === "label" ? specs[0] : void 0;
		if (label) {
			const idSpec = specs.find((s) => s.kind === "cell" && s.type === "uuid" && s.key === "id") ?? specs.find((s) => s.kind === "cell" && s.type === "uuid");
			if (!idSpec || idSpec.kind !== "cell") this.fail("AON_E_CODEC_INVALID", "a label column needs a uuid-typed id column", line);
			this.defineNamespace(label.prefix, rows.map((r) => r[idSpec.key]), line);
		}
		const lf = specs.find((s) => s.kind === "labelfield");
		if (lf) this.defineNamespace(lf.prefix, this.contextIds(lf.prefix, line).slice(0, n), line);
		if (keyed) {
			const obj = {};
			rows.forEach((r, i) => {
				const k = rowKeys[i];
				if (Object.prototype.hasOwnProperty.call(obj, k)) this.fail("AON_E_DUPLICATE_KEY", `duplicate @key ${excerpt(k, 40)}`, line);
				defineProp(obj, k, r);
			});
			return obj;
		}
		return rows;
	}
	/** Builds one row's object for a (possibly nested) column group, consuming its cells in order. */
	group(sub, cells, cur, row, line) {
		const g = {};
		for (const s of sub) {
			if (s.kind === "gen") {
				defineProp(g, s.key, this.expand(s.gen(row), line));
				continue;
			}
			if (s.kind === "group") {
				defineProp(g, s.key, this.group(s.sub, cells, cur, row, line));
				continue;
			}
			if (s.kind === "subtable") {
				const c = cells[cur.i++];
				if (c === "~") continue;
				defineProp(g, s.key, c === "null" ? null : this.subtable(s.sub, c, line, 1));
				continue;
			}
			if (s.kind !== "cell") this.fail("AON_E_SYNTAX_HEADER", "invalid field inside a column group", line);
			const c = cells[cur.i++];
			if (c === "~") continue;
			if (s.type === "dict") {
				if (!INT_LIT.test(c) || Number(c) >= s.dict.length) this.fail("AON_E_TYPE", "dict cell must be an index into the dictionary", line);
				defineProp(g, s.key, s.dict[Number(c)]);
				continue;
			}
			if (s.pre !== void 0) {
				const rest = this.scalar(c, line, "cell");
				if (typeof rest !== "string") this.fail("AON_E_TYPE", "prefix column cells must be strings", line);
				defineProp(g, s.key, this.expand(s.pre, line) + rest);
				continue;
			}
			defineProp(g, s.key, this.typed(c, s.type, line));
		}
		return g;
	}
	/** Splits on `sep` outside quoted strings and outside [ ] / { } nesting (sub-table rows and cells). */
	splitSub(s, sep, line) {
		const out = [];
		let depth = 0;
		let start = 0;
		for (let i = 0; i < s.length; i++) {
			const c = s[i];
			if (c === "\"") {
				i++;
				while (i < s.length && s[i] !== "\"") i += s[i] === "\\" ? 2 : 1;
				if (i >= s.length) this.fail("AON_E_SYNTAX_VALUE", "unterminated quoted string in sub-table", line);
			} else if (c === "[" || c === "{") depth++;
			else if (c === "]" || c === "}") depth--;
			else if (c === sep && depth === 0) {
				out.push(s.slice(start, i));
				start = i + 1;
			}
		}
		out.push(s.slice(start));
		return out;
	}
	/** Decodes one sub-table cell `[a,b|c,d]` (ADR-015). */
	subtable(sub, c, line, depth) {
		if (depth > MAX_SUB_DEPTH$1) this.fail("AON_E_LIMIT_DEPTH", `sub-tables nested deeper than ${MAX_SUB_DEPTH$1}`, line);
		if (!c.startsWith("[") || !c.endsWith("]")) this.fail("AON_E_TYPE", "a sub-table cell must be [..], [], null or ~", line);
		const inner = c.slice(1, -1);
		if (inner === "") return [];
		const rows = this.splitSub(inner, "|", line);
		this.addValues(rows.length * Math.max(1, sub.length), line);
		const need = countCells(sub);
		return rows.map((r) => {
			const cells = this.splitSub(r, ",", line);
			if (cells.length !== need) this.fail("AON_E_SYNTAX_CELL_COUNT", `sub-table row has ${cells.length} cells, header needs ${need}`, line);
			const o = {};
			const cur = { i: 0 };
			for (const s of sub) {
				if (s.kind === "group") {
					defineProp(o, s.key, this.group(s.sub, cells, cur, 0, line));
					continue;
				}
				const cell = cells[cur.i++];
				if (cell === "~") continue;
				if (s.kind === "subtable") {
					defineProp(o, s.key, cell === "null" ? null : this.subtable(s.sub, cell, line, depth + 1));
					continue;
				}
				if (s.kind !== "cell") this.fail("AON_E_SYNTAX_HEADER", "invalid field inside a sub-table", line);
				defineProp(o, s.key, this.typed(cell, s.type, line));
			}
			return o;
		});
	}
	contextIds(prefix, line) {
		if (!this.context || !this.registry) this.fail("AON_E_REGISTRY_REQUIRED", "label field columns need a context registry", line);
		const ids = this.registry.namespaces[prefix];
		if (!ids) this.fail("AON_E_ALIAS_UNDEFINED", `registry has no namespace ${prefix}`, line);
		return ids;
	}
	list(head, d, line) {
		const m = /^@list\((\d+)\)(?: (.*))?$/.exec(head);
		if (!m) this.fail("AON_E_SYNTAX_HEADER", "expected `@list(N)`", line);
		const n = this.count(m[1], line);
		this.addValues(n, line);
		if (m[2] !== void 0) {
			const cells = this.cells(m[2], line);
			if (cells.length !== n) this.fail("AON_E_COUNT_MISMATCH", `inline list declares ${n} items, found ${cells.length}`, line);
			return cells.map((c) => this.scalar(c, line, "cell"));
		}
		const out = [];
		for (let k = 0; k < n; k++) {
			const l = this.peek();
			if (!l || l.depth !== d + 1 || !l.text.startsWith("- ")) this.fail("AON_E_COUNT_MISMATCH", `list declares ${n} items, found ${k}`, l ?? line);
			out.push(this.item(l));
		}
		return out;
	}
	item(l) {
		const t = l.text.slice(2);
		const D = l.depth;
		if (t.startsWith("@table(")) {
			this.i++;
			return this.table(t, D + 1, l);
		}
		if (t.startsWith("@list(")) {
			this.i++;
			return this.list(t, D, l);
		}
		if (t === "{}") {
			this.i++;
			return {};
		}
		if (KEYENTRY_RE.test(t)) {
			this.lines[this.i] = {
				depth: D + 1,
				text: t,
				no: l.no
			};
			return this.object(D + 1);
		}
		this.i++;
		return this.scalar(t, l, "item");
	}
	object(d) {
		const o = {};
		for (;;) {
			const l = this.peek();
			if (!l || l.depth < d) break;
			if (l.depth > d) this.fail("AON_E_SYNTAX_INDENT", "unexpected indentation", l);
			if (l.text.startsWith("- ")) break;
			const m = KEYENTRY_RE.exec(l.text);
			if (!m) this.fail("AON_E_SYNTAX_VALUE", `expected \`key: value\`, got ${excerpt(l.text, 40)}`, l);
			const k = this.key(m[1], l);
			const rest = l.text.slice(m[0].length);
			if (Object.prototype.hasOwnProperty.call(o, k)) this.fail("AON_E_DUPLICATE_KEY", `duplicate key ${excerpt(k, 40)}`, l);
			this.i++;
			defineProp(o, k, this.value(rest, d, l));
		}
		return o;
	}
	value(rest, d, l) {
		if (rest === "") {
			const next = this.peek();
			if (!next || next.depth !== d + 1) this.fail("AON_E_SYNTAX_VALUE", "`key:` must be followed by a nested object (use `{}` for empty)", l);
			return this.object(d + 1);
		}
		if (rest === "{}") return {};
		if (rest.startsWith("@table(")) return this.table(rest, d, l);
		if (rest.startsWith("@list(")) return this.list(rest, d, l);
		if (rest.startsWith("@json ")) return parseStrictJSON(rest.slice(6), this.limits.maxDepth, l.no);
		return this.scalar(rest, l, "value");
	}
	document() {
		this.header();
		this.refsBlocks();
		const f = this.peek();
		let v;
		if (!f) v = {};
		else if (f.depth !== 0) this.fail("AON_E_SYNTAX_INDENT", "document must start at depth 0", f);
		else if (f.text.startsWith("@value ")) {
			this.i++;
			const rest = f.text.slice(7);
			v = rest === "{}" ? {} : this.scalar(rest, f, "value");
		} else if (f.text.startsWith("@json ")) {
			this.i++;
			v = parseStrictJSON(f.text.slice(6), this.limits.maxDepth, f.no);
		} else if (f.text.startsWith("@table(")) {
			this.i++;
			v = this.table(f.text, 0, f);
		} else if (f.text.startsWith("@list(")) {
			this.i++;
			v = this.list(f.text, -1, f);
		} else v = this.object(0);
		if (this.i < this.lines.length) this.fail("AON_E_SYNTAX_VALUE", "unexpected content after the document", this.peek());
		for (const p of this.pending) {
			const m = ALIAS_RE.exec(p.alias);
			const id = this.namespaces.get(m[1])?.[Number(m[2]) - 1];
			if (id === void 0) this.fail("AON_E_ALIAS_UNDEFINED", `alias ${p.alias} is not defined`, p.line);
			defineProp(p.target, p.key, this.expand(id, p.line));
		}
		return v;
	}
};
/** Decodes a self-contained AON Text document. Context-profile documents are rejected (use decodeContext). */
function decode(text, options = {}) {
	return new Decoder(text, resolveLimits(options.limits)).document();
}
/**
* Decodes a context-profile document with its registry. The registry must match the header (id + rhash),
* be internally consistent, and belong to the caller's scope (tenant, and session if the registry has one).
*/
function decodeContext(text, options) {
	const { registry, scope } = options;
	if (!registry || !scope?.tenant) throw new AONError("AON_E_REGISTRY_REQUIRED", "decodeContext needs { registry, scope }");
	if (!verifyRegistry(registry)) throw new AONError("AON_E_REGISTRY_MISMATCH", "registry snapshot failed its integrity check");
	if (registry.scope.tenant !== scope.tenant || registry.scope.session !== void 0 && registry.scope.session !== scope.session) throw new AONError("AON_E_REGISTRY_MISMATCH", "registry belongs to a different tenant or session");
	const dec = new Decoder(text, resolveLimits(options.limits), registry);
	const value = dec.document();
	if (dec.context && (dec.headerRegistry?.id !== registry.id || dec.headerRegistry?.rhash !== registry.hash)) throw new AONError("AON_E_REGISTRY_MISMATCH", "document is pinned to a different registry snapshot");
	return value;
}
// src/encode/columns.ts
const stepText = (ms) => ms % 1e3 === 0 ? `${ms / 1e3}s` : `${ms}ms`;
const seqArgs = (p) => `${p[0]},${p[1]}${p[2] > 1 ? "," + p[2] : ""}`;
const cellsLength = (cells) => cells.reduce((s, x) => s + x.length + 1, 0);
/** v_i = a + ⌊i/k⌋·d over all values; returns [a, d, k] or null. */
function seqParams(nums) {
	return seqParamsBy(nums.length, (i) => nums[i]);
}
/** seqParams over values produced on demand: stops at the first mismatch without computing the rest. */
function seqParamsBy(n, at) {
	if (n < 3) return null;
	const a = at(0);
	let k = 1;
	let vk = 0;
	while (k < n && (vk = at(k)) === a) k++;
	if (k === n) return null;
	const d = vk - a;
	for (let i = 0; i < n; i++) if (at(i) !== a + Math.floor(i / k) * d) return null;
	if (!Number.isSafeInteger(a + Math.floor((n - 1) / k) * d)) return null;
	return [
		a,
		d,
		k
	];
}
const sameValue = (a, b) => typeof a === "number" && typeof b === "number" ? Object.is(a, b) : a === b;
function analyzeColumn(name, vals, ctx) {
	const key = formatKey(name);
	const n = vals.length;
	const allPresent = vals.every((v) => v !== void 0);
	const raw = {
		spec: key,
		cell: (v) => formatScalar(v, "cell")
	};
	if (ctx.codecs && allPresent && n >= 2 && !ctx.isOwnerId) {
		const v0 = vals[0];
		if (vals.every((v) => sameValue(v, v0))) return { spec: `${key}=${formatScalar(v0, "spec")}` };
		if (vals.every((v) => Number.isSafeInteger(v) && !Object.is(v, -0))) {
			const p = seqParams(vals);
			if (p) return { spec: `${key}=seq(${seqArgs(p)})` };
		}
		if (vals.every((v) => typeof v === "string")) {
			const s = vals;
			const p = seqParamsBy(n, (i) => Date.parse(s[i]));
			const withMs = p !== null && s.every((x) => ISO_MS_RE.test(x));
			if (p && (withMs || s.every((x) => ISO_S_RE.test(x)))) {
				if (s.every((x, i) => x === isoFromMs(p[0] + Math.floor(i / p[2]) * p[1], withMs))) return { spec: `${key}:datetime=seq(${s[0]},${stepText(p[1])}${p[2] > 1 ? "," + p[2] : ""})` };
			}
			for (let period = 2; period <= Math.min(64, Math.floor(n / 2)); period++) {
				if (s[period] !== s[0]) continue;
				if (s.every((x, i) => x === s[i % period])) return { spec: `${key}=cycle(${s.slice(0, period).map((x) => formatScalar(x, "spec")).join(",")})` };
			}
			const fmt = fmtCodec(key, s);
			if (fmt) return fmt;
		}
	}
	const strs = vals.filter((v) => typeof v === "string");
	const present = vals.filter((v) => v !== void 0 && v !== null);
	const allStrings = strs.length > 0 && strs.length === present.length;
	let type = "";
	if (ctx.isOwnerId) type = "uuid";
	else if (ctx.types && allStrings) {
		if (strs.every((v) => UUID_RE.test(v))) type = "uuid";
		else if (strs.every((v) => DECIMAL_RE.test(v))) type = "decimal";
	}
	if (ctx.machine && ctx.codecs && allPresent && n >= 3) {
		if (type === "decimal" && strs.length === n) {
			const scale = strs[0].split(".")[1].length;
			if (strs.every((x) => x.split(".")[1].length === scale)) {
				const ints = strs.map((x) => BigInt(x.replace(".", "")));
				const deltas = ints.slice(1).map((x, i) => (x - ints[i]).toString());
				const spec = `${key}:decimal=delta(${strs[0]};${deltas.join(",")};0.${"0".repeat(scale - 1)}1)`;
				if (spec.length < cellsLength(strs)) return {
					spec,
					nonCore: "delta"
				};
			}
		}
		if (vals.every((v) => Number.isSafeInteger(v) && !Object.is(v, -0))) {
			const nums = vals;
			const spec = `${key}=delta(${nums[0]};${nums.slice(1).map((x, i) => x - nums[i]).join(",")};1)`;
			if (spec.length < cellsLength(nums.map(String))) return {
				spec,
				nonCore: "delta"
			};
		}
	}
	if (ctx.machine && !type && allStrings && strs.length === n && strs.every((v) => v.length >= 16 && v.length % 2 === 0 && /^[0-9a-f]+$/.test(v))) return {
		spec: `${key}:hex64`,
		cell: (v) => hexToBase64Url(v),
		nonCore: "hex64"
	};
	if (ctx.machine && type === "uuid" && !ctx.isOwnerId) return {
		spec: `${key}:uuid58`,
		cell: (v) => v === null ? "null" : uuidToBase58(v),
		nonCore: "uuid58"
	};
	if (type) return {
		spec: `${key}:${type}`,
		cell: (v) => typeof v === "string" ? v : formatScalar(v, "cell")
	};
	if (ctx.codecs && allStrings && strs.length === n && n >= 3) {
		let pre = strs[0];
		for (const x of strs) while (!x.startsWith(pre)) pre = pre.slice(0, -1);
		if (pre.length >= 4 && strs.every((x) => x.length > pre.length)) {
			const cells = strs.map((x) => formatScalar(x.slice(pre.length), "cell"));
			const plain = strs.map((x) => formatScalar(x, "cell"));
			if (cellsLength(cells) + pre.length + 12 < cellsLength(plain)) return {
				spec: `${key} prefix=${JSON.stringify(pre)}`,
				cellsAt: cells
			};
			return {
				spec: key,
				cellsAt: plain
			};
		}
	}
	return raw;
}
/** prefix + (optionally zero-padded) integer seq + suffix, verified exactly. */
function fmtCodec(key, s) {
	let pre = s[0];
	let suf = s[0];
	for (const x of s) {
		while (!x.startsWith(pre)) pre = pre.slice(0, -1);
		while (!x.endsWith(suf)) suf = suf.slice(1);
	}
	while (/\d$/.test(pre)) pre = pre.slice(0, -1);
	while (/^\d/.test(suf)) suf = suf.slice(1);
	if (pre.includes("{") || pre.includes("}") || suf.includes("{") || suf.includes("}")) return null;
	if (!seqParamsBy(s.length, (i) => Number(s[i].slice(pre.length, s[i].length - suf.length)))) return null;
	const mids = new Array(s.length);
	for (let i = 0; i < s.length; i++) {
		const m = s[i].slice(pre.length, s[i].length - suf.length);
		if (!/^\d{1,15}$/.test(m)) return null;
		mids[i] = m;
	}
	const width = mids[0].length;
	const padded = mids.every((m) => m.length === width) && mids.some((m) => m.length > 1 && m.startsWith("0"));
	if (!padded && !mids.every((m) => m === String(Number(m)))) return null;
	const p = seqParams(mids.map(Number));
	if (!p) return null;
	const render = (i) => {
		const v = String(p[0] + Math.floor(i / p[2]) * p[1]);
		return padded ? v.padStart(width, "0") : v;
	};
	if (!mids.every((m, i) => m === render(i))) return null;
	return { spec: `${key}=fmt(${JSON.stringify(pre + (padded ? `{:0${width}}` : "{}") + suf)},seq(${seqArgs(p)}))` };
}
// src/encode/refs.ts
const emptyPlan = () => ({
	owners: /* @__PURE__ */ new Map(),
	fk: /* @__PURE__ */ new Map()
});
function planRefs(root, profile) {
	const plan = emptyPlan();
	if (!isPlainObject(root)) return plan;
	const tables = Object.entries(root).filter((e) => Array.isArray(e[1]) && e[1].length > 0 && e[1].every((r) => isPlainObject(r)));
	const candidates = /* @__PURE__ */ new Map();
	for (const [name, rows] of tables) {
		const ids = rows.map((r) => own(r, "id"));
		if (ids.every((x) => typeof x === "string" && UUID_RE.test(x)) && new Set(ids).size === ids.length) candidates.set(name, ids);
	}
	if (candidates.size === 0) return plan;
	const idOwner = /* @__PURE__ */ new Map();
	for (const [name, ids] of candidates) for (const id of ids) idOwner.set(id, name);
	const fkByName = /* @__PURE__ */ new Map();
	const referenced = /* @__PURE__ */ new Set();
	for (const [name, rows] of tables) {
		const cols = /* @__PURE__ */ new Set();
		for (const r of rows) for (const k of Object.keys(r)) cols.add(k);
		for (const col of cols) {
			if (candidates.has(name) && col === "id") continue;
			let owner;
			let ok = true;
			for (const r of rows) {
				const v = own(r, col);
				if (v === void 0 || v === null) continue;
				const o = typeof v === "string" ? idOwner.get(v) : void 0;
				if (o === void 0 || owner !== void 0 && o !== owner) {
					ok = false;
					break;
				}
				owner = o;
			}
			if (!ok || owner === void 0) continue;
			referenced.add(owner);
			if (!fkByName.has(name)) fkByName.set(name, /* @__PURE__ */ new Map());
			fkByName.get(name).set(col, owner);
		}
	}
	const used = /* @__PURE__ */ new Set();
	for (const [name, ids] of candidates) {
		if (profile === "text" && !referenced.has(name)) continue;
		const letters = name.replace(/[^A-Za-z]/g, "").toUpperCase();
		if (!letters) continue;
		let prefix = letters[0];
		for (let i = 1; used.has(prefix) && i < letters.length; i++) prefix = letters[0] + letters[i];
		if (used.has(prefix)) continue;
		used.add(prefix);
		plan.owners.set(name, {
			prefix,
			idKey: "id",
			index: new Map(ids.map((id, i) => [id, i + 1]))
		});
	}
	for (const [name, cols] of fkByName) {
		const resolved = /* @__PURE__ */ new Map();
		for (const [col, ownerName] of cols) {
			const o = plan.owners.get(ownerName);
			if (o) resolved.set(col, o);
		}
		if (resolved.size) plan.fk.set(name, resolved);
	}
	return plan;
}
// src/encode/encode.ts
const indent = (d) => "  ".repeat(Math.max(0, d));
/** Rejects values outside the AON data model before any output is produced. */
function validateInput(v, maxDepth) {
	const stack = [];
	const keys = [];
	const fail = (code, msg) => {
		throw new AONError(code, msg, { path: keys.length ? "/" + keys.join("/") : "" });
	};
	const info = /* @__PURE__ */ new WeakMap();
	infoCache = info;
	const walk = (x, depth, store) => {
		if (x === null) return 8;
		const t = typeof x;
		if (t === "string") return (x.length + 2) * 2;
		if (t === "number") return !Number.isFinite(x) || Object.is(x, -0) ? 3 : 2;
		if (t === "boolean") return x ? 8 : 10;
		if (depth > maxDepth) fail("AON_E_LIMIT_DEPTH", `input nesting exceeds ${maxDepth}`);
		if (t !== "object") fail("AON_E_UNSUPPORTED_VALUE", `unsupported value of type ${t}`);
		const o = x;
		for (let i = 0; i < stack.length; i++) if (stack[i] === o) fail("AON_E_CYCLE", "circular reference");
		stack.push(o);
		let has = 0;
		let len = 2;
		let count = 0;
		if (Array.isArray(o)) for (let i = 0; i < o.length; i++) {
			keys.push(i);
			if (!(i in o)) fail("AON_E_UNSUPPORTED_VALUE", "sparse array hole");
			const c = walk(o[i], depth + 1, false);
			has |= c % 2;
			len += Math.floor(c / 2);
			count++;
			keys.pop();
		}
		else if (isPlainObject(o)) for (const k in o) {
			if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
			const val = o[k];
			keys.push(k);
			if (val === void 0) fail("AON_E_UNSUPPORTED_VALUE", "undefined value (omit the key instead)");
			const c = walk(val, depth + 1, true);
			has |= c % 2;
			len += Math.floor(c / 2) + k.length + 3;
			count++;
			keys.pop();
		}
		else fail("AON_E_UNSUPPORTED_VALUE", `unsupported object (${Object.prototype.toString.call(o)}); convert it to plain data first`);
		stack.pop();
		if (count > 1) len += count - 1;
		const code = len * 2 + has;
		if (store) info.set(o, code);
		return code;
	};
	walk(v, 0, false);
}
/** Table-eligible: non-empty objects, consistent key order, not too sparse. */
function tableColumns(rows) {
	const n = rows.length;
	if (n === 0) return null;
	const keyLists = new Array(n);
	for (let i = 0; i < n; i++) {
		const r = rows[i];
		if (!isPlainObject(r)) return null;
		const ks = Object.keys(r);
		if (ks.length === 0) return null;
		keyLists[i] = ks;
	}
	const objs = rows;
	const order = [];
	const pos = /* @__PURE__ */ new Map();
	const nestedCols = /* @__PURE__ */ new Set();
	let present = 0;
	for (let i = 0; i < n; i++) {
		const ks = keyLists[i];
		const r = objs[i];
		present += ks.length;
		let last = -1;
		for (const k of ks) {
			let p = pos.get(k);
			if (p === void 0) {
				p = order.length;
				pos.set(k, p);
				order.push(k);
			}
			if (p < last) return null;
			last = p;
			const v = r[k];
			if (v !== null && typeof v === "object") nestedCols.add(k);
		}
	}
	if (present < .3 * n * order.length) return null;
	for (const c of nestedCols) {
		const vals = objs.map((r) => own(r, c));
		if (vals.some((v) => v !== void 0 && !isPrimitive(v) && containsSpecialNumbers(v)) && !groupShape(vals)) return null;
	}
	return order;
}
const MAX_GROUP_DEPTH = 8;
/**
* Column-group shape when every value is a non-empty plain object with the same key order, and every
* sub-value is primitive in all rows, itself a group (ADR-014), or — when `st` is given — a sub-table
* (ADR-016). Without `st` (plain groups inside sub-tables, special-number checks) sub-tables are not allowed.
*/
function groupShape(vals, st, depth = 0) {
	if (depth >= MAX_GROUP_DEPTH || vals.length === 0) return null;
	const first = vals[0];
	if (!isPlainObject(first)) return null;
	const keys = Object.keys(first);
	if (keys.length === 0) return null;
	const sig = keys.join("\0");
	if (!vals.every((v) => isPlainObject(v) && Object.keys(v).join("\0") === sig)) return null;
	const shape = [];
	for (const k of keys) {
		const child = vals.map((v) => own(v, k));
		if (child.every((x) => isPrimitive(x))) {
			shape.push({ key: k });
			continue;
		}
		const sub = groupShape(child, st, depth + 1);
		if (sub) {
			shape.push({
				key: k,
				sub
			});
			continue;
		}
		const table = st ? subtableShape(child, st, 1) : null;
		if (!table) return null;
		shape.push({
			key: k,
			table
		});
	}
	return shape;
}
/** Spec text and per-row cell writers for a (possibly nested) column group; leaves use the normal codecs. */
function emitGroup(name, vals, shape, st) {
	const parts = [];
	const cells = [];
	for (const entry of shape) {
		const child = vals.map((v) => own(v, entry.key));
		if (entry.sub) {
			const inner = emitGroup(entry.key, child, entry.sub, st);
			parts.push(inner.spec);
			appendAll(cells, inner.cells);
			continue;
		}
		if (entry.table) {
			const t = entry.table;
			parts.push(formatKey(entry.key) + t.spec);
			cells.push((i) => subtableCell(child[i], t.shape));
			continue;
		}
		const col = analyzeColumn(entry.key, child, {
			codecs: st.s.codecs,
			types: st.s.types,
			machine: st.s.machine,
			isOwnerId: false
		});
		if (col.nonCore) st.nonCore.add(col.nonCore);
		parts.push(col.spec);
		if (col.cellsAt) {
			const a = col.cellsAt;
			cells.push((i) => a[i]);
		} else if (col.cell) {
			const f = col.cell;
			cells.push((i) => f(child[i]));
		}
	}
	return {
		spec: `${formatKey(name)}{${parts.join(",")}}`,
		cells
	};
}
const MAX_SUB_DEPTH = 6;
/**
* Sub-table shape when every present value is an array of non-empty plain objects with a consistent key
* order (the same eligibility as a top-level table). null and absent cells are allowed; empty arrays too.
*/
function subtableShape(vals, st, depth = 0) {
	if (depth >= MAX_SUB_DEPTH) return null;
	const present = vals.filter((v) => v !== void 0 && v !== null);
	if (present.length === 0 || !present.every((v) => Array.isArray(v))) return null;
	const elems = present.flat();
	if (elems.length === 0) return null;
	const order = tableColumns(elems);
	if (!order) return null;
	const objs = elems;
	const shape = [];
	const parts = [];
	for (const k of order) {
		const fv = objs.map((o) => own(o, k));
		if (fv.every((v) => isPrimitive(v))) {
			const col = analyzeColumn(k, fv, {
				codecs: false,
				types: st.s.types,
				machine: st.s.machine,
				isOwnerId: false
			});
			if (col.nonCore) st.nonCore.add(col.nonCore);
			const typed = col.spec !== formatKey(k) && col.cell ? col.cell : null;
			shape.push({
				key: k,
				kind: "leaf",
				typed
			});
			parts.push(col.spec);
			continue;
		}
		const g = fv.every((v) => v !== void 0) ? groupShape(fv) : null;
		if (g) {
			shape.push({
				key: k,
				kind: "group",
				shape: g
			});
			parts.push(groupSpecPlain(k, g));
			continue;
		}
		const sub = subtableShape(fv, st, depth + 1);
		if (sub) {
			shape.push({
				key: k,
				kind: "sub",
				sub: sub.shape
			});
			parts.push(formatKey(k) + sub.spec);
			continue;
		}
		shape.push({
			key: k,
			kind: "json"
		});
		parts.push(formatKey(k));
	}
	return {
		spec: `[]{${parts.join(",")}}`,
		shape
	};
}
/** Group spec without leaf codecs (used inside sub-tables). */
function groupSpecPlain(name, shape) {
	return `${formatKey(name)}{${shape.map((e) => e.sub ? groupSpecPlain(e.key, e.sub) : formatKey(e.key)).join(",")}}`;
}
function groupCellsPlain(v, shape, out) {
	for (const e of shape) {
		const x = own(v, e.key);
		if (e.sub) groupCellsPlain(x, e.sub, out);
		else out.push(formatScalar(x, "sub"));
	}
}
/** One sub-table cell: `[f1,f2|f1,f2]`, `[]`, `null` or `~`. */
function subtableCell(v, shape) {
	if (v === void 0) return "~";
	if (v === null) return "null";
	return `[${v.map((o) => {
		const cells = [];
		for (const f of shape) {
			const x = own(o, f.key);
			if (f.kind === "group") {
				groupCellsPlain(x, f.shape, cells);
				continue;
			}
			if (x === void 0) cells.push("~");
			else if (f.kind === "sub") cells.push(subtableCell(x, f.sub));
			else if (f.kind === "leaf") cells.push(f.typed && typeof x === "string" ? f.typed(x) : formatScalar(x, "sub"));
			else cells.push(isPrimitive(x) ? formatScalar(x, "sub") : JSON.stringify(x));
		}
		return cells.join(",");
	}).join("|")}]`;
}
function emitTable(rows, cols, head, rowDepth, st, tablePath, out) {
	const { s, plan } = st;
	const owner = s.refs && rows.length > 0 ? plan.owners.get(tablePath) : void 0;
	const fks = s.refs ? plan.fk.get(tablePath) : void 0;
	const specs = [];
	const cells = [];
	if (owner && s.profile === "text") {
		if (s.machine) {
			specs.push(`@:${owner.prefix}=rows`);
			st.nonCore.add("rows");
		} else {
			specs.push(`@:${owner.prefix}`);
			cells.push((_, i) => `${owner.prefix}${i + 1}`);
		}
	}
	if (owner && s.profile === "context") st.registry[owner.prefix] = rows.map((r) => own(r, owner.idKey));
	for (const c of cols) {
		const vals = rows.map((r) => own(r, c));
		if (owner && s.profile === "context" && c === owner.idKey) {
			specs.push(`${formatKey(c)}@:${owner.prefix}`);
			cells.push((_, i) => `${owner.prefix}${i + 1}`);
			continue;
		}
		const fk = fks?.get(c);
		if (fk) {
			specs.push(`${formatKey(c)}:ref(${fk.prefix})`);
			cells.push((_, i) => {
				const v = vals[i];
				return v === void 0 ? "~" : v === null ? "null" : `${fk.prefix}${fk.index.get(v)}`;
			});
			continue;
		}
		if (vals.some((v) => v !== void 0 && !isPrimitive(v))) {
			const sub = subtableShape(vals, st);
			if (sub) {
				specs.push(formatKey(c) + sub.spec);
				cells.push((_, i) => subtableCell(vals[i], sub.shape));
				continue;
			}
			const shape = groupShape(vals, st);
			if (shape) {
				const g = emitGroup(c, vals, shape, st);
				specs.push(g.spec);
				for (const f of g.cells) cells.push((_, i) => f(i));
			} else {
				specs.push(formatKey(c));
				cells.push((_, i) => {
					const v = vals[i];
					return v === void 0 ? "~" : isPrimitive(v) ? formatScalar(v, "cell") : JSON.stringify(v);
				});
			}
			continue;
		}
		const col = analyzeColumn(c, vals, {
			codecs: s.codecs,
			types: s.types,
			machine: s.machine,
			isOwnerId: !!owner && s.profile === "text" && c === owner.idKey
		});
		if (col.nonCore) st.nonCore.add(col.nonCore);
		specs.push(col.spec);
		if (col.cellsAt) {
			const a = col.cellsAt;
			cells.push((_, i) => a[i]);
		} else if (col.cell) {
			const f = col.cell;
			cells.push((_, i) => {
				const v = vals[i];
				return v === void 0 ? "~" : f(v);
			});
		}
	}
	out.push(`${head}@table(${rows.length})${specs.length ? " " + specs.join(",") : ""}`);
	if (cells.length) {
		const pad = indent(rowDepth);
		const m = cells.length;
		for (let i = 0; i < rows.length; i++) {
			const r = rows[i];
			let line = pad + cells[0](r, i);
			for (let j = 1; j < m; j++) line += "," + cells[j](r, i);
			out.push(line);
		}
	}
}
function emitArray(arr, head, depth, st, path, out, rowDepth) {
	const cols = tableColumns(arr);
	if (cols) return emitTable(arr, cols, head, rowDepth, st, path, out);
	if (arr.every((v) => isPrimitive(v))) {
		out.push(`${head}@list(${arr.length})${arr.length ? " " + arr.map((v) => formatScalar(v, "cell")).join(",") : ""}`);
		return;
	}
	out.push(`${head}@list(${arr.length})`);
	for (const item of arr) emitItem(item, depth + 1, st, out);
}
function emitItem(v, d, st, out) {
	const dash = indent(d) + "- ";
	if (isPrimitive(v)) return void out.push(dash + formatScalar(v, "item"));
	if (Array.isArray(v)) return emitArray(v, dash, d, st, "", out, d + 1);
	if (Object.keys(v).length === 0) return void out.push(dash + "{}");
	const sub = [];
	emitEntries(v, d + 1, st, "", sub);
	sub[0] = dash + sub[0].slice((d + 1) * 2);
	appendAll(out, sub);
}
function emitEntries(o, d, st, parentPath, out) {
	for (const [k, v] of Object.entries(o)) {
		const head = `${indent(d)}${formatKey(k)}: `;
		const path = d === 0 && parentPath === "" ? k : `${parentPath}.${k}`;
		if (isPrimitive(v)) {
			out.push(head + formatScalar(v, "value"));
			continue;
		}
		if (!Array.isArray(v) && Object.keys(v).length === 0) {
			out.push(head + "{}");
			continue;
		}
		const lines = [];
		const keyedCols = !Array.isArray(v) && Object.keys(v).length >= 2 ? tableColumns(Object.values(v)) : null;
		if (keyedCols && !keyedCols.includes("@key")) {
			emitTable(Object.entries(v).map(([kk, r]) => ({
				"@key": kk,
				...r
			})), ["@key", ...keyedCols], head, d, st, path, lines);
			lines[0] = lines[0].replace(/ "@key"(?=[,:= ]|$)/, " @key");
		} else if (Array.isArray(v)) emitArray(v, head, d, st, path, lines, d);
		else {
			lines.push(`${indent(d)}${formatKey(k)}:`);
			emitEntries(v, d + 1, st, path, lines);
		}
		const carriesRefs = st.s.refs && (st.plan.owners.has(path) || st.plan.fk.has(path));
		if (st.s.jsonFallback && !carriesRefs && !containsSpecialNumbers(v)) {
			const aonLen = lines.reduce((a, l) => a + l.length + 1, 0);
			const lb = infoCache?.get(v);
			const alt = lb !== void 0 && head.length + 6 + Math.floor(lb / 2) + 1 >= aonLen ? "" : head + "@json " + JSON.stringify(v);
			if (alt && alt.length + 1 < aonLen) {
				out.push(alt);
				continue;
			}
		}
		appendAll(out, lines);
	}
}
/** −0, NaN and ±Infinity cannot be represented inside `@json` (JSON value model). */
let infoCache = null;
function containsSpecialNumbers(v) {
	if (typeof v === "number") return !Number.isFinite(v) || Object.is(v, -0);
	if (v === null || typeof v !== "object") return false;
	const cached = infoCache?.get(v);
	if (cached !== void 0) return cached % 2 === 1;
	return Array.isArray(v) ? v.some(containsSpecialNumbers) : Object.values(v).some(containsSpecialNumbers);
}
function run(value, s, maxDepth) {
	validateInput(value, maxDepth);
	const st = {
		s,
		plan: s.refs ? planRefs(value, s.profile) : emptyPlan(),
		registry: {},
		nonCore: /* @__PURE__ */ new Set()
	};
	const body = [];
	if (isPlainObject(value) && Object.keys(value).length > 0) emitEntries(value, 0, st, "", body);
	else if (Array.isArray(value)) emitArray(value, "", -1, st, "", body, 0);
	else body.push("@value " + (isPlainObject(value) ? "{}" : formatScalar(value, "value")));
	return {
		body,
		st
	};
}
const settingsFrom = (o, profile, refs) => ({
	profile,
	codecs: o.codecs ?? true,
	types: o.types ?? true,
	refs,
	jsonFallback: o.jsonFallback ?? true,
	machine: o.target === "machine"
});
const header = (nonCore, extra = []) => {
	const params = [...extra];
	if (nonCore.size) params.push(`codecs=${[...nonCore].sort().join(",")}`);
	return params.length || nonCore.size ? [`@aon 0.1${params.length ? " " + params.join(" ") : ""}`] : [];
};
/**
* Encodes a value as AON Text (self-contained, text profile).
*
* @example
* encode({ users: [{ id: 1, name: "An", active: true }, { id: 2, name: "Binh", active: true }] })
* // users: @table(2) id=seq(1,1),name,active=true
* // An
* // Binh
*/
function encode(value, options = {}) {
	const { body, st } = run(value, settingsFrom(options, "text", options.refs ?? true), checkMaxDepth(options.maxDepth ?? 64));
	return joinOutput(header(st.nonCore), body);
}
/** out.push(...items) without spreading: spreading a very large array overflows the call stack. */
function appendAll(out, items) {
	for (let i = 0; i < items.length; i++) out.push(items[i]);
}
/** header lines + body lines, newline-separated (without copying the body array). */
function joinOutput(h, body) {
	if (h.length === 0) return body.join("\n");
	return body.length ? h.join("\n") + "\n" + body.join("\n") : h.join("\n");
}
/**
* Encodes with the context profile: owned uuid id columns move into a registry snapshot, the payload keeps
* only aliases. Decoding requires the same registry (and scope) — without it the data is unrecoverable by design.
*/
function encodeContext(value, options) {
	if (!options?.scope?.tenant) throw new TypeError("encodeContext: options.scope.tenant is required");
	const { body, st } = run(value, settingsFrom(options, "context", true), checkMaxDepth(options.maxDepth ?? 64));
	const registry = createRegistry(st.registry, options.scope, options.registryId);
	return {
		payload: joinOutput(Object.keys(st.registry).length ? header(st.nonCore, [
			"profile=context",
			`registry=${registry.id}`,
			`rhash=${registry.hash}`
		]) : header(st.nonCore), body),
		registry
	};
}
// src/index.ts
/**
* AON — Adaptive Object Notation (format 0.1, library alpha).
* Token-efficient, lossless, reference-aware text serialization for AI systems.
*
* @example
* import { encode, decode } from "@aon-format/aon";
* const text = encode({ users: [{ id: 1, name: "An" }, { id: 2, name: "Binh" }] });
* const back = decode(text); // deep-equal to the input, key order included
*/
/** Format version written and read by this library. */
const FORMAT_VERSION = "0.1";
/** Checks a self-contained document without returning its value. Never throws for invalid input. */
function validate(text, options = {}) {
	try {
		decode(text, options);
		return { ok: true };
	} catch (e) {
		if (e instanceof AONError) return {
			ok: false,
			error: e
		};
		throw e;
	}
}
export { AONError, DEFAULT_LIMITS, FORMAT_VERSION, createRegistry, decode, decodeContext, encode, encodeContext, validate, verifyRegistry };
