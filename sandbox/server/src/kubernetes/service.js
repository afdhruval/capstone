// Import the configured Kubernetes Core V1 API client
import { k8sCoreV1Api } from "./config.js";

// Export an asynchronous function to dynamically create a Kubernetes Service for a sandbox Pod
export const createService = async (sandboxId) => {
  // Define the Kubernetes Service manifest (equivalent to a YAML configuration)
  const serviceMenifest = {
    metadata: {
      // Create a unique service name matching the specific sandbox ID
      name: `sandbox-service-${sandboxId}`,
      labels: {
        // Apply labels for organization and filtering
        app: "sandbox",
        id: `sandbox-${sandboxId}`,
      },
    },
    spec: {
      // Define which pods this service should route traffic to (matches the Pod labels defined in pod.js)
      selector: {
        app: "sandbox",
        id: `sandbox-${sandboxId}`,
      },
      ports: [
        {
          // Name of the port configuration
          name: "http",
          // The port exposed by this service within the cluster
          port: 80,
          // The target port on the actual Pod where traffic will be sent (Vite default port)
          targetPort: 5173,
          // Define the protocol used for this port
          protocol: "TCP",
        },
      ],
      // Use ClusterIP to make this service only reachable from within the Kubernetes cluster
      type: "ClusterIP",
    },
  };

  // Call the Kubernetes API to create the Service in the "default" namespace
  const response = await k8sCoreV1Api.createNamespacedService({
    namespace: "default",
    body: serviceMenifest,
  });
  
  // Return the API response for further handling by the caller
  return response;
};
