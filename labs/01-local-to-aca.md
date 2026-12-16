# Internal lab candidate: local prototype to Azure Container Apps

**Status: not approved for publication.** Game engine tests passed; browser, Docker and Azure commands below remain unexecuted. This is an execution aid for an authorized disposable sandbox, not a production runbook. No actual URLs or credentials are embedded. PowerShell 7. Check each native command's exit code before continuing; do not run the whole file as a script.

## Prepare and validate locally

Prerequisites: Git, Node 22+, Python 3, Docker with Linux containers, Azure CLI, an approved sandbox subscription, spending ceiling, role-assignment rights and provider registrations. Start at the repository root. Make a small visible customization in `public/index.html` and commit it in a local branch. Capture the commit and test output. Read-only checks:

```powershell
Get-ChildItem
node --test tests/engine.test.mjs
node --check public/game.mjs
node --check public/engine.mjs
docker version
az version
```

Start a local static preview (starts a local process, loopback only):

```powershell
python -m http.server 8081 --bind 127.0.0.1 --directory public
```

Open http://127.0.0.1:8081. Test Space, pointer, restart, scoring, browser persistence and touch on a real phone via the later HTTPS endpoint. Capture screenshots without account information. Stop the server with Ctrl+C before binding Docker to the same port.

## Package the app

Resolve and pin a reviewed Nginx base image digest before the release build. Use a fresh tag for every build. The following commands mutate only local Docker state; stop if names already exist. Use amd64 for the target lab, validate the selected platform in Azure first.

```powershell
$tag = 'v0.1.0-lab'
$localImage = "cloud-hopper:$tag"
docker build --platform linux/amd64 -t $localImage .
docker run --name cloud-hopper-lab --rm -d -p 127.0.0.1:8081:80 $localImage
Invoke-WebRequest http://127.0.0.1:8081/healthz
Invoke-WebRequest http://127.0.0.1:8081/
docker logs cloud-hopper-lab
```

Validate game rendering and module MIME types as well as health. A 200 health check alone is not gameplay proof. Stop this specific container after testing (`docker stop cloud-hopper-lab`).

## Isolate the Azure scope

Read-only after sign-in: `az account list -o table`, `az account show -o table`. Select the explicitly authorized subscription (`az account set --subscription $subscription`); recheck it. Set `$subscription`, `$location`, `$rg`, `$acr`, `$envName`, `$appName`, `$identityName` and `$operatorObjectId` to approved values; ensure the group and registry names are new. Review projected cost and public exposure before creating anything. Provider registration (subscription mutation) requires separate authorized scope; verify Microsoft.App, Microsoft.ContainerRegistry, Microsoft.ManagedIdentity, Microsoft.OperationalInsights first. Never repurpose an existing group.

## Publish a versioned image

Mutating, dedicated group only; requires resource creation and role-assignment authority. Explicitly choose classic RBAC registry mode for this beginner lab, verify CLI support, do not change any existing registry's mode. Confirm the registry's actual mode after creation. No registry admin credentials.

```powershell
az group create -n $rg -l $location --tags project=cloud-hopper purpose=lab
az acr create -g $rg -n $acr --sku Basic --role-assignment-mode rbac --admin-enabled false
$acrId = az acr show -g $rg -n $acr --query id -o tsv
$server = az acr show -g $rg -n $acr --query loginServer -o tsv
az acr show -g $rg -n $acr --query roleAssignmentMode -o tsv
```

Have an authorized administrator grant the operator `AcrPush` on this new registry (for classic RBAC only). If ABAC is selected instead, use appropriate repository-scoped writer/reader roles and validate catalog access. Allow role propagation. Then publish:

```powershell
az acr login -n $acr
$target = "${server}/cloud-hopper:${tag}"
docker tag $localImage $target
docker push $target
az acr repository show -n $acr --image "cloud-hopper:$tag" --query digest -o tsv
```

Record the returned digest and set `$digest` to that exact value. Verify it is nonempty and matches the intended build; use `$image = "${server}/cloud-hopper@${digest}"` for deployments. Do not overwrite a published tag.

## Deploy ACA using managed identity

Mutating, dedicated group only. Use an authorized role administrator for `AcrPull`. Check ARM audience authentication and enable only on this new dedicated registry if needed. Install/update the CLI extension locally if necessary. Allow RBAC propagation before creating the app.

```powershell
az identity create -g $rg -n $identityName
$identityId = az identity show -g $rg -n $identityName --query id -o tsv
$principal = az identity show -g $rg -n $identityName --query principalId -o tsv
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role AcrPull --scope $acrId
az acr config authentication-as-arm show -r $acr
az containerapp env create -g $rg -n $envName -l $location
az containerapp create -g $rg -n $appName --environment $envName --image $image --user-assigned $identityId --registry-identity $identityId --registry-server $server --ingress external --target-port 80 --min-replicas 0 --max-replicas 2 --cpu 0.25 --memory 0.5Gi
```

If pull fails: verify identity resource ID vs principal ID, registry permissions mode, scope and network reachability; do not enable admin credentials as a shortcut. Capture the actual deployment state, revision and digest. Read-only verification:

```powershell
$fqdn = az containerapp show -g $rg -n $appName --query properties.configuration.ingress.fqdn -o tsv
Invoke-WebRequest "https://${fqdn}/healthz"
Invoke-WebRequest "https://${fqdn}/"
az containerapp revision list -g $rg -n $appName -o table
az containerapp logs show -g $rg -n $appName --tail 50
```

Confirm HTTPS certificate validity, HTTP redirect, real gameplay on desktop and mobile, and scale-to-zero cold-start behavior. Capture sanitized logs, timestamps and screenshot evidence. A public app is internet-accessible; no private identifiers or test data belong in its files. Retain the public demo only if the owner intends to fund it. Otherwise list the group's resources and confirm ownership before deleting the entire dedicated group in a separate, explicitly authorized action; verify deletion. Never delete a shared group. Cost alerts are not spending caps.

## Sources for preflight/reverification
- https://learn.microsoft.com/en-us/azure/container-apps/managed-identity-image-pull
- https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions
- https://learn.microsoft.com/en-us/cli/azure/acr
- https://docs.docker.com/engine/network/port-publishing/
