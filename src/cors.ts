import type { IncomingMessage, ServerResponse } from "node:http";

export type StaticOrigin = boolean | string | RegExp | Array<boolean | string | RegExp>;
export type CustomOrigin = (
	requestOrigin: string | undefined,
	callback: (err: Error | null, origin?: StaticOrigin) => void,
) => void;

export type CorsOptions = {
	origin?: StaticOrigin | CustomOrigin;
	methods?: string | string[];
	allowedHeaders?: string | string[];
	exposedHeaders?: string | string[];
	credentials?: boolean;
	maxAge?: number;
	preflightContinue?: boolean;
	optionsSuccessStatus?: number;
};

const cors = (options: CorsOptions = {}) => {
	const {
		origin = "*",
		methods = "GET,HEAD,PUT,PATCH,POST,DELETE",
		allowedHeaders,
		exposedHeaders,
		credentials = false,
		maxAge,
		preflightContinue = false,
		optionsSuccessStatus = 204,
	} = options;

	return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
		const requestOrigin = req.headers.origin;
		let allowOrigin: string | undefined;

		// Resolve allowed origin
		if (typeof origin === "function") {
			await new Promise<void>((resolve) => {
				origin(requestOrigin, (err, allowed) => {
					if (!err && allowed) allowOrigin = Array.isArray(allowed) ? requestOrigin : String(allowed);
					resolve();
				});
			});
		} else if (Array.isArray(origin)) {
			if (origin.some((o) => o === requestOrigin || (o instanceof RegExp && requestOrigin && o.test(requestOrigin)))) {
				allowOrigin = requestOrigin;
			}
		} else if (origin === true || origin === "*") {
			allowOrigin = "*";
		} else if (typeof origin === "string" || origin instanceof RegExp) {
			if (origin === requestOrigin || (origin instanceof RegExp && requestOrigin && origin.test(requestOrigin))) {
				allowOrigin = requestOrigin;
			}
		}

		if (allowOrigin) res.setHeader("Access-Control-Allow-Origin", allowOrigin);
		if (credentials) res.setHeader("Access-Control-Allow-Credentials", "true");
		if (exposedHeaders)
			res.setHeader(
				"Access-Control-Expose-Headers",
				Array.isArray(exposedHeaders) ? exposedHeaders.join(",") : exposedHeaders,
			);

		// Handle preflight (OPTIONS)
		if (req.method === "OPTIONS") {
			res.setHeader("Access-Control-Allow-Methods", Array.isArray(methods) ? methods.join(",") : methods);
			if (allowedHeaders)
				res.setHeader(
					"Access-Control-Allow-Headers",
					Array.isArray(allowedHeaders) ? allowedHeaders.join(",") : allowedHeaders,
				);
			if (maxAge) res.setHeader("Access-Control-Max-Age", String(maxAge));

			if (!preflightContinue) {
				res.writeHead(optionsSuccessStatus);
				res.end();
			}
		}
	};
};

export default cors;
