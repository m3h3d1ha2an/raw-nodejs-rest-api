import { readFileSync } from "node:fs";
import { createSecureServer } from "node:http2";
import path from "node:path";

const server = createSecureServer({
	key: readFileSync(path.join(process.cwd(), "certs/key.pem")),
	cert: readFileSync(path.join(process.cwd(), "certs/cert.pem")),
});

server.on("stream", (stream, _headers) => {
	stream.respond({
		"content-type": "application/json",
		":status": 200,
	});
	stream.end(JSON.stringify({ message: "Server started successfully" }));
});

server.listen(8443, () => {
	console.log("Server listening on port 8443");
});
