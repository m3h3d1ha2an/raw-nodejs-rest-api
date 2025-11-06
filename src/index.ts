import cors from "./cors.js";
import masar from "./masar.js";

const app = masar();

app.use(cors({ origin: "http://localhost:5173" }));

app.listen(3000, () => {
	console.log("Server is running on port 3000");
});
