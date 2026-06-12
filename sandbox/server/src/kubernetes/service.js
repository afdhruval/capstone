import { k8sCoreV1Api } from "./config.js";

export const createService = async (sandboxId) => {
  const serviceMenifest = {
    metadata: {
      name: `sandbox-service-${sandboxId}`,
      labels: {
        app: "sandbox",
        id: `sandbox-${sandboxId}`,
      },
    },
    spec: {
      selector: {
        app: "sandbox",
        id: `sandbox-${sandboxId}`,
      },
      ports: [
        {
          name: "http",
          port: 80,
          targetPort: 5173,
          protocol: "TCP",
        },
        {
          name: "agent-http",
          port: 3000,
          targetPort: 3000,
          protocol: "TCP"
        }
      ],
      type: "ClusterIP",
    },
  };

  const response = await k8sCoreV1Api.createNamespacedService({
    namespace: "default",
    body: serviceMenifest,
  });

  return response;
};
