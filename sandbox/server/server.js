// Import the configured Express application from the src/app.js file
import app from "./src/app.js";

// Start the Node.js HTTP server to listen for incoming connections on port 3000
app.listen(3000, () => {
  // Log a confirmation message to the console once the server is successfully running
  console.log("server is running on 3000");
});
