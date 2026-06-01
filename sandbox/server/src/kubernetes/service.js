import { k8sCoreApi } from "./client";

export const createService = async (sandboxId) => {
    const serviceMenifest = {
        metadata: {
            name: `sandbox-service`,
            labels: {
                app: 'sandbox',
                id: `sandbox-${sandboxId}`
            }
        },
        spec: {
            selector: {
                app: 'sandbox',
                id: `sandbox-${sandboxId}`
            },
            ports: [
                {
                    name: "http",
                    port: 80,
                    targetPort: 5173,
                    protocol: "TCP"
                }
            ],
            type: "ClusterIP"
        }
    }


    const response = await k8sCoreApi.createNamespacedService({
        namespace: "defualt",
        body: serviceMenifest
    })
    return response;
} 