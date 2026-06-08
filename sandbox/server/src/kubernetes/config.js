// Import the official Kubernetes client library to interact with the K8s API
import * as k8sApi from "@kubernetes/client-node";

// Initialize an empty KubeConfig object to manage cluster connection details
const kc = new k8sApi.KubeConfig();

// Automatically load Kubernetes credentials from the default environment
// (Uses ~/.kube/config locally, or the ServiceAccount token when running inside a Pod)
kc.loadFromDefault();

// Create and export a CoreV1Api instance which provides methods to manage K8s resources like Pods and Services
export const k8sCoreV1Api = kc.makeApiClient(k8sApi.CoreV1Api);
