const app = require("./app");
const cors = require("cors");

const PORT = process.env.PORT;

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN.split(",");

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: "GET,POST,PUT,DELETE",
    allowedHeaders: "Content-Type,Authorization",
    credentials: true,
  })
);

app.listen(PORT, () => {
  console.log(`✅ Server running on ${PORT}`);
});
