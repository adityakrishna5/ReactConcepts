# Kubernetes — Basic to Staff Engineer

> Every concept explained with real YAML examples, kubectl commands, and production-level context.

---

## Table of Contents

**Lab Setup (Start Here)**
0. [Local Lab Setup — Run Every Example](#0-local-lab-setup--run-every-example)

**Beginner**
1. [What is Kubernetes & Why](#1-what-is-kubernetes--why)
2. [Architecture — Control Plane & Nodes](#2-architecture--control-plane--nodes)
3. [Pods](#3-pods)
4. [Namespaces](#4-namespaces)
5. [Labels, Selectors & Annotations](#5-labels-selectors--annotations)

**Intermediate**
6. [Workloads — Deployments, ReplicaSets, StatefulSets, DaemonSets](#6-workloads)
7. [Jobs & CronJobs](#7-jobs--cronjobs)
8. [Services — ClusterIP, NodePort, LoadBalancer](#8-services)
9. [Ingress & IngressController](#9-ingress--ingresscontroller)
10. [ConfigMaps & Secrets](#10-configmaps--secrets)
11. [Volumes, PersistentVolumes & PersistentVolumeClaims](#11-volumes-persistentvolumes--persistentvolumeclaims)
12. [Resource Requests, Limits & QoS Classes](#12-resource-requests-limits--qos-classes)

**Advanced**
13. [RBAC — Roles, ClusterRoles, Bindings, ServiceAccounts](#13-rbac)
14. [Security — SecurityContext, Pod Security, Network Policies](#14-security)
15. [Probes — Liveness, Readiness, Startup](#15-probes)
16. [Scaling — HPA, VPA, KEDA, PodDisruptionBudgets](#16-scaling)
17. [Scheduling — Affinity, Taints, Topology Spread](#17-scheduling)
18. [Init Containers & Sidecar Pattern](#18-init-containers--sidecar-pattern)
19. [Helm — Package Manager for Kubernetes](#19-helm)

**Staff Engineer**
20. [Custom Resource Definitions (CRDs) & Operators](#20-custom-resource-definitions-crds--operators)
21. [GitOps — ArgoCD & Flux](#21-gitops--argocd--flux)
22. [Service Mesh — Istio & Linkerd](#22-service-mesh--istio--linkerd)
23. [Observability — Prometheus, Grafana, Tracing](#23-observability)
24. [Multi-Cluster Patterns](#24-multi-cluster-patterns)
25. [Production Hardening & Cost Optimisation](#25-production-hardening--cost-optimisation)
26. [DNS & Service Discovery — CoreDNS](#26-dns--service-discovery--coredns)
27. [Pod Networking & CNI](#27-pod-networking--cni)
28. [Private Registries & imagePullSecrets](#28-private-registries--imagepullsecrets)
29. [Deployment Strategies — Blue/Green & Canary](#29-deployment-strategies--bluegreen--canary)
30. [Gateway API — Next-gen Ingress](#30-gateway-api--next-gen-ingress)
31. [Admission Webhooks — Mutating & Validating](#31-admission-webhooks--mutating--validating)
32. [kubectl debug & Ephemeral Containers](#32-kubectl-debug--ephemeral-containers)
33. [API Versioning, Deprecation & Cluster Upgrades](#33-api-versioning-deprecation--cluster-upgrades)
34. [Quick-Fire Q&A Cheatsheet](#34-quick-fire-qa-cheatsheet)

---

## 0. Local Lab Setup — Run Every Example

This section gives you a fully working local Kubernetes environment where every example in this guide runs as-is. Follow **Phase 1** for the basics, add phases as you progress through the guide.

---

### Prerequisites — Install these first

#### Windows (run PowerShell as Administrator)

```powershell
# Install Chocolatey if you don't have it
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install everything
choco install -y docker-desktop kind kubectl helm kubectx

# Verify
docker --version
kind --version
kubectl version --client
helm version
```

#### Mac

```bash
brew install kind kubectl helm kubectx kubens
# Docker Desktop: https://www.docker.com/products/docker-desktop/
```

#### Linux

```bash
# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -sL https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl && sudo mv kubectl /usr/local/bin/

# kind
curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.22.0/kind-linux-amd64
chmod +x ./kind && sudo mv ./kind /usr/local/bin/

# helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

---

### Phase 1 — Core Cluster (Sections 1–12, 14–15, 17–18)

Covers: Pods, Deployments, StatefulSets, Services, ConfigMaps, Secrets, Volumes, RBAC, Probes, Scheduling, Init containers.

#### Step 1 — Create a multi-node kind cluster

```yaml
# Save as: kind-config.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: k8s-lab
nodes:
 - role: control-plane
   kubeadmConfigPatches:
     - |
       kind: InitConfiguration
       nodeRegistration:
         kubeletExtraArgs:
           node-labels: "ingress-ready=true"   # needed for ingress later
   extraPortMappings:
     - containerPort: 80
       hostPort: 80
       protocol: TCP
     - containerPort: 443
       hostPort: 443
       protocol: TCP
     - containerPort: 30080           # NodePort range
       hostPort: 30080
       protocol: TCP
 - role: worker
   labels:
     zone: us-east-1a
     disktype: ssd
 - role: worker
   labels:
     zone: us-east-1b
     disktype: ssd
```

```bash
kind create cluster --config kind-config.yaml
kubectl get nodes
# Should show 3 nodes: 1 control-plane + 2 workers
```

#### Step 2 — Fix StorageClass for PVC examples

kind ships with `local-path` provisioner. Replace `fast-ssd` with `standard` in any PVC example:

```bash
# Check available storage classes
kubectl get storageclass
# You'll see: standard (default)  — use this in all PVC examples

# In any PVC from the guide, change:
#   storageClassName: fast-ssd
# to:
#   storageClassName: standard
```

#### Step 3 — Fix image names

All examples use placeholder images like `my-registry/checkout-api:2.1.0`. Replace them with real public images for testing:

```bash
# Use these substitutions in all examples:
# my-registry/checkout-api:*    →  nginx:alpine
# my-registry/my-app:*          →  hashicorp/http-echo:latest  (or nginx:alpine)
# my-app:latest                 →  nginx:alpine
# postgres:16                   →  postgres:16      ← this one is REAL, keep it
# redis:*                       →  redis:alpine     ← real, keep it
```

#### Step 4 — Verify cluster is working

```bash
# Run a quick smoke test
kubectl run smoke-test --image=nginx:alpine --port=80
kubectl get pod smoke-test
kubectl describe pod smoke-test
kubectl logs smoke-test
kubectl delete pod smoke-test

# Check all system pods are Running
kubectl get pods -A
```

---

### Phase 2 — HPA + Metrics Server (Section 16)

# HPA (Horizontal Pod Autoscaler) - Metrics Server Dependency

## Mental Model

Think of HPA as an **auto-scaling manager** that watches your application and automatically adds or removes copies (pods) based on demand.

However, HPA is **blind** — it can't see how busy your pods are. This is where **metrics-server** comes in.

### The Flow:

HPA requires metrics-server to read CPU/memory.



```bash
# Install metrics-server (with kind-compatible flags)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# kind needs this patch (disables TLS verification for local cluster)
kubectl patch deployment metrics-server \
  -n kube-system \
  --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'

# Wait for it to be ready (~30 seconds)
kubectl rollout status deployment/metrics-server -n kube-system

# Verify
kubectl top nodes
kubectl top pods -A
```

```bash
# Test HPA end-to-end
kubectl apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hpa-demo
spec:
  replicas: 1
  selector:
    matchLabels:
      app: hpa-demo
  template:
    metadata:
      labels:
        app: hpa-demo
    spec:
      containers:
        - name: app
          image: nginx:alpine
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              cpu: 200m
              memory: 128Mi
EOF

kubectl autoscale deployment hpa-demo --cpu-percent=50 --min=1 --max=10
kubectl get hpa hpa-demo --watch

# Generate load in another terminal to trigger scaling
kubectl run load-gen --image=busybox --restart=Never -- \
  /bin/sh -c "while true; do wget -q -O- http://hpa-demo; done"

# Clean up
kubectl delete deployment hpa-demo
kubectl delete hpa hpa-demo
kubectl delete pod load-gen
```

---

### Phase 3 — Ingress Controller (Section 9)

Required to test Ingress resources locally.

```bash
# Install nginx ingress controller for kind
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml

# Wait for it to be ready
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=120s

# Verify
kubectl get pods -n ingress-nginx
```

```bash
# Test Ingress end-to-end
kubectl apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web-app
  template:
    metadata:
      labels:
        app: web-app
    spec:
      containers:
        - name: app
          image: hashicorp/http-echo:latest
          args: ["-text=Hello from web-app"]
          ports:
            - containerPort: 5678
---
apiVersion: v1
kind: Service
metadata:
  name: web-app
spec:
  selector:
    app: web-app
  ports:
    - port: 80
      targetPort: 5678
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-app-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
    - host: web-app.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-app
                port:
                  number: 80
EOF

# Add to /etc/hosts (Windows: C:\Windows\System32\drivers\etc\hosts)
# 127.0.0.1  web-app.local

# Test
curl http://web-app.local
# Output: Hello from web-app

# Clean up
kubectl delete deployment web-app
kubectl delete service web-app
kubectl delete ingress web-app-ingress
```

---

### Phase 4 — Helm (Section 19)

```bash
# Add common repos
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo add cert-manager https://charts.jetstack.io
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add argo https://argoproj.github.io/argo-helm
helm repo add kedacore https://kedacore.github.io/charts
helm repo update

# Test a Helm install — deploy PostgreSQL
kubectl create namespace db-lab
helm install my-postgres bitnami/postgresql \
  --namespace db-lab \
  --set auth.postgresPassword=mysecret \
  --set primary.persistence.enabled=false  # disable PVC for quick testing

kubectl get pods -n db-lab --watch

# Connect to it
kubectl exec -it -n db-lab my-postgres-postgresql-0 -- \
  psql -U postgres -c "SELECT version();"

# Clean up
helm uninstall my-postgres -n db-lab
kubectl delete namespace db-lab
```

---

### Phase 5 — VPA (Section 16)

```bash
# Install VPA
git clone https://github.com/kubernetes/autoscaler.git /tmp/autoscaler
/tmp/autoscaler/vertical-pod-autoscaler/hack/vpa-up.sh

# OR via helm (easier)
helm repo add fairwinds-stable https://charts.fairwinds.com/stable
helm install vpa fairwinds-stable/vpa --namespace kube-system

# Verify
kubectl get pods -n kube-system | grep vpa

# Test VPA (Off mode — just gives recommendations, doesn't change pods)
kubectl apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vpa-demo
spec:
  replicas: 2
  selector:
    matchLabels:
      app: vpa-demo
  template:
    metadata:
      labels:
        app: vpa-demo
    spec:
      containers:
        - name: app
          image: nginx:alpine
          resources:
            requests:
              cpu: 500m      # intentionally over-provisioned
              memory: 400Mi
---
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: vpa-demo
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: vpa-demo
  updatePolicy:
    updateMode: "Off"         # recommendation only
EOF

# After a few minutes, check recommendations
kubectl describe vpa vpa-demo

# Clean up
kubectl delete deployment vpa-demo
kubectl delete vpa vpa-demo
```

---

### Phase 6 — KEDA (Section 16)

```bash
# Install KEDA
helm install keda kedacore/keda --namespace keda --create-namespace

# Wait for KEDA to be ready
kubectl get pods -n keda --watch

# Test KEDA with CPU-based scaling (easiest local test)
kubectl apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: keda-demo
spec:
  replicas: 0               # starts at 0!
  selector:
    matchLabels:
      app: keda-demo
  template:
    metadata:
      labels:
        app: keda-demo
    spec:
      containers:
        - name: app
          image: nginx:alpine
          resources:
            requests:
              cpu: 50m
---
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: keda-demo
spec:
  scaleTargetRef:
    name: keda-demo
  minReplicaCount: 0          # scale to zero!
  maxReplicaCount: 5
  triggers:
    - type: cpu
      metricType: Utilization
      metadata:
        value: "50"
EOF

kubectl get scaledobject keda-demo --watch
# Initially 0 replicas, scales up when CPU > 50%

# Generate load
kubectl run load --image=busybox --restart=Never -- \
  /bin/sh -c "while true; do echo busy; done"

# Watch it scale
kubectl get pods --watch

# Clean up
kubectl delete deployment keda-demo
kubectl delete scaledobject keda-demo
kubectl delete pod load
```

---

### Phase 7 — Prometheus + Grafana (Section 23)

```bash
# Install kube-prometheus-stack (Prometheus + Grafana + Alertmanager + node-exporter)
kubectl create namespace monitoring
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --set grafana.adminPassword=admin123 \
  --set prometheus.prometheusSpec.retention=24h

# Wait (~2 minutes)
kubectl get pods -n monitoring --watch

# Access Grafana locally
kubectl port-forward -n monitoring svc/prometheus-grafana 3000:80 &
# Open: http://localhost:3000
# Login: admin / admin123
# Dashboards: Kubernetes / Compute Resources / Cluster

# Access Prometheus directly
kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-prometheus 9090:9090 &
# Open: http://localhost:9090
# Try query: rate(container_cpu_usage_seconds_total[5m])

# Access Alertmanager
kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-alertmanager 9093:9093 &
# Open: http://localhost:9093

# Test ServiceMonitor — create an app and monitor it
kubectl apply -f - <<'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: metrics-app
  namespace: monitoring
spec:
  replicas: 1
  selector:
    matchLabels:
      app: metrics-app
  template:
    metadata:
      labels:
        app: metrics-app
    spec:
      containers:
        - name: app
          image: nginx:alpine     # nginx exposes basic metrics via stub_status
          ports:
            - containerPort: 80
              name: http
---
apiVersion: v1
kind: Service
metadata:
  name: metrics-app
  namespace: monitoring
  labels:
    app: metrics-app
spec:
  selector:
    app: metrics-app
  ports:
    - name: http
      port: 80
---
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: metrics-app
  namespace: monitoring
  labels:
    release: prometheus          # must match Prometheus's serviceMonitorSelector
spec:
  selector:
    matchLabels:
      app: metrics-app
  endpoints:
    - port: http
      path: /metrics
      interval: 15s
EOF

# Clean up monitoring test app (keep prometheus running)
kubectl delete deployment metrics-app -n monitoring
kubectl delete service metrics-app -n monitoring
kubectl delete servicemonitor metrics-app -n monitoring
```

---

### Phase 8 — ArgoCD / GitOps (Section 21)

```bash
# Install ArgoCD
kubectl create namespace argocd
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Wait for all pods
kubectl get pods -n argocd --watch

# Get admin password
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d

# Access ArgoCD UI
kubectl port-forward -n argocd svc/argocd-server 8080:443 &
# Open: https://localhost:8080
# Login: admin / <password from above>

# Install ArgoCD CLI
brew install argocd                         # Mac
choco install argocd-cli                    # Windows

# Login via CLI
argocd login localhost:8080 \
  --username admin \
  --password <your-password> \
  --insecure

# Deploy a real app from a public Git repo
argocd app create guestbook \
  --repo https://github.com/argoproj/argocd-example-apps.git \
  --path guestbook \
  --dest-server https://kubernetes.default.svc \
  --dest-namespace guestbook

argocd app sync guestbook
argocd app get guestbook
kubectl get pods -n guestbook

# Test GitOps — make a change in Git and watch ArgoCD auto-sync
argocd app set guestbook --sync-policy automated

# Clean up
argocd app delete guestbook
```

---

### Phase 9 — cert-manager (Production TLS locally)

```bash
# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml

# Wait
kubectl get pods -n cert-manager --watch

# Create a self-signed ClusterIssuer (perfect for local testing)
kubectl apply -f - <<'EOF'
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: selfsigned
spec:
  selfSigned: {}              # issues self-signed certs locally
---
# Create a real certificate for a Service
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: web-app-tls
  namespace: default
spec:
  secretName: web-app-tls-cert  # cert-manager creates this Secret
  issuerRef:
    name: selfsigned
    kind: ClusterIssuer
  dnsNames:
    - web-app.local
    - localhost
EOF

# Check cert was issued
kubectl get certificate
kubectl describe certificate web-app-tls
kubectl get secret web-app-tls-cert   # created automatically by cert-manager

# Use in Ingress (cert-manager provisions TLS automatically)
kubectl apply -f - <<'EOF'
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: tls-ingress
  annotations:
    cert-manager.io/cluster-issuer: selfsigned   # auto TLS!
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - web-app.local
      secretName: web-app-tls-cert
  rules:
    - host: web-app.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-app
                port:
                  number: 80
EOF
```

---

### Phase 10 — Istio Service Mesh (Section 22)

```bash
# Install istioctl
curl -L https://istio.io/downloadIstio | sh -
export PATH=$PWD/istio-*/bin:$PATH       # add to your shell profile

# Install Istio on the cluster (demo profile has everything enabled)
istioctl install --set profile=demo -y

# Verify
kubectl get pods -n istio-system
istioctl verify-install

# Enable sidecar injection in a namespace
kubectl label namespace default istio-injection=enabled

# Deploy the official Bookinfo demo app (perfect for testing)
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.20/samples/bookinfo/platform/kube/bookinfo.yaml
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.20/samples/bookinfo/networking/bookinfo-gateway.yaml

# Check all pods have 2/2 containers (app + istio-proxy sidecar)
kubectl get pods

# Get Istio ingress IP
kubectl -n istio-system get service istio-ingressgateway

# Open Kiali dashboard (service mesh topology)
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.20/samples/addons/kiali.yaml
kubectl apply -f https://raw.githubusercontent.com/istio/istio/release-1.20/samples/addons/prometheus.yaml
istioctl dashboard kiali

# Test traffic splitting (30% to v1, 70% to v2)
kubectl apply -f - <<'EOF'
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: reviews
spec:
  hosts:
    - reviews
  http:
    - route:
        - destination:
            host: reviews
            subset: v1
          weight: 30
        - destination:
            host: reviews
            subset: v2
          weight: 70
---
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: reviews
spec:
  host: reviews
  subsets:
    - name: v1
      labels:
        version: v1
    - name: v2
      labels:
        version: v2
EOF

# Generate traffic and watch in Kiali
for i in $(seq 1 100); do
  curl -s http://localhost/productpage > /dev/null
done

# Clean up bookinfo (keep istio running)
kubectl delete -f https://raw.githubusercontent.com/istio/istio/release-1.20/samples/bookinfo/platform/kube/bookinfo.yaml
```

---

### Phase 11 — Gateway API (Section 30)

```bash
# Install Gateway API CRDs
kubectl apply -f https://github.com/kubernetes-sigs/gateway-api/releases/latest/download/standard-install.yaml

# Install nginx Gateway Fabric controller
kubectl apply -f https://github.com/nginxinc/nginx-gateway-fabric/releases/latest/download/crds.yaml
kubectl apply -f https://github.com/nginxinc/nginx-gateway-fabric/releases/latest/download/nginx-gateway.yaml

# Verify
kubectl get gatewayclass
kubectl get gateway -A

# Test HTTPRoute
kubectl apply -f - <<'EOF'
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: lab-gateway
spec:
  gatewayClassName: nginx
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: echo-v1
spec:
  replicas: 2
  selector:
    matchLabels:
      app: echo
      version: v1
  template:
    metadata:
      labels:
        app: echo
        version: v1
    spec:
      containers:
        - name: echo
          image: hashicorp/http-echo:latest
          args: ["-text=response from v1"]
          ports:
            - containerPort: 5678
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: echo-v2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: echo
      version: v2
  template:
    metadata:
      labels:
        app: echo
        version: v2
    spec:
      containers:
        - name: echo
          image: hashicorp/http-echo:latest
          args: ["-text=response from v2"]
          ports:
            - containerPort: 5678
---
apiVersion: v1
kind: Service
metadata:
  name: echo-v1
spec:
  selector:
    app: echo
    version: v1
  ports:
    - port: 80
      targetPort: 5678
---
apiVersion: v1
kind: Service
metadata:
  name: echo-v2
spec:
  selector:
    app: echo
    version: v2
  ports:
    - port: 80
      targetPort: 5678
---
# HTTPRoute with traffic splitting (80/20 canary — native, no service mesh!)
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: echo-route
spec:
  parentRefs:
    - name: lab-gateway
  rules:
    - backendRefs:
        - name: echo-v1
          port: 80
          weight: 80
        - name: echo-v2
          port: 80
          weight: 20
EOF

# Test the 80/20 split
for i in $(seq 1 10); do curl -s http://localhost; echo; done
# Should see ~8 "v1" responses and ~2 "v2" responses

# Clean up
kubectl delete deployment echo-v1 echo-v2
kubectl delete service echo-v1 echo-v2
kubectl delete httproute echo-route
kubectl delete gateway lab-gateway
```

---

### Phase 12 — Kyverno Policy Engine (Section 31)

```bash
# Install Kyverno
helm repo add kyverno https://kyverno.github.io/kyverno/
helm install kyverno kyverno/kyverno \
  --namespace kyverno \
  --create-namespace

# Wait
kubectl get pods -n kyverno --watch

# Test Policy 1: Block :latest image tag
kubectl apply -f - <<'EOF'
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-latest-tag
spec:
  validationFailureAction: enforce
  rules:
    - name: check-image-tag
      match:
        resources:
          kinds: [Pod]
      validate:
        message: ":latest tag is not allowed. Use a specific version tag."
        pattern:
          spec:
            containers:
              - image: "!*:latest"
EOF

# Try to create a pod with :latest (should FAIL)
kubectl run bad-pod --image=nginx:latest
# Error: policy 'disallow-latest-tag' validation failed

# This works fine (specific tag)
kubectl run good-pod --image=nginx:1.25
kubectl get pod good-pod
kubectl delete pod good-pod

# Test Policy 2: Require resource limits
kubectl apply -f - <<'EOF'
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-limits
spec:
  validationFailureAction: enforce
  rules:
    - name: check-container-limits
      match:
        resources:
          kinds: [Pod]
      validate:
        message: "Resource limits (cpu and memory) are required on all containers"
        pattern:
          spec:
            containers:
              - resources:
                  limits:
                    cpu: "?*"
                    memory: "?*"
EOF

# Fails — no limits
kubectl run no-limits --image=nginx:1.25

# Clean up policies
kubectl delete clusterpolicy disallow-latest-tag require-limits
```

---

### Full Teardown

```bash
# Delete the entire kind cluster and start fresh
kind delete cluster --name k8s-lab

# Or delete specific test resources
kubectl delete all --all -n default    # delete all in default namespace
kubectl delete namespace team-payments  # delete entire namespace + everything in it
```

---

### Quick Phase Reference

| Sections to practice | Phase needed | Time to set up |
|---|---|---|
| 1–12, 13–15, 17–18 | Phase 1 (core cluster) | 5 minutes |
| HPA (section 16) | + Phase 2 (metrics-server) | +2 minutes |
| Ingress (section 9) | + Phase 3 (nginx ingress) | +2 minutes |
| Helm (section 19) | + Phase 4 (helm repos) | +1 minute |
| VPA (section 16) | + Phase 5 | +3 minutes |
| KEDA (section 16) | + Phase 6 | +2 minutes |
| Prometheus/Grafana (section 23) | + Phase 7 | +5 minutes |
| ArgoCD/GitOps (section 21) | + Phase 8 | +5 minutes |
| cert-manager (section 9, 14) | + Phase 9 | +2 minutes |
| Istio/Service Mesh (section 22) | + Phase 10 | +10 minutes |
| Gateway API (section 30) | + Phase 11 | +3 minutes |
| Kyverno/Admission (section 31) | + Phase 12 | +2 minutes |

---

## 1. What is Kubernetes & Why

**Kubernetes (K8s)** is an open-source container orchestration platform that automates deployment, scaling, and management of containerised applications.

### Problems it solves

| Without K8s | With K8s |
|---|---|
| Manual container restarts on crash | Self-healing — restarts failed pods automatically |
| Manual scaling | Autoscaling based on CPU/memory/custom metrics |
| Manual rollouts/rollbacks | Rolling updates with zero downtime |
| Hard-coded IP addresses | Service discovery via DNS |
| No resource isolation | Resource requests/limits per container |
| Single point of failure | Multi-node redundancy |

### Key mental model

```
You describe DESIRED STATE in YAML.
Kubernetes continuously reconciles ACTUAL STATE to match DESIRED STATE.
This is the control loop / reconciliation pattern.
```

---

## 2. Architecture — Control Plane & Nodes

```
┌─────────────────────────────────────────────────────┐
│                   CONTROL PLANE                      │
│  ┌──────────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ API Server   │  │   etcd   │  │  Scheduler    │  │
│  │ (kube-apiserver)│ (key-value│ │ (assigns pods │  │
│  │              │  │  store)  │  │  to nodes)    │  │
│  └──────────────┘  └──────────┘  └───────────────┘  │
│  ┌────────────────────────────────────────────────┐  │
│  │ Controller Manager (ReplicaSet, Deployment...) │  │
│  └────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │   NODE 1    │ │   NODE 2    │ │   NODE 3    │
    │  kubelet    │ │  kubelet    │ │  kubelet    │
    │  kube-proxy │ │  kube-proxy │ │  kube-proxy │
    │  container  │ │  container  │ │  container  │
    │  runtime    │ │  runtime    │ │  runtime    │
    └─────────────┘ └─────────────┘ └─────────────┘
```

### Components

| Component | Role |
|---|---|
| **kube-apiserver** | All communication goes through it. REST API front door. |
| **etcd** | Consistent key-value store. Source of truth for cluster state. |
| **kube-scheduler** | Watches for unscheduled pods, assigns them to nodes based on resources/constraints. |
| **kube-controller-manager** | Runs control loops: ReplicaSet, Deployment, Node, Endpoints controllers. |
| **kubelet** | Agent on every node. Ensures containers are running as specified. |
| **kube-proxy** | Maintains network rules on nodes (iptables/ipvs) for Service routing. |
| **Container runtime** | Runs containers. Usually `containerd` or CRI-O. |

```bash
# Inspect control plane components
kubectl get pods -n kube-system

# Check node status
kubectl get nodes
kubectl describe node <node-name>

# View cluster info
kubectl cluster-info
```

---

## 3. Pods

A **Pod** is the smallest deployable unit in Kubernetes — one or more containers sharing a network namespace and storage.

### Basic Pod

```yaml
# pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
  labels:
    app: my-app
spec:
  containers:
    - name: app
      image: nginx:1.25
      ports:
        - containerPort: 80
      env:
        - name: ENV
          value: production
      resources:
        requests:
          cpu: "100m"
          memory: "128Mi"
        limits:
          cpu: "500m"
          memory: "256Mi"
```

```bash
kubectl apply -f pod.yaml
kubectl get pods
kubectl describe pod my-app
kubectl logs my-app
kubectl exec -it my-app -- /bin/sh    # shell into container
kubectl delete pod my-app
```

### Multi-container Pod (sidecar pattern preview)

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app-with-sidecar
spec:
  containers:
    - name: app
      image: my-app:latest
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/app

    - name: log-shipper          # sidecar reads logs and ships to Elasticsearch
      image: fluentd:latest
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/app

  volumes:
    - name: shared-logs
      emptyDir: {}               # ephemeral, shared between containers in this pod
```

### Pod lifecycle

```
Pending → Running → Succeeded (or Failed)
              ↓
          CrashLoopBackOff  ← container keeps crashing
          OOMKilled         ← exceeded memory limit
          ImagePullBackOff  ← can't pull image
          Evicted           ← node under pressure
```

---

## 4. Namespaces

Namespaces provide **virtual clusters** within a physical cluster — useful for isolating teams, environments, or apps.

```bash
# List namespaces
kubectl get namespaces

# Default namespaces:
# default       — where resources go if you don't specify
# kube-system   — Kubernetes system components
# kube-public   — publicly accessible data
# kube-node-lease — node heartbeats
```

```yaml
# Create a namespace
apiVersion: v1
kind: Namespace
metadata:
  name: team-payments
  labels:
    team: payments
    env: production
```

```bash
kubectl create namespace team-payments

# All commands scoped to a namespace
kubectl get pods -n team-payments
kubectl apply -f app.yaml -n team-payments

# Set default namespace for your session
kubectl config set-context --current --namespace=team-payments
```

### Resource quota per namespace

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: payments-quota
  namespace: team-payments
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 8Gi
    limits.cpu: "8"
    limits.memory: 16Gi
    count/pods: "20"
    count/services: "10"
```

---

## 5. Labels, Selectors & Annotations

### Labels — for grouping & selecting

```yaml
metadata:
  labels:
    app: checkout          # app name
    version: "2.1.0"       # version
    tier: frontend         # architecture tier
    env: production        # environment
    team: payments         # owning team
```

```bash
# Filter by label
kubectl get pods -l app=checkout
kubectl get pods -l env=production,tier=frontend
kubectl get pods -l 'env in (production,staging)'
kubectl get pods -l 'version notin (1.0.0)'
```

### Selectors in resources

```yaml
# Used by Service to find target pods
spec:
  selector:
    app: checkout          # routes traffic to pods with this label
    tier: frontend
```

### Annotations — for metadata (not selectable)

```yaml
metadata:
  annotations:
    kubernetes.io/change-cause: "Upgraded to v2.1.0 — fixes payment timeout"
    prometheus.io/scrape: "true"
    prometheus.io/port: "8080"
    team-contact: "payments@company.com"
    docs: "https://wiki.company.com/checkout"
```

---

## 6. Workloads

### Deployment — stateless apps

The most common workload. Manages ReplicaSets, handles rolling updates and rollbacks.

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
  namespace: team-payments
spec:
  replicas: 3
  selector:
    matchLabels:
      app: checkout-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1    # at most 1 pod unavailable during update
      maxSurge: 1          # at most 1 extra pod during update
  template:
    metadata:
      labels:
        app: checkout-api
        version: "2.1.0"
    spec:
      containers:
        - name: api
          image: my-registry/checkout-api:2.1.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8080
            initialDelaySeconds: 5
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health/live
              port: 8080
            initialDelaySeconds: 15
            periodSeconds: 10
          resources:
            requests:
              cpu: "200m"
              memory: "256Mi"
            limits:
              cpu: "1"
              memory: "512Mi"
```

```bash
kubectl apply -f deployment.yaml

# Rollout management
kubectl rollout status deployment/checkout-api
kubectl rollout history deployment/checkout-api
kubectl rollout undo deployment/checkout-api           # rollback
kubectl rollout undo deployment/checkout-api --to-revision=2

# Scale
kubectl scale deployment checkout-api --replicas=5

# Update image (triggers rolling update)
kubectl set image deployment/checkout-api api=my-registry/checkout-api:2.2.0
```

---

### StatefulSet — stateful apps (databases, queues)

Like Deployment but pods have **stable network identities** and **ordered deployment/scaling**.

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: "postgres"        # headless service name (required)
  replicas: 3
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: postgres-secret
                  key: password
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:          # each pod gets its own PVC
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: fast-ssd
        resources:
          requests:
            storage: 20Gi
```

```
Pods get stable DNS:
  postgres-0.postgres.default.svc.cluster.local
  postgres-1.postgres.default.svc.cluster.local
  postgres-2.postgres.default.svc.cluster.local

Ordered operations:
  Scale up:   0 → 1 → 2 (in order)
  Scale down: 2 → 1 → 0 (reverse order)
```

---

### DaemonSet — one pod per node

Runs exactly one pod on every node (or a subset). Used for log collectors, monitoring agents, network plugins.

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-exporter            # Prometheus node metrics on every node
spec:
  selector:
    matchLabels:
      app: node-exporter
  template:
    metadata:
      labels:
        app: node-exporter
    spec:
      hostNetwork: true          # access node network namespace
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          effect: NoSchedule
          operator: Exists       # also run on control-plane nodes
      containers:
        - name: node-exporter
          image: prom/node-exporter:latest
          ports:
            - containerPort: 9100
              hostPort: 9100
```

---

## 7. Jobs & CronJobs

### Job — run to completion

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: db-migration
spec:
  completions: 1                 # number of successful completions needed
  parallelism: 1                 # pods running in parallel
  backoffLimit: 3                # retry on failure (max 3 retries)
  activeDeadlineSeconds: 300     # kill job after 5 minutes
  template:
    spec:
      restartPolicy: Never       # must be Never or OnFailure for Jobs
      containers:
        - name: migrate
          image: my-app:latest
          command: ["python", "manage.py", "migrate"]
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url
```

```bash
kubectl apply -f job.yaml
kubectl get jobs
kubectl logs job/db-migration
```

### CronJob

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-report
spec:
  schedule: "0 2 * * *"         # every day at 2am UTC
  concurrencyPolicy: Forbid      # don't start if previous run still going
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: report
              image: my-app:latest
              command: ["python", "generate_report.py"]
```

```
concurrencyPolicy options:
  Allow   — run concurrent instances (default)
  Forbid  — skip if previous is still running
  Replace — cancel previous, start new one
```

---

## 8. Services

Services give pods a **stable IP + DNS name** and load-balance traffic across matching pods.

### ClusterIP — internal only (default)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: checkout-api
spec:
  type: ClusterIP               # accessible only within the cluster
  selector:
    app: checkout-api
  ports:
    - name: http
      port: 80                  # port the service listens on
      targetPort: 8080          # port on the pod container
```

```bash
# Other pods access this as: http://checkout-api:80 or
# http://checkout-api.default.svc.cluster.local:80
```

### NodePort — expose on every node's IP

```yaml
apiVersion: v1
kind: Service
metadata:
  name: checkout-api-nodeport
spec:
  type: NodePort
  selector:
    app: checkout-api
  ports:
    - port: 80
      targetPort: 8080
      nodePort: 30080           # range 30000-32767 — accessible at <NodeIP>:30080
```

### LoadBalancer — cloud provider external LB

```yaml
apiVersion: v1
kind: Service
metadata:
  name: checkout-api-lb
  annotations:
    service.beta.kubernetes.io/aws-load-balancer-type: "nlb"  # AWS NLB
spec:
  type: LoadBalancer
  selector:
    app: checkout-api
  ports:
    - port: 443
      targetPort: 8080
```

### Headless Service — direct pod DNS (used with StatefulSet)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  clusterIP: None               # headless — no stable IP, returns pod IPs directly
  selector:
    app: postgres
  ports:
    - port: 5432
```

---

## 9. Ingress & IngressController

**Ingress** routes external HTTP/HTTPS traffic to internal Services based on host/path rules.  
**IngressController** (nginx, traefik, AWS ALB) is the actual implementation.

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    cert-manager.io/cluster-issuer: "letsencrypt-prod"  # automatic TLS
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - api.myapp.com
      secretName: api-tls-cert
  rules:
    - host: api.myapp.com
      http:
        paths:
          - path: /checkout
            pathType: Prefix
            backend:
              service:
                name: checkout-api
                port:
                  number: 80
          - path: /users
            pathType: Prefix
            backend:
              service:
                name: user-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
```

```bash
kubectl apply -f ingress.yaml
kubectl get ingress
kubectl describe ingress api-ingress
```

---

## 10. ConfigMaps & Secrets

### ConfigMap — non-sensitive configuration

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  DATABASE_HOST: "postgres.default.svc.cluster.local"
  DATABASE_PORT: "5432"
  LOG_LEVEL: "info"
  config.yaml: |                 # file content as a key
    server:
      port: 8080
      timeout: 30s
    features:
      new_checkout: true
```

```yaml
# Use in a pod — as env vars
spec:
  containers:
    - name: app
      envFrom:
        - configMapRef:
            name: app-config     # all keys become env vars
      # or individual keys:
      env:
        - name: LOG_LEVEL
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: LOG_LEVEL

      # or mount as files:
      volumeMounts:
        - name: config
          mountPath: /etc/config

  volumes:
    - name: config
      configMap:
        name: app-config
```

### Secret — sensitive data (base64 encoded, not encrypted by default!)

```bash
# Create from literal
kubectl create secret generic db-secret \
  --from-literal=username=admin \
  --from-literal=password=s3cr3t

# Create from file
kubectl create secret generic tls-secret \
  --from-file=tls.crt=./server.crt \
  --from-file=tls.key=./server.key
```

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
data:
  username: YWRtaW4=            # echo -n "admin" | base64
  password: czNjcjN0            # echo -n "s3cr3t" | base64
```

```yaml
# Use in pod
spec:
  containers:
    - name: app
      env:
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: password
```

> ⚠️ **Production:** Secrets are only base64-encoded by default. Use **Sealed Secrets**, **External Secrets Operator** (AWS SSM/Secrets Manager), or **Vault** for real encryption at rest.

---

## 11. Volumes, PersistentVolumes & PersistentVolumeClaims

```
Storage hierarchy:
  StorageClass  → defines HOW storage is provisioned (SSD, NFS, etc.)
  PersistentVolume (PV) → actual storage resource in the cluster
  PersistentVolumeClaim (PVC) → pod's REQUEST for storage
  Volume → mounted inside a pod
```

### StorageClass

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: ebs.csi.aws.com     # AWS EBS CSI driver
parameters:
  type: gp3
  iops: "3000"
  throughput: "125"
reclaimPolicy: Delete            # Delete PV when PVC is deleted (or Retain)
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer  # don't provision until pod is scheduled
```

### PersistentVolumeClaim

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data
spec:
  accessModes:
    - ReadWriteOnce              # RWO: one node at a time (block storage)
    # ReadWriteMany              # RWX: many nodes (NFS, EFS)
    # ReadOnlyMany               # ROX: read-only many nodes
  storageClassName: fast-ssd
  resources:
    requests:
      storage: 50Gi
```

```yaml
# Mount PVC in pod
spec:
  containers:
    - name: postgres
      volumeMounts:
        - name: data
          mountPath: /var/lib/postgresql/data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: postgres-data
```

### Common volume types

```yaml
volumes:
  - name: temp           
    emptyDir: {}                 # ephemeral, shared between containers in pod

  - name: host-logs
    hostPath:                    # mount node filesystem (security risk!)
      path: /var/log
      type: Directory

  - name: config
    configMap:
      name: app-config

  - name: credentials
    secret:
      secretName: db-secret

  - name: shared-data
    persistentVolumeClaim:
      claimName: my-pvc
```

---

## 12. Resource Requests, Limits & QoS Classes

```yaml
resources:
  requests:                      # guaranteed — used for scheduling
    cpu: "250m"                  # 250 millicores = 0.25 CPU
    memory: "256Mi"
  limits:                        # maximum allowed
    cpu: "1"                     # CPU throttled if exceeded (NOT killed)
    memory: "512Mi"              # Memory — pod KILLED (OOMKilled) if exceeded
```

### QoS Classes (affects eviction order under node pressure)

| Class | Condition | Eviction priority |
|---|---|---|
| **Guaranteed** | requests == limits for ALL containers | Last evicted |
| **Burstable** | at least one container has requests set | Middle |
| **BestEffort** | no requests or limits set | First evicted |

```yaml
# Guaranteed QoS — safest for critical workloads
resources:
  requests:
    cpu: "500m"
    memory: "512Mi"
  limits:
    cpu: "500m"      # ← same as requests
    memory: "512Mi"  # ← same as requests
```

### LimitRange — defaults for a namespace

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: default-limits
  namespace: team-payments
spec:
  limits:
    - type: Container
      default:
        cpu: "500m"
        memory: "256Mi"
      defaultRequest:
        cpu: "100m"
        memory: "128Mi"
      max:
        cpu: "2"
        memory: "2Gi"
```

---

## 13. RBAC

**Role-Based Access Control** — who can do what on which resources.

```
ServiceAccount → bound to → Role (namespace) or ClusterRole (cluster-wide)
User/Group     → bound to → Role via RoleBinding or ClusterRoleBinding
```

### Role & RoleBinding (namespace-scoped)

```yaml
# Role — what actions are allowed
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: team-payments
rules:
  - apiGroups: [""]              # "" = core API group
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "update", "patch"]
---
# RoleBinding — who gets the Role
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: alice-pod-reader
  namespace: team-payments
subjects:
  - kind: User
    name: alice@company.com
    apiGroup: rbac.authorization.k8s.io
  - kind: ServiceAccount
    name: ci-bot
    namespace: team-payments
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

### ClusterRole & ClusterRoleBinding (cluster-wide)

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: node-viewer
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: ops-team-node-viewer
subjects:
  - kind: Group
    name: ops-team
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ClusterRole
  name: node-viewer
  apiGroup: rbac.authorization.k8s.io
```

### ServiceAccount for pods

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: ci-bot
  namespace: team-payments
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789:role/ci-bot-role  # IRSA (AWS)
---
# Use in deployment
spec:
  serviceAccountName: ci-bot
  automountServiceAccountToken: false  # disable if pod doesn't need K8s API access
```

```bash
# Check what a user/SA can do
kubectl auth can-i create deployments --as alice@company.com -n team-payments
kubectl auth can-i "*" "*"   # check your own permissions
```

---

## 14. Security

### SecurityContext — pod and container level

```yaml
spec:
  securityContext:               # pod-level
    runAsNonRoot: true           # never run as root
    runAsUser: 1000
    runAsGroup: 3000
    fsGroup: 2000                # volume files owned by this group
    seccompProfile:
      type: RuntimeDefault       # restrict syscalls

  containers:
    - name: app
      securityContext:           # container-level (overrides pod-level)
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true  # no writes to /
        capabilities:
          drop: ["ALL"]          # drop all Linux capabilities
          add: ["NET_BIND_SERVICE"]  # only re-add what's needed
```

### Network Policy — pod firewall

By default all pods can talk to all pods. NetworkPolicy adds firewall rules.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: checkout-api-netpol
  namespace: team-payments
spec:
  podSelector:
    matchLabels:
      app: checkout-api          # applies to these pods

  policyTypes:
    - Ingress
    - Egress

  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend      # only frontend pods can call us
        - namespaceSelector:
            matchLabels:
              name: monitoring   # allow Prometheus scraping
      ports:
        - protocol: TCP
          port: 8080

  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres      # only talk to postgres
      ports:
        - protocol: TCP
          port: 5432
    - to:                        # allow DNS
        - namespaceSelector: {}
      ports:
        - protocol: UDP
          port: 53
```

### Pod Security Admission (replaces PodSecurityPolicy)

```yaml
# Label a namespace to enforce security standards
apiVersion: v1
kind: Namespace
metadata:
  name: team-payments
  labels:
    pod-security.kubernetes.io/enforce: restricted    # block non-compliant pods
    pod-security.kubernetes.io/warn: restricted       # warn but allow
    pod-security.kubernetes.io/audit: restricted      # audit log only

# Levels:
# privileged — no restrictions
# baseline   — prevents known privilege escalations
# restricted — hardened, follows security best practices
```

---

## 15. Probes

Probes let Kubernetes know if your container is healthy and ready to serve traffic.

```yaml
containers:
  - name: api
    image: my-app:latest

    # Liveness — is the container alive? Restart if it fails.
    livenessProbe:
      httpGet:
        path: /healthz
        port: 8080
      initialDelaySeconds: 15    # wait 15s before first check
      periodSeconds: 10          # check every 10s
      failureThreshold: 3        # restart after 3 consecutive failures
      timeoutSeconds: 5

    # Readiness — is the container ready for traffic? Remove from LB if it fails.
    readinessProbe:
      httpGet:
        path: /ready
        port: 8080
      initialDelaySeconds: 5
      periodSeconds: 5
      failureThreshold: 2        # remove from Service after 2 failures
      successThreshold: 1        # add back to Service after 1 success

    # Startup — for slow-starting containers. Disables liveness until it passes.
    startupProbe:
      httpGet:
        path: /healthz
        port: 8080
      failureThreshold: 30       # allow up to 30 * 10s = 5min to start
      periodSeconds: 10
```

### Probe types

```yaml
# HTTP — most common
livenessProbe:
  httpGet:
    path: /health
    port: 8080
    httpHeaders:
      - name: Custom-Header
        value: Awesome

# TCP socket — for non-HTTP services
livenessProbe:
  tcpSocket:
    port: 5432

# Exec — run a command inside the container
livenessProbe:
  exec:
    command:
      - /bin/sh
      - -c
      - "redis-cli ping"

# gRPC (K8s 1.24+)
livenessProbe:
  grpc:
    port: 5000
```

---

## 16. Scaling

### HorizontalPodAutoscaler (HPA)

Scales pod **count** based on metrics.

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: checkout-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout-api
  minReplicas: 2
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70    # scale when avg CPU > 70%
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
    - type: Pods                   # custom metric
      pods:
        metric:
          name: requests_per_second
        target:
          type: AverageValue
          averageValue: "1000"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60   # wait 60s before scaling up again
    scaleDown:
      stabilizationWindowSeconds: 300  # wait 5min before scaling down
```

### VerticalPodAutoscaler (VPA)

Adjusts **CPU/memory requests** automatically.

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: checkout-api-vpa
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout-api
  updatePolicy:
    updateMode: "Auto"          # Off | Initial | Recreate | Auto
  resourcePolicy:
    containerPolicies:
      - containerName: api
        minAllowed:
          cpu: "100m"
          memory: "128Mi"
        maxAllowed:
          cpu: "4"
          memory: "4Gi"
```

### KEDA — event-driven autoscaling

Scales to **zero** and scales based on external event sources (Kafka, SQS, Redis, cron).

```yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: order-processor
spec:
  scaleTargetRef:
    name: order-processor
  minReplicaCount: 0             # scale to zero when idle
  maxReplicaCount: 50
  triggers:
    - type: aws-sqs-queue
      metadata:
        queueURL: https://sqs.us-east-1.amazonaws.com/123/.../orders
        queueLength: "10"        # 1 replica per 10 messages in queue
        awsRegion: us-east-1
```

### PodDisruptionBudget (PDB)

Guarantees minimum availability during voluntary disruptions (node drains, upgrades).

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: checkout-api-pdb
spec:
  minAvailable: 2                # or use maxUnavailable: 1
  selector:
    matchLabels:
      app: checkout-api
```

---

## 17. Scheduling

### Node Selectors & Node Affinity

```yaml
# Simple: nodeSelector
spec:
  nodeSelector:
    disktype: ssd
    region: us-east-1a

# Advanced: nodeAffinity
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:  # hard rule
        nodeSelectorTerms:
          - matchExpressions:
              - key: instance-type
                operator: In
                values: ["m5.large", "m5.xlarge", "m5.2xlarge"]
      preferredDuringSchedulingIgnoredDuringExecution:  # soft rule
        - weight: 100
          preference:
            matchExpressions:
              - key: zone
                operator: In
                values: ["us-east-1a"]
```

### Pod Affinity & Anti-Affinity

```yaml
spec:
  affinity:
    # Anti-affinity: spread pods across nodes (HA)
    podAntiAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        - labelSelector:
            matchLabels:
              app: checkout-api
          topologyKey: "kubernetes.io/hostname"  # one pod per node

    # Affinity: co-locate pods (low latency)
    podAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 100
          podAffinityTerm:
            labelSelector:
              matchLabels:
                app: redis-cache
            topologyKey: "kubernetes.io/hostname"
```

### Taints & Tolerations

Taints **repel** pods from nodes. Tolerations let pods **tolerate** taints.

```bash
# Taint a node (e.g. dedicated GPU node)
kubectl taint nodes gpu-node-1 gpu=true:NoSchedule

# Taint effects:
# NoSchedule       — new pods won't be scheduled unless they tolerate it
# PreferNoSchedule — try to avoid, but not guaranteed
# NoExecute        — existing pods without toleration are evicted
```

```yaml
# Toleration in a pod spec
spec:
  tolerations:
    - key: "gpu"
      operator: "Equal"
      value: "true"
      effect: "NoSchedule"
```

### Topology Spread Constraints

```yaml
# Spread pods evenly across zones
spec:
  topologySpreadConstraints:
    - maxSkew: 1                  # max difference in pod count between zones
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: DoNotSchedule
      labelSelector:
        matchLabels:
          app: checkout-api
```

### PriorityClass

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority
value: 1000000
preemptionPolicy: PreemptLowerPriority
globalDefault: false
description: "Critical production workloads"
---
# Use in workload
spec:
  priorityClassName: high-priority
```

---

## 18. Init Containers & Sidecar Pattern

### Init Containers

Run **sequentially before** app containers start. Used for setup, migrations, wait-for-dependency.

```yaml
spec:
  initContainers:
    - name: wait-for-postgres     # block until DB is ready
      image: busybox
      command: ['sh', '-c',
        'until nc -z postgres 5432; do echo waiting for postgres; sleep 2; done']

    - name: run-migrations        # run DB migrations before app starts
      image: my-app:latest
      command: ['python', 'manage.py', 'migrate']
      env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url

  containers:
    - name: app                   # starts ONLY after all initContainers succeed
      image: my-app:latest
```

### Sidecar Pattern

Companion containers in the same pod that extend/support the main app.

```yaml
spec:
  containers:
    # Main app
    - name: api
      image: my-app:latest
      volumeMounts:
        - name: logs
          mountPath: /var/log/app

    # Log shipper sidecar
    - name: fluent-bit
      image: fluent/fluent-bit:latest
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
          readOnly: true
        - name: fluent-config
          mountPath: /fluent-bit/etc

    # Envoy proxy sidecar (service mesh pattern)
    - name: envoy
      image: envoyproxy/envoy:latest
      ports:
        - containerPort: 9901     # admin
        - containerPort: 15000    # proxy

  volumes:
    - name: logs
      emptyDir: {}
    - name: fluent-config
      configMap:
        name: fluent-bit-config
```

### Lifecycle hooks

```yaml
spec:
  containers:
    - name: app
      lifecycle:
        postStart:               # runs after container starts (async — not guaranteed order)
          exec:
            command: ["/bin/sh", "-c", "echo started > /tmp/started"]

        preStop:                 # runs before container is terminated
          exec:                  # graceful shutdown — allow in-flight requests to finish
            command: ["/bin/sh", "-c", "sleep 5"]
      terminationGracePeriodSeconds: 30  # total time before SIGKILL
```

---

## 19. Helm

Helm is the **package manager for Kubernetes**. Charts are reusable, parameterizable K8s manifests.

```bash
# Install Helm
brew install helm

# Add a chart repository
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Search charts
helm search repo bitnami/postgresql

# Install a release
helm install my-postgres bitnami/postgresql \
  --namespace team-payments \
  --set auth.postgresPassword=secret \
  --set primary.persistence.size=50Gi

# List releases
helm list -n team-payments

# Upgrade
helm upgrade my-postgres bitnami/postgresql \
  --namespace team-payments \
  --set primary.persistence.size=100Gi

# Rollback
helm rollback my-postgres 1

# Uninstall
helm uninstall my-postgres -n team-payments
```

### Chart structure

```
my-app/
  Chart.yaml            # chart metadata
  values.yaml           # default values
  values-prod.yaml      # production overrides
  templates/
    deployment.yaml
    service.yaml
    ingress.yaml
    configmap.yaml
    _helpers.tpl        # reusable template snippets
  charts/               # sub-chart dependencies
```

```yaml
# Chart.yaml
apiVersion: v2
name: my-app
version: 1.2.3             # chart version
appVersion: "2.1.0"        # application version

# values.yaml
replicaCount: 2
image:
  repository: my-registry/my-app
  tag: "2.1.0"
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 80

ingress:
  enabled: true
  host: api.myapp.com

resources:
  requests:
    cpu: 200m
    memory: 256Mi
  limits:
    cpu: 1
    memory: 512Mi
```

```yaml
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "my-app.fullname" . }}
  labels:
    {{- include "my-app.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}
```

```bash
# Install with custom values
helm install my-app ./my-app -f values-prod.yaml

# Render templates without applying (dry run / debug)
helm template my-app ./my-app -f values-prod.yaml
helm install my-app ./my-app --dry-run --debug
```

---

## 20. Custom Resource Definitions (CRDs) & Operators

### CRDs — extend the Kubernetes API

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: databases.mycompany.com
spec:
  group: mycompany.com
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                engine:
                  type: string
                  enum: [postgres, mysql, mongodb]
                version:
                  type: string
                storage:
                  type: string
                replicas:
                  type: integer
                  minimum: 1
                  maximum: 5
  scope: Namespaced
  names:
    plural: databases
    singular: database
    kind: Database
    shortNames: ["db"]
```

```yaml
# Now you can create custom "Database" resources
apiVersion: mycompany.com/v1
kind: Database
metadata:
  name: payments-db
spec:
  engine: postgres
  version: "16"
  storage: "50Gi"
  replicas: 3
```

### Operator Pattern

An **Operator** = CRD + a controller that watches the CRD and reconciles the desired state.

```
User creates: Database CR (desired state)
         ↓
Operator watches for Database changes
         ↓
Operator creates: StatefulSet + Services + Secrets + Backups
         ↓
Operator monitors health, handles upgrades, manages failover
```

```bash
# Popular operators you'll encounter:
# cert-manager     — automatic TLS certificate management
# external-secrets — sync secrets from AWS/GCP/Vault to K8s Secrets
# prometheus-operator — manages Prometheus/Alertmanager via CRDs
# strimzi          — Kafka on Kubernetes
# cloudnative-pg   — PostgreSQL operator
# argocd           — GitOps operator

# Build your own with:
# operator-sdk (Go)
# kubebuilder (Go)
# KOPF (Python)
```

---

## 21. GitOps — ArgoCD & Flux

**GitOps:** Git is the single source of truth for desired cluster state. Changes are made via PRs, not `kubectl apply`.

```
Developer pushes to Git
      ↓
ArgoCD/Flux detects drift between Git and cluster
      ↓
Automatically syncs cluster to match Git
      ↓
If cluster drifts (manual kubectl), ArgoCD alerts or auto-reverts
```

### ArgoCD Application

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: checkout-api
  namespace: argocd
spec:
  project: default

  source:
    repoURL: https://github.com/myorg/k8s-manifests
    targetRevision: main
    path: apps/checkout-api/overlays/production   # Kustomize overlay

  destination:
    server: https://kubernetes.default.svc
    namespace: team-payments

  syncPolicy:
    automated:
      prune: true          # delete resources removed from Git
      selfHeal: true       # revert manual kubectl changes
    syncOptions:
      - CreateNamespace=true
      - PrunePropagationPolicy=foreground
    retry:
      limit: 5
      backoff:
        duration: 5s
        maxDuration: 3m
```

### Kustomize — overlay-based config management

```
base/
  deployment.yaml          # base config
  service.yaml
  kustomization.yaml

overlays/
  staging/
    kustomization.yaml     # patches: 1 replica, staging image tag
  production/
    kustomization.yaml     # patches: 3 replicas, prod image tag, resource limits
```

```yaml
# overlays/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
namespace: team-payments
images:
  - name: my-app
    newTag: "2.1.0"
patches:
  - path: replicas-patch.yaml
  - path: resources-patch.yaml
commonLabels:
  env: production
```

```bash
kubectl apply -k overlays/production/
kubectl diff -k overlays/production/
```

---

## 22. Service Mesh — Istio & Linkerd

A **service mesh** adds a layer of infrastructure for **observability, traffic management, and security** between services — without changing application code.

```
Without mesh: Service A → Service B (direct, unencrypted, no telemetry)

With mesh (sidecar injection):
  Service A → Envoy Proxy → (mTLS, circuit breaker, retries, metrics) → Envoy Proxy → Service B
```

### Istio — traffic management

```yaml
# VirtualService — fine-grained traffic routing
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: checkout-api
spec:
  hosts:
    - checkout-api
  http:
    # Canary: 5% to v2, 95% to v1
    - route:
        - destination:
            host: checkout-api
            subset: v1
          weight: 95
        - destination:
            host: checkout-api
            subset: v2
          weight: 5

    # Retry policy
    - route:
        - destination:
            host: checkout-api
      retries:
        attempts: 3
        perTryTimeout: 2s
        retryOn: 5xx,reset

    # Timeout
      timeout: 10s
---
# DestinationRule — define subsets (v1/v2) and circuit breaker
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: checkout-api
spec:
  host: checkout-api
  subsets:
    - name: v1
      labels:
        version: v1
    - name: v2
      labels:
        version: v2
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 100
    outlierDetection:            # circuit breaker
      consecutive5xxErrors: 5
      interval: 30s
      baseEjectionTime: 30s
```

### mTLS — automatic mutual TLS between services

```yaml
# PeerAuthentication — enforce mTLS in a namespace
apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: default
  namespace: team-payments
spec:
  mtls:
    mode: STRICT               # STRICT | PERMISSIVE | DISABLE
```

---

## 23. Observability

### Prometheus — metrics collection

```yaml
# ServiceMonitor — tells Prometheus which pods to scrape (prometheus-operator)
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: checkout-api-metrics
  labels:
    release: prometheus          # must match Prometheus selector
spec:
  selector:
    matchLabels:
      app: checkout-api
  endpoints:
    - port: http
      path: /metrics
      interval: 15s
```

```yaml
# PrometheusRule — alerting rules
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: checkout-api-alerts
spec:
  groups:
    - name: checkout-api
      rules:
        - alert: HighErrorRate
          expr: |
            rate(http_requests_total{job="checkout-api",status=~"5.."}[5m]) /
            rate(http_requests_total{job="checkout-api"}[5m]) > 0.05
          for: 2m
          labels:
            severity: critical
            team: payments
          annotations:
            summary: "Checkout API error rate > 5%"
            runbook: "https://wiki/runbook/checkout-api-errors"

        - alert: PodRestartingFrequently
          expr: rate(kube_pod_container_status_restarts_total[15m]) > 0.1
          for: 5m
          labels:
            severity: warning
```

### Key kubectl observability commands

```bash
# Resource usage
kubectl top pods -n team-payments
kubectl top nodes

# Events — first place to look when something is wrong
kubectl get events -n team-payments --sort-by='.lastTimestamp'

# Logs
kubectl logs deployment/checkout-api --tail=100 -f
kubectl logs deployment/checkout-api -c api --previous  # previous crashed container

# Describe — full state + events for a resource
kubectl describe pod <pod-name>
kubectl describe node <node-name>
```

### Distributed tracing — OpenTelemetry

```yaml
# Instrument your app with OpenTelemetry SDK, then collect with:
apiVersion: opentelemetry.io/v1alpha1
kind: OpenTelemetryCollector
metadata:
  name: otel-collector
spec:
  mode: Deployment
  config: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
    processors:
      batch: {}
    exporters:
      jaeger:
        endpoint: jaeger-collector:14250
      otlp:
        endpoint: tempo:4317
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [batch]
          exporters: [jaeger, otlp]
```

---

## 24. Multi-Cluster Patterns

### Why multiple clusters?

- **Environment isolation** — dev / staging / production clusters
- **Regional distribution** — clusters per AWS region for latency
- **Blast radius** — isolate teams/products
- **Compliance** — regulatory data residency requirements

### Cluster federation approaches

```bash
# kubectx / kubens — switch between clusters easily
brew install kubectx
kubectx production-us-east-1
kubectx staging-eu-west-1
kubens team-payments

# ArgoCD ApplicationSet — deploy same app to multiple clusters
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: checkout-api
spec:
  generators:
    - clusters:
        selector:
          matchLabels:
            env: production
  template:
    metadata:
      name: '{{name}}-checkout-api'
    spec:
      source:
        repoURL: https://github.com/myorg/k8s-manifests
        path: apps/checkout-api/overlays/production
      destination:
        server: '{{server}}'
        namespace: team-payments
```

### Multi-cluster service discovery

```yaml
# Submariner or Istio multi-cluster: services accessible across clusters
# Service exported from cluster-1:
apiVersion: multicluster.x-k8s.io/v1alpha1
kind: ServiceExport
metadata:
  name: checkout-api
  namespace: team-payments

# Accessible in cluster-2 as:
# checkout-api.team-payments.svc.clusterset.local
```

---

## 25. Production Hardening & Cost Optimisation

### Cluster upgrade strategy

```bash
# 1. Upgrade control plane first (one minor version at a time: 1.28 → 1.29)
# 2. Upgrade worker nodes (rolling — drain, upgrade, uncordon)

# Drain a node before maintenance (gracefully move pods)
kubectl drain node-3 --ignore-daemonsets --delete-emptydir-data

# After upgrade, uncordon
kubectl uncordon node-3

# Managed K8s (EKS/GKE/AKS) handle control plane upgrade for you
# Always read release notes for API deprecations!
kubectl api-versions
kubectl deprecations  # pluto or kubent tool
```

### Resource right-sizing

```bash
# VPA in Off mode — recommends without changing (safe for analysis)
kubectl describe vpa checkout-api-vpa
# Shows: Lower Bound / Target / Upper Bound for cpu/memory

# Goldilocks — GUI for VPA recommendations across all deployments
helm install goldilocks fairwinds-stable/goldilocks
# Then label namespaces: kubectl label ns team-payments goldilocks.fairwinds.com/enabled=true
```

### Cost optimisation patterns

```yaml
# 1. Spot/Preemptible instances for fault-tolerant workloads
spec:
  nodeSelector:
    node.kubernetes.io/lifecycle: spot
  tolerations:
    - key: "spot"
      operator: "Equal"
      value: "true"
      effect: "NoSchedule"

# 2. Cluster Autoscaler — add/remove nodes based on pending pods
# (managed by EKS/GKE/AKS or self-managed via cluster-autoscaler chart)

# 3. Scale to zero with KEDA — idle workloads consume nothing

# 4. Namespace resource quotas — prevent runaway resource usage

# 5. Pod rightsizing — set requests accurately (not 10x what you need)
```

### Security hardening checklist

```bash
# 1. Restrict access to the Kubernetes API (private endpoint)
# 2. Use RBAC with least-privilege (no cluster-admin for CI bots)
# 3. Enable Pod Security Standards (restricted profile)
# 4. Scan images for CVEs (Trivy, Snyk, Grype in CI pipeline)
# 5. Sign container images (cosign / Sigstore)
# 6. Encrypt Secrets at rest (KMS envelope encryption in etcd)
# 7. Use External Secrets Operator (not raw K8s Secrets for sensitive data)
# 8. Network Policies — default-deny, explicit allow
# 9. Audit logging — capture all actions against the API server
# 10. admission controllers — OPA Gatekeeper or Kyverno for policy enforcement

# Example Kyverno policy — require all pods to have resource limits
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: require-resource-limits
spec:
  validationFailureAction: enforce
  rules:
    - name: check-container-resources
      match:
        resources:
          kinds: [Pod]
      validate:
        message: "All containers must have resource limits"
        pattern:
          spec:
            containers:
              - resources:
                  limits:
                    memory: "?*"
                    cpu: "?*"
```

### Disaster recovery

```bash
# Backup etcd (control plane state) — use Velero for full cluster backup
helm install velero vmware-tanzu/velero \
  --set configuration.provider=aws \
  --set configuration.backupStorageLocation.bucket=my-k8s-backups

# Create a backup
velero backup create daily-backup --include-namespaces team-payments

# Restore
velero restore create --from-backup daily-backup

# RTO/RPO targets:
# Regular snapshots: every 1h
# Cross-region backup replication for DR
# Test restore quarterly!
```

---

## 26. DNS & Service Discovery — CoreDNS

**CoreDNS** is the default DNS server in Kubernetes. Every Pod and Service gets a DNS record automatically.

### DNS naming format

```
Service DNS:
  <service-name>.<namespace>.svc.cluster.local
  checkout-api.team-payments.svc.cluster.local

Pod DNS:
  <pod-ip-dashes>.<namespace>.pod.cluster.local
  10-244-1-5.default.pod.cluster.local

StatefulSet pod DNS (via headless service):
  <pod-name>.<headless-service>.<namespace>.svc.cluster.local
  postgres-0.postgres.team-payments.svc.cluster.local
```

### Short names — within the same namespace

```bash
# From a pod in team-payments namespace:
curl http://checkout-api          # resolves checkout-api.team-payments.svc.cluster.local

# Cross-namespace:
curl http://checkout-api.team-payments
curl http://checkout-api.team-payments.svc.cluster.local
```

### How DNS resolution works

```
Pod makes DNS query
   ↓
kube-dns ClusterIP (10.96.0.10) configured in /etc/resolv.conf of every pod
   ↓
CoreDNS pods in kube-system receive the query
   ↓
CoreDNS looks up Service or Endpoint in API server
   ↓
Returns ClusterIP (for Services) or pod IPs (for headless Services)
```

```bash
# Check pod's /etc/resolv.conf
kubectl exec my-pod -- cat /etc/resolv.conf
# Output:
# nameserver 10.96.0.10
# search default.svc.cluster.local svc.cluster.local cluster.local
# options ndots:5

# The search domains let you omit the suffix — "checkout-api" resolves
# by trying checkout-api.default.svc.cluster.local first
```

### Customise CoreDNS (Corefile)

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: coredns
  namespace: kube-system
data:
  Corefile: |
    .:53 {
        errors
        health {
           lameduck 5s
        }
        ready
        kubernetes cluster.local in-addr.arpa ip6.arpa {
           pods insecure
           fallthrough in-addr.arpa ip6.arpa
        }
        # Forward unknown domains to upstream DNS
        forward . /etc/resolv.conf
        cache 30
        loop
        reload
        loadbalance
    }
    # Custom: stub zone for internal services
    internal.company.com:53 {
        forward . 10.0.0.50   # internal DNS server
    }
```

```bash
# Debug DNS from inside a pod
kubectl run dnsutils --image=gcr.io/kubernetes-e2e-test-images/dnsutils:1.3 \
  --restart=Never -- sleep 3600
kubectl exec dnsutils -- nslookup checkout-api.team-payments
kubectl exec dnsutils -- nslookup kubernetes.default
```

---

## 27. Pod Networking & CNI

### How pod networking works

```
K8s networking model rules:
  1. Every pod gets its own IP address
  2. All pods can communicate with all other pods WITHOUT NAT
  3. Nodes can communicate with pods WITHOUT NAT
  4. The IP a pod sees for itself == the IP others use to reach it
```

```
Packet flow — Pod A (node 1) → Pod B (node 2):

  Pod A (10.244.1.5)
    ↓ eth0 (veth pair)
  Node 1 virtual bridge (cni0)
    ↓ overlay network (VXLAN, BGP, etc)
  Node 2 virtual bridge
    ↓ veth pair
  Pod B (10.244.2.8)
```

### CNI Plugins comparison

| Plugin | Mode | Network Policy | Use case |
|---|---|---|---|
| **Flannel** | VXLAN overlay | ❌ (basic) | Simple setups, learning |
| **Calico** | BGP or overlay | ✅ Full | Production, policy-heavy |
| **Cilium** | eBPF | ✅ Advanced | High performance, observability, L7 policy |
| **Weave** | Mesh overlay | ✅ | Multi-cloud |
| **AWS VPC CNI** | Native ENI | ✅ (via Calico) | EKS — pods get real VPC IPs |

### Cilium — eBPF based networking (staff level)

```yaml
# Cilium Network Policy — L7 HTTP-aware (not possible with standard NetworkPolicy)
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: checkout-l7-policy
spec:
  endpointSelector:
    matchLabels:
      app: checkout-api
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: frontend
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
          rules:
            http:
              - method: GET
                path: /products  # only allow GET /products
              - method: POST
                path: /checkout  # and POST /checkout
```

```bash
# Cilium status and connectivity test
cilium status
cilium connectivity test

# Hubble — Cilium's observability layer (see all network flows)
hubble observe --namespace team-payments
hubble observe --pod checkout-api --protocol tcp
```

### IP Address Management (IPAM)

```
Pod CIDR:     10.244.0.0/16  → assigned to pods across all nodes
Service CIDR: 10.96.0.0/12   → assigned to Service ClusterIPs
Node CIDR:    192.168.1.0/24 → physical node IPs

# Each node gets a slice of Pod CIDR:
# node-1: 10.244.1.0/24  (256 pod IPs)
# node-2: 10.244.2.0/24
# node-3: 10.244.3.0/24
```

```bash
# Check pod CIDR allocation per node
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.podCIDR}{"\n"}{end}'
```

---

## 28. Private Registries & imagePullSecrets

### Create imagePullSecret

```bash
# Docker Hub / Generic registry
kubectl create secret docker-registry my-registry-secret \
  --docker-server=registry.company.com \
  --docker-username=ci-bot \
  --docker-password=<token> \
  --docker-email=ci@company.com

# AWS ECR helper (auto-refreshes token)
kubectl create secret docker-registry ecr-secret \
  --docker-server=123456789.dkr.ecr.us-east-1.amazonaws.com \
  --docker-username=AWS \
  --docker-password=$(aws ecr get-login-password --region us-east-1)
```

### Use in Pod/Deployment

```yaml
spec:
  imagePullSecrets:
    - name: my-registry-secret    # attach pull secret to pod
  containers:
    - name: app
      image: registry.company.com/team-payments/checkout-api:2.1.0
```

### Attach to ServiceAccount (best practice — all pods using SA get it automatically)

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: default
  namespace: team-payments
imagePullSecrets:
  - name: my-registry-secret    # every pod using this SA inherits this pull secret
```

### Image Pull Policy

```yaml
containers:
  - name: app
    image: my-registry/app:2.1.0
    imagePullPolicy: IfNotPresent   # default for tagged images
    # Always         — always pull from registry (use for :latest or mutable tags)
    # IfNotPresent   — pull only if not cached on node (recommended for immutable tags)
    # Never          — never pull, must already exist on node (air-gapped)
```

> **Production rule:** Never use `:latest` in production. Always use immutable tags (git SHA or semver). Set `imagePullPolicy: IfNotPresent`.

### AWS IRSA for ECR (no long-lived credentials)

```yaml
# Instead of storing ECR credentials, use IAM roles for service accounts
apiVersion: v1
kind: ServiceAccount
metadata:
  name: app-sa
  namespace: team-payments
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789:role/ECRPullRole
# The kubelet will automatically get a fresh ECR token via IRSA
```

---

## 29. Deployment Strategies — Blue/Green & Canary

### Rolling Update (default) — recap

```
v1 v1 v1 → v1 v1 v2 → v1 v2 v2 → v2 v2 v2
Gradual replacement, maxUnavailable/maxSurge control the rate.
```

### Blue/Green Deployment

Run old (blue) and new (green) versions simultaneously. Flip traffic instantly via Service selector.

```yaml
# Blue deployment (current)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api-blue
spec:
  replicas: 3
  selector:
    matchLabels:
      app: checkout-api
      slot: blue
  template:
    metadata:
      labels:
        app: checkout-api
        slot: blue
        version: "2.0.0"
    spec:
      containers:
        - name: api
          image: my-registry/checkout-api:2.0.0
---
# Green deployment (new version, running alongside blue)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api-green
spec:
  replicas: 3
  selector:
    matchLabels:
      app: checkout-api
      slot: green
  template:
    metadata:
      labels:
        app: checkout-api
        slot: green
        version: "2.1.0"
    spec:
      containers:
        - name: api
          image: my-registry/checkout-api:2.1.0
---
# Service — points to blue initially
apiVersion: v1
kind: Service
metadata:
  name: checkout-api
spec:
  selector:
    app: checkout-api
    slot: blue           # ← change this to "green" to flip traffic
  ports:
    - port: 80
      targetPort: 8080
```

```bash
# Test green deployment (port-forward directly, no traffic impact)
kubectl port-forward deployment/checkout-api-green 8080:8080

# Flip traffic to green (instant, zero downtime)
kubectl patch service checkout-api -p '{"spec":{"selector":{"slot":"green"}}}'

# Rollback: flip back to blue in seconds
kubectl patch service checkout-api -p '{"spec":{"selector":{"slot":"blue"}}}'

# Once satisfied, scale down blue
kubectl scale deployment checkout-api-blue --replicas=0
```

### Canary Deployment (without service mesh)

Gradually shift traffic by controlling replica ratio.

```yaml
# Stable: 9 replicas
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api-stable
spec:
  replicas: 9           # 90% of traffic (9 out of 10 pods)
  selector:
    matchLabels:
      app: checkout-api
      track: stable
  template:
    metadata:
      labels:
        app: checkout-api
        track: stable
    spec:
      containers:
        - name: api
          image: my-registry/checkout-api:2.0.0
---
# Canary: 1 replica = ~10% of traffic
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api-canary
spec:
  replicas: 1           # 10% of traffic
  selector:
    matchLabels:
      app: checkout-api
      track: canary
  template:
    metadata:
      labels:
        app: checkout-api
        track: canary
    spec:
      containers:
        - name: api
          image: my-registry/checkout-api:2.1.0
---
# ONE Service selects BOTH (no track label in selector)
apiVersion: v1
kind: Service
metadata:
  name: checkout-api
spec:
  selector:
    app: checkout-api    # matches both stable and canary pods
  ports:
    - port: 80
      targetPort: 8080
```

```bash
# Gradually increase canary
kubectl scale deployment checkout-api-canary --replicas=3  # 30%
kubectl scale deployment checkout-api-stable --replicas=7  # 70%

# Full rollout
kubectl scale deployment checkout-api-canary --replicas=10
kubectl scale deployment checkout-api-stable --replicas=0
```

> **Note:** For precise percentage-based canary (e.g., exactly 5% regardless of replica count), use a service mesh (Istio VirtualService weights) or an Ingress controller that supports traffic splitting (nginx, traefik, ALB).

---

## 30. Gateway API — Next-gen Ingress

**Gateway API** is the official successor to Ingress. More expressive, role-oriented, and supports TCP/UDP beyond just HTTP.

```
Roles:
  Cluster operator  → manages GatewayClass, Gateway
  App developer     → manages HTTPRoute, TCPRoute, GRPCRoute
```

```yaml
# GatewayClass — defines the controller implementation
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: nginx
spec:
  controllerName: k8s.nginx.org/nginx-gateway-controller
---
# Gateway — provisions the actual load balancer (cluster-level)
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: prod-gateway
  namespace: infra
spec:
  gatewayClassName: nginx
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      tls:
        mode: Terminate
        certificateRefs:
          - name: api-tls-cert
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              gateway-access: allowed   # only namespaces with this label
---
# HTTPRoute — app team manages this in their namespace
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: checkout-api
  namespace: team-payments
spec:
  parentRefs:
    - name: prod-gateway
      namespace: infra             # attach to the shared gateway
  hostnames:
    - api.myapp.com
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /checkout
      backendRefs:
        - name: checkout-api
          port: 80
          weight: 100
    # Traffic splitting (native — no service mesh needed)
    - matches:
        - path:
            type: PathPrefix
            value: /checkout
          headers:
            - name: X-Canary
              value: "true"
      backendRefs:
        - name: checkout-api-v2
          port: 80
          weight: 100
```

### Ingress vs Gateway API

| Feature | Ingress | Gateway API |
|---|---|---|
| HTTP routing | ✅ | ✅ |
| TCP/UDP routing | ❌ | ✅ |
| Traffic weighting | Annotation-only | ✅ Native |
| Header-based routing | Annotation-only | ✅ Native |
| Multi-team / role separation | ❌ | ✅ (GatewayClass/Gateway/Route split) |
| Status & condition reporting | Limited | ✅ Rich |
| gRPC routing | ❌ | ✅ GRPCRoute |

```bash
kubectl get gatewayclasses
kubectl get gateways -A
kubectl get httproutes -A
```

---

## 31. Admission Webhooks — Mutating & Validating

Admission webhooks intercept API server requests **before** objects are persisted. Used for policy enforcement, defaulting, and injection.

```
kubectl apply →  API server
                    ↓
           Authentication & Authorisation
                    ↓
           Mutating Admission Webhooks   ← can MODIFY the object
                    ↓
           Object validation (OpenAPI schema)
                    ↓
           Validating Admission Webhooks ← can ACCEPT or REJECT
                    ↓
           Stored in etcd
```

### MutatingWebhookConfiguration — auto-inject sidecar

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: MutatingWebhookConfiguration
metadata:
  name: sidecar-injector
webhooks:
  - name: inject.sidecar.company.com
    admissionReviewVersions: ["v1"]
    clientConfig:
      service:
        name: sidecar-injector-svc    # your webhook server
        namespace: infra
        path: "/mutate"
      caBundle: <base64-CA>           # TLS — webhooks must be HTTPS
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]              # core API group
        apiVersions: ["v1"]
        resources: ["pods"]
    namespaceSelector:
      matchLabels:
        sidecar-injection: enabled   # only inject in labelled namespaces
    failurePolicy: Fail              # Fail = reject if webhook unreachable; Ignore = allow through
    sideEffects: None
    timeoutSeconds: 5
```

### ValidatingWebhookConfiguration — enforce policy

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: resource-limits-enforcer
webhooks:
  - name: validate.resources.company.com
    admissionReviewVersions: ["v1"]
    clientConfig:
      service:
        name: policy-webhook-svc
        namespace: infra
        path: "/validate"
      caBundle: <base64-CA>
    rules:
      - operations: ["CREATE", "UPDATE"]
        apiGroups: ["apps"]
        apiVersions: ["v1"]
        resources: ["deployments"]
    failurePolicy: Fail
    sideEffects: None
```

### Webhook server response format

```go
// Your webhook server must respond with:
{
  "apiVersion": "admission.k8s.io/v1",
  "kind": "AdmissionReview",
  "response": {
    "uid": "<copy from request>",
    "allowed": true,         // true = allow, false = reject
    "status": {
      "message": "Resource limits are required"  // shown to user on rejection
    },
    // For mutating: JSON Patch operations
    "patchType": "JSONPatch",
    "patch": "<base64 encoded JSON patch>"
  }
}
```

### Kyverno & OPA Gatekeeper — policy engines (no webhook code needed)

```yaml
# Kyverno — Kubernetes-native policy (no Rego needed)
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-latest-tag
spec:
  validationFailureAction: enforce
  rules:
    - name: check-image-tag
      match:
        resources:
          kinds: [Pod]
      validate:
        message: "Using :latest tag is not allowed"
        pattern:
          spec:
            containers:
              - image: "!*:latest"   # deny any image ending in :latest
---
# OPA Gatekeeper — ConstraintTemplate (Rego)
apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata:
  name: k8srequiredlabels
spec:
  crd:
    spec:
      names:
        kind: K8sRequiredLabels
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package k8srequiredlabels
        violation[{"msg": msg}] {
          provided := {label | input.review.object.metadata.labels[label]}
          required := {label | label := input.parameters.labels[_]}
          missing := required - provided
          count(missing) > 0
          msg := sprintf("Missing required labels: %v", [missing])
        }
```

---

## 32. kubectl debug & Ephemeral Containers

**Ephemeral containers** let you inject a debug container into a running pod without restarting it. Essential for debugging distroless or minimal images.

### kubectl debug — attach ephemeral container

```bash
# Inject a debug container into a running pod
kubectl debug -it my-pod \
  --image=busybox \
  --target=app \            # attach to the app container's process namespace
  -- sh

# Use nicolaka/netshoot for network debugging
kubectl debug -it my-pod \
  --image=nicolaka/netshoot \
  -- bash
  # Then inside: nslookup, curl, tcpdump, netstat, ss, dig...

# Debug a node directly (creates a privileged pod on the node)
kubectl debug node/node-1 \
  --image=ubuntu \
  -it -- bash
  # Mounted at /host — access node filesystem
```

### Debug a crashed pod (copy + modify)

```bash
# Create a copy of the pod with a different command (useful for CrashLoopBackOff)
kubectl debug my-crashed-pod \
  --copy-to=debug-copy \
  --container=app \
  -- sleep 3600             # override entrypoint to keep it running

kubectl exec -it debug-copy -c app -- /bin/sh
# Now you can inspect filesystem, run commands manually
```

### Ephemeral container manifest (what kubectl debug does under the hood)

```yaml
# kubectl debug injects this into the running pod via:
# kubectl patch pod my-pod --type json -p '...'

ephemeralContainers:
  - name: debugger
    image: busybox
    command: ["sh"]
    stdin: true
    tty: true
    targetContainerName: app  # shares process namespace with app container
```

### Common debugging workflows

```bash
# 1. DNS not resolving
kubectl debug -it my-pod --image=nicolaka/netshoot -- bash
> nslookup checkout-api.team-payments
> dig +short checkout-api.team-payments.svc.cluster.local

# 2. Can't reach another service
> curl -v http://checkout-api.team-payments:80/health
> telnet checkout-api.team-payments 80

# 3. Network policy blocking traffic
> tcpdump -i eth0 -n port 8080

# 4. Check what env vars the container sees
kubectl exec my-pod -- env | grep -i db

# 5. Check mounted secrets/configmaps
kubectl exec my-pod -- cat /etc/config/config.yaml
kubectl exec my-pod -- ls /var/run/secrets/
```

---

## 33. API Versioning, Deprecation & Cluster Upgrades

### Kubernetes API stability levels

| Level | Example | Stability | Usage |
|---|---|---|---|
| **Alpha** | `v1alpha1` | May be removed any time | Disabled by default, opt-in |
| **Beta** | `v1beta1` | Breaking changes unlikely | Enabled by default |
| **Stable/GA** | `v1`, `apps/v1` | Guaranteed backward compat | Always enabled |

```bash
# List all API versions available in your cluster
kubectl api-versions
kubectl api-resources --verbs=list -o wide
```

### API deprecation policy

```
GA (v1):    supported for at least 12 months or 3 releases after deprecation
Beta:       supported for at least 9 months or 3 releases after deprecation
Alpha:      can be removed in any release

Example deprecation timeline:
  K8s 1.16 — Deployment moved from extensions/v1beta1 → apps/v1
             Old API removed (any manifests using extensions/v1beta1 broke!)
  K8s 1.25 — PodSecurityPolicy removed (replace with Pod Security Admission)
  K8s 1.26 — HPA autoscaling/v2beta2 removed (use autoscaling/v2)
```

### Detect deprecated API usage before upgrading

```bash
# Tool: pluto (checks YAML files and Helm charts for deprecated APIs)
brew install FairwindsOps/tap/pluto
pluto detect-files -d ./k8s-manifests/
pluto detect-helm -owide

# Tool: kubent (kube-no-trouble) — scans live cluster
sh -c "$(curl -sSL https://git.io/install-kubent)"
kubent

# Built-in: kubectl warnings
kubectl apply -f deployment.yaml
# Warning: apps/v1beta1 Deployment is deprecated, use apps/v1
```

### Safe cluster upgrade process

```bash
# ALWAYS upgrade one minor version at a time: 1.28 → 1.29 → 1.30
# Skipping minor versions is NOT supported

# Pre-upgrade checklist:
# 1. Check release notes: https://kubernetes.io/releases/
# 2. Run kubent/pluto — fix all deprecated API usages
# 3. Backup etcd
# 4. Test in staging first
# 5. Check all addon compatibility (CNI, storage drivers, monitoring)

# Managed K8s upgrade (EKS example):
aws eks update-cluster-version --name my-cluster --kubernetes-version 1.29

# Self-managed: upgrade control plane first
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.29.0

# Then upgrade each node (one at a time):
kubectl drain node-1 --ignore-daemonsets --delete-emptydir-data
# SSH into node, upgrade kubelet + kubectl
sudo apt-get update && sudo apt-get install -y kubelet=1.29.0-00 kubectl=1.29.0-00
sudo systemctl restart kubelet
kubectl uncordon node-1
```

### Version skew policy

```
kube-apiserver:    N
kubectl:           N-1 to N+1
kubelet:           N-2 to N
kube-proxy:        must match kubelet version on that node

→ Control plane can be ahead of nodes by up to 2 minor versions
→ Always upgrade control plane BEFORE nodes
```

---

## 34. Quick-Fire Q&A Cheatsheet

| Question | Answer |
|---|---|
| What is a Pod? | Smallest unit. One or more containers sharing network + storage. |
| Pod vs Deployment? | Pod is a single instance. Deployment manages desired count, rolling updates, rollback. |
| ReplicaSet vs Deployment? | Deployment wraps ReplicaSet. Use Deployment always — it manages ReplicaSets for you. |
| Deployment vs StatefulSet? | Deployment = stateless (pods interchangeable). StatefulSet = stable identity, ordered ops. |
| When use DaemonSet? | When exactly one pod per node is needed: log agents, monitoring, network plugins. |
| ClusterIP vs NodePort vs LoadBalancer? | ClusterIP = internal only. NodePort = node IP:port. LoadBalancer = cloud LB with external IP. |
| What is a headless service? | `clusterIP: None` — returns pod IPs directly via DNS. Used with StatefulSets. |
| ConfigMap vs Secret? | ConfigMap = plain config. Secret = base64-encoded sensitive data. Use External Secrets for real encryption. |
| Request vs Limit? | Request = guaranteed, used for scheduling. Limit = max allowed. Exceeding CPU → throttled. Exceeding memory → OOMKilled. |
| What is a QoS class? | Guaranteed (req==limit), Burstable (has requests), BestEffort (none). Determines eviction order. |
| What is a taint? | Mark on a node that repels pods unless they have a matching toleration. |
| Affinity vs Taint? | Affinity attracts pods to nodes/pods. Taints repel pods from nodes. |
| What does a liveness probe do? | Checks if container is alive. Fails → container restarted. |
| Readiness vs Liveness? | Readiness = remove from Service LB. Liveness = restart container. |
| What is an init container? | Runs before app containers, sequentially. Must succeed before any app container starts. |
| What is an Operator? | A controller that manages a CRD — encoding operational knowledge about an app. |
| What is GitOps? | Git is source of truth for cluster state. ArgoCD/Flux syncs cluster to match Git. |
| What is Helm? | Package manager for K8s. Charts = reusable, parameterizable manifest bundles. |
| What is a service mesh? | Infrastructure layer (Istio/Linkerd) adding mTLS, retries, circuit breaking, tracing via sidecar proxies. |
| How does HPA work? | Watches metrics (CPU/mem/custom). Adds/removes pods to hit target utilisation. |
| What is PDB? | PodDisruptionBudget. Guarantees minimum healthy pods during voluntary disruptions (drains). |
| What is KEDA? | Event-driven autoscaler. Scales to zero and scales based on SQS/Kafka/Redis queue depth. |
| How to debug a CrashLoopBackOff? | `kubectl describe pod` for events, `kubectl logs --previous` for last crash logs. |
| How to drain a node? | `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data` |
| What is etcd? | Distributed key-value store. Stores ALL cluster state. Back it up! |
| How does scheduling work? | Scheduler finds unassigned pods → filters nodes (taints, affinity, resources) → scores remaining → picks best. |
| Namespace resource isolation? | ResourceQuota limits total resources. LimitRange sets defaults/max per container. NetworkPolicy controls traffic. |
| How to do zero-downtime deployments? | RollingUpdate strategy + readiness probe (pod only added to LB when ready) + PDB (min available). |
| What is Kustomize? | Overlay-based config management. Base manifests + environment-specific patches. Built into kubectl. |
| How does K8s DNS work? | CoreDNS resolves `<svc>.<ns>.svc.cluster.local`. Short names work within same namespace via search domains in /etc/resolv.conf. |
| What is a CNI plugin? | Container Network Interface — implements pod networking. Calico (BGP+policy), Cilium (eBPF), Flannel (simple overlay). |
| What is imagePullSecret? | A Secret holding registry credentials, attached to a Pod or ServiceAccount so kubelet can pull private images. |
| imagePullPolicy Always vs IfNotPresent? | Always = pull every time (for mutable tags). IfNotPresent = use cache if image exists on node (recommended for semver tags). |
| Blue/Green vs Canary? | Blue/Green: two full environments, instant traffic flip via Service selector. Canary: run small % of new version by replica ratio or weighted routing. |
| What is Gateway API? | Next-gen Ingress replacement. GatewayClass + Gateway (cluster-op) + HTTPRoute (dev). Supports L4/L7, traffic splitting, gRPC natively. |
| What is an admission webhook? | HTTPS webhook called by API server before objects are stored. Mutating = can modify. Validating = can reject. Used for policy, injection, defaulting. |
| failurePolicy Fail vs Ignore? | Fail = reject the request if webhook is unreachable (secure but risky). Ignore = allow it through if webhook is down. |
| How to debug a distroless container? | `kubectl debug -it <pod> --image=nicolaka/netshoot` — injects ephemeral container sharing the pod's process namespace. |
| What is an ephemeral container? | A temporary container injected into a running pod for debugging. Doesn’t restart with the pod. Added via `kubectl debug`. |
| What are K8s API stability levels? | Alpha (v1alpha1) — volatile. Beta (v1beta1) — stable-ish. GA/Stable (v1/apps/v1) — guaranteed compat for 12+ months. |
| How to find deprecated API usage? | `pluto detect-files` on manifests, `kubent` against live cluster. Always check before minor version upgrades. |
| Cluster upgrade rule #1? | Only upgrade one minor version at a time (1.28→1.29). Skipping versions is unsupported. Control plane before nodes. |

---

## Cheatsheet — Common kubectl Commands

```bash
# Context & Config
kubectl config get-contexts
kubectl config use-context my-cluster
kubectl config set-context --current --namespace=my-ns

# Get resources
kubectl get all -n my-ns
kubectl get pods -o wide                  # show node, IP
kubectl get pods -o yaml                  # full YAML
kubectl get pods --watch                  # stream changes

# Debugging
kubectl describe pod <name>               # events + state
kubectl logs <pod> -f --tail=100         # follow logs
kubectl logs <pod> -c <container>        # specific container
kubectl exec -it <pod> -- bash           # shell in
kubectl port-forward pod/<pod> 8080:8080 # local access

# Apply / Delete
kubectl apply -f file.yaml
kubectl apply -f ./directory/
kubectl delete -f file.yaml
kubectl delete pod <name> --grace-period=0  # force delete

# Rollout
kubectl rollout status deployment/<name>
kubectl rollout history deployment/<name>
kubectl rollout undo deployment/<name>

# Editing live resources
kubectl edit deployment my-app           # opens in $EDITOR
kubectl patch deployment my-app -p '{"spec":{"replicas":5}}'

# Resource usage
kubectl top pods --sort-by=memory
kubectl top nodes

# Misc
kubectl api-resources                    # all resource types
kubectl explain deployment.spec.strategy # inline docs
kubectl diff -f file.yaml                # what would change
kubectl get events --sort-by='.lastTimestamp' -A
```

---

*Last updated: March 2026*
