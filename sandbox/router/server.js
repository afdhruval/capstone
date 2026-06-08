// Import the configured Express router application from the src/app.js file
import app from "./src/app.js";

// Start the Node.js HTTP server to listen for incoming connections on port 3000
// Note: In production Kubernetes, this would likely be exposed via a LoadBalancer or NodePort
app.listen(3000, () => {
    // Log a confirmation message to the console once the router server is successfully active
    console.log("sandbox router is running on 3000 port");
})