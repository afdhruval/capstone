# Capstone Project Architecture

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Architecture](https://img.shields.io/badge/architecture-Microservices-orange)
![Kubernetes](https://img.shields.io/badge/kubernetes-integrated-326ce5.svg?logo=kubernetes)

## 🏗️ Enterprise Architecture Diagram

```mermaid
graph TD
    %% Styling
    classDef user fill:#2563eb,stroke:#1e40af,stroke-width:2px,color:#fff
    classDef ingress fill:#059669,stroke:#047857,stroke-width:2px,color:#fff
    classDef k8s fill:#326ce5,stroke:#1e40af,stroke-width:2px,color:#fff
    classDef nodejs fill:#16a34a,stroke:#15803d,stroke-width:2px,color:#fff
    classDef planned fill:#64748b,stroke:#475569,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
    classDef db fill:#0f766e,stroke:#115e59,stroke-width:2px,color:#fff
    classDef react fill:#0ea5e9,stroke:#0369a1,stroke-width:2px,color:#fff
    classDef pod fill:#eab308,stroke:#ca8a04,stroke-width:2px,color:#fff

    %% External
    User((🧑‍💻 User / Developer)):::user

    %% Kubernetes Cluster
    subgraph K8sCluster ["Kubernetes Cluster (Minikube / Cloud K8s)"]
        direction TB

        Ingress["🌐 NGINX Ingress Controller<br/>(Traffic Routing)"]:::ingress
        
        %% Main Sandbox Service
        subgraph Orchestration ["Sandbox Orchestration Engine"]
            direction TB
            SandboxSvc["🔌 Sandbox Service<br/>(ClusterIP :80)"]:::k8s
            SandboxAPI["⚙️ Sandbox API Server<br/>(Node.js / Express :3000)"]:::nodejs
            K8sClient["🤖 K8s Client-Node API"]:::k8s
            
            SandboxSvc --> SandboxAPI
            SandboxAPI --> K8sClient
        end

        %% Future Microservices
        subgraph PlannedServices ["Supporting Microservices (Planned)"]
            direction TB
            Auth["🛡️ Auth Service"]:::planned
            AI["🧠 AI Orchestration"]:::planned
            Notif["🔔 Notifications"]:::planned
        end

        %% Database Layer
        subgraph Database ["Data Persistence"]
            MongoDB[("🗄️ MongoDB<br/>(Users, States, Metadata)")]:::db
        end

        %% Dynamically created pods
        subgraph DynamicSandboxes ["Dynamically Provisioned Sandboxes"]
            direction LR
            Pod1["📦 User Sandbox Pod 1<br/>(React / Vite :5173)"]:::react
            Pod2["📦 User Sandbox Pod N<br/>(React / Vite :5173)"]:::react
            
            DynamicSvc1["🔌 Dynamic K8s Svc<br/>(For Sandbox 1)"]:::k8s
            DynamicSvc2["🔌 Dynamic K8s Svc<br/>(For Sandbox N)"]:::k8s

            DynamicSvc1 -.-> Pod1
            DynamicSvc2 -.-> Pod2
        end
        
        %% K8s Control Plane
        K8sControlPlane["⚙️ K8s API Server<br/>(Control Plane)"]:::k8s

    end

    %% Connections
    User -->|HTTP/HTTPS Request| Ingress
    Ingress -->|Path '/'| SandboxSvc
    Ingress -.->|Dynamic Subdomains/Paths| DynamicSvc1
    Ingress -.->|Dynamic Subdomains/Paths| DynamicSvc2
    
    SandboxAPI -->|Mongoose connection| MongoDB
    SandboxAPI -.->|Authenticates with| Auth
    SandboxAPI -.->|Triggers alerts via| Notif
    SandboxAPI -.->|Leverages| AI
    
    K8sClient -->|"createNamespacedPod()<br/>createNamespacedService()"| K8sControlPlane
    K8sControlPlane -->|Spawns| Pod1
    K8sControlPlane -->|Spawns| Pod2
    K8sControlPlane -->|Creates| DynamicSvc1
    K8sControlPlane -->|Creates| DynamicSvc2
```

## 📖 Overview
The Capstone Project is a scalable, microservices-based cloud platform designed to provide on-demand, sandboxed execution environments. Similar to cloud IDEs like CodeSandbox or Replit, it leverages **Kubernetes** to dynamically spin up isolated, containerized workspaces for users on the fly. 

The system currently features a backend orchestrator that talks directly to the Kubernetes API to manage the lifecycle of user environments based on a pre-configured React template.

---

## 🏗️ Architecture & Folder Structure

The repository is structured as a collection of microservices and infrastructure configurations:

```text
d:\Capstone
├── ai-orchestration/  # (Planned) AI-assisted orchestration capabilities
├── auth/              # (Planned) User authentication and authorization
├── notifications/     # (Planned) System notifications and real-time alerts
├── k8s/               # Kubernetes manifests for the main infrastructure
└── sandbox/           # The core sandboxing engine
    ├── server/        # Node.js API orchestrator
    └── template/      # React/Vite base image for user workspaces
```

### 1. Sandbox Service (Active)
This is the core engine of the platform, composed of two parts:

* **Backend Orchestrator (`sandbox/server`)**: A Node.js/Express application. It exposes health APIs and utilizes `@kubernetes/client-node` to interact directly with the K8s cluster. It dynamically constructs manifests and spawns isolated Pods for users on demand.
* **Base Template (`sandbox/template`)**: A React 19 application bundled with Vite. This acts as the baseline Docker image (`template:latest`). When a new sandbox is requested, the K8s cluster creates a new pod running this template, exposing it on port `5173`.

### 2. Infrastructure (`k8s`)
Contains the declarative YAML configurations to deploy the main Sandbox Orchestrator:
* **`rbac.yml`**: Sets up a Kubernetes ServiceAccount (`resourse-manager`), Role, and RoleBinding with permissions to manage `pods` and `services`. This grants the Node.js orchestrator the necessary authorization to dynamically spawn sandboxes within the cluster.
* **`sandbox-deployment.yml`**: Deploys the main orchestrator, explicitly assigning it the `resourse-manager` ServiceAccount. It uses the locally built template image (`imagePullPolicy: "Never"`), enforces strict resource limits (500m CPU, 400Mi RAM), and configures liveness/readiness probes targeting `/api/sandbox/health`.
* **`sandbox.service.yml`**: A `ClusterIP` service routing internal cluster traffic on port 80 to the deployment on port 3000.
* **`ingress.yml`**: An NGINX Ingress controller configuration routing root HTTP traffic (`/`) to the Sandbox service.

---

## 🚀 Dynamic Pod Provisioning Flow

The defining feature of this architecture is the programmatic creation of Kubernetes resources:

```mermaid
sequenceDiagram
    participant User
    participant Express as Sandbox API (Node.js)
    participant K8s as K8s API Server
    participant Pod as Sandbox Pod (React)

    User->>Express: Request new sandbox (sandboxId)
    Express->>K8s: createNamespacedPod() with dynamic manifest
    K8s-->>Express: Pod Created
    Express-->>User: Sandbox provisioning started
    K8s->>Pod: Spin up 'template' image container
```

### Implementation Details:
* **`config.js`**: Initializes KubeConfig using the default service account or local `.kube/config`.
* **`pod.js`**: Contains the `createpod(sandboxId)` function which dynamically generates a Pod manifest with specific labels (`app: sandbox-{id}`) and hardware constraints.
* **`service.js`**: (Work In Progress) Intended to programmatically generate K8s Services to expose the newly created pods to the Ingress controller.

---

## 🛠️ Technologies Used

### Backend
* **Node.js & Express**: Core API framework.
* **Mongoose**: MongoDB object modeling (dependency included for future data persistence).
* **Kubernetes Client Node**: Programmatic K8s cluster management.

### Frontend (Template)
* **React 19 & Vite**: Fast, modern frontend architecture.
* **ESLint**: Enforced code quality.

### DevOps & Infrastructure
* **Docker**: Containerization of services.
* **Kubernetes**: Container orchestration, health monitoring, and scaling.
* **NGINX Ingress**: Routing and reverse proxying.

---

## ⚙️ Setup and Installation

### Prerequisites
* Node.js (v20+)
* Docker Desktop
* A local Kubernetes cluster (e.g., Minikube, Kind, or Docker Desktop K8s)
* `kubectl` CLI tool

### 1. Build the Base Docker Images

Before deploying, you must build the Docker images. **Crucially, the K8s cluster needs access to the `template` image to spawn sandboxes.**

```bash
# 1. Build the React Template Image
cd sandbox/template
docker build -t template:latest .

# Note: If you are using Minikube, you must load the image into its registry:
# minikube image load template:latest

# 2. Build the Sandbox Server Image
cd ../server
docker build -t sandbox:latest .
```

### 2. Deploy the Infrastructure

Apply the declarative manifests to your cluster:

```bash
cd ../../k8s
kubectl apply -f rbac.yml
kubectl apply -f sandbox-deployment.yml
kubectl apply -f sandbox.service.yml
kubectl apply -f ingress.yml
```

### 3. Verification

Check if the pods are running and healthy:
```bash
kubectl get pods
kubectl get services
```

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/sandbox/health` | `GET` | Health check endpoint used by Kubernetes Liveness and Readiness probes. Returns a 200 status with a confirmation message. |

*(More endpoints to be added for sandbox creation and management)*

---

## 🔮 Future Roadmap

1. **Complete Dynamic Routing**: Finish `service.js` to create K8s Services dynamically and update Ingress rules so users can access their specific `sandboxId` environments via unique URLs.
2. **Implement Authentication (`auth`)**: Secure the API and manage user sessions/workspaces.
3. **Database Integration**: Utilize the installed Mongoose package to persist user data, sandbox states, and metadata.
4. **AI Orchestration (`ai-orchestration`)**: Introduce intelligent agents to assist users within their sandboxed environments.
5. **Real-time Notifications (`notifications`)**: Inform users via WebSockets when their sandboxes are ready or if errors occur.
