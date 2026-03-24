import app from "./app.js";
import connectDB from "./config/db.js";
import logger from "./utils/logger.js";

connectDB();

app.listen(process.env.PORT, () => {
  logger.info(`Server running on ${process.env.PORT}`);
});