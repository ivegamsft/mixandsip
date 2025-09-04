Infra for deploying Mix & Sip static site to Azure Storage + CDN

Files:
- main.bicep — Bicep template to create a Storage account with static website enabled, a CDN profile and CDN endpoint that points to the storage static website endpoint.
- deploy.ps1 — PowerShell helper to run `az group create` and `az deployment group create` to deploy the Bicep template.

How to use:
1. Install Azure CLI and Bicep support: https://learn.microsoft.com/cli/azure/
2. Login: az login
3. Choose a resource group name and storage account name (lowercase, 3-24 chars, letters and numbers).
4. Run from f:/Git/popsmokeapp/infra:
   ./deploy.ps1 -resourceGroup my-rg -location westus -storageAccountName mystorageacct123

After deployment you'll get the storage static website URL and the CDN hostname. Add the following repository secrets in GitHub:
- AZURE_CREDENTIALS (service principal JSON for azure/login action)
- RESOURCE_GROUP
- STORAGE_ACCOUNT_NAME
- CDN_PROFILE_NAME
- CDN_ENDPOINT_NAME

Then push to main and the workflow will upload files to the $web container and purge the CDN.
