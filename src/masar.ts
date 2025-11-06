import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

export type RequestHandler = (request: IncomingMessage, response: ServerResponse) => void | Promise<void>;

const masar = () => {
	const routes: Map<string, RequestHandler> = new Map();
	const middlewares: RequestHandler[] = [];
	const notFound = Buffer.from(JSON.stringify({ error: "Not Found" }));
	const jsonHeaders = { "Content-Type": "application/json" };

	const app = (request: IncomingMessage, response: ServerResponse) => {
		const { url, method } = request;
		if (!method || !url) return;
		for (const middleware of middlewares) {
			middleware(request, response);
			if (response.writableEnded) return;
		}
		const handler = routes.get(`${method}:${url}`);
		if (handler) return handler(request, response);
		if (!response.writableEnded) {
			response.writeHead(404, jsonHeaders);
			response.end(notFound);
		}
	};

	const tryCatch =
		(handler: RequestHandler): RequestHandler =>
		async (request, response) => {
			try {
				await handler(request, response);
			} catch (error) {
				console.error(error);
				response.writeHead(500, jsonHeaders);
				response.end(JSON.stringify({ error: "Internal Server Error" }));
			}
		};

	const addRoute = (method: string, path: string, handler: RequestHandler) => {
		return routes.set(`${method}:${path}`, tryCatch(handler));
	};
	const get = (path: string, handler: RequestHandler) => addRoute("GET", path, handler);
	const post = (path: string, handler: RequestHandler) => addRoute("POST", path, handler);
	const patch = (path: string, handler: RequestHandler) => addRoute("PATCH", path, handler);
	const remove = (path: string, handler: RequestHandler) => addRoute("DELETE", path, handler);
	const use = (handler: RequestHandler) => middlewares.push(tryCatch(handler));
	const listen = (port: number, callback: () => void) => createServer(app).listen(port, callback);
	return { get, post, patch, delete: remove, use, listen };
};

export default masar;
