param(
  [Parameter(Mandatory=$true)] [string] $resourceGroup,
  [Parameter(Mandatory=$true)] [string] $location,
  [Parameter(Mandatory=$true)] [string] $storageAccountName,
  [string] $cdnProfileName = "cdnProfile$(Get-Random -Maximum 99999)",
  [string] $cdnEndpointName = "cdnEndpoint$(Get-Random -Maximum 99999)"
)

if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
  Write-Error "Azure CLI (az) not found. Install from https://aka.ms/azure-cli"
  exit 1
}

Write-Output "Creating resource group (if missing): $resourceGroup in $location"
az group create --name $resourceGroup --location $location | Out-Null

Write-Output "Deploying Bicep template..."
$result = az deployment group create --resource-group $resourceGroup --template-file main.bicep --parameters storageAccountName=$storageAccountName cdnProfileName=$cdnProfileName cdnEndpointName=$cdnEndpointName location=$location -o json | ConvertFrom-Json

if ($result -and $result.properties -and $result.properties.outputs) {
  $outs = $result.properties.outputs
  if ($outs.storageAccountName) { Write-Output "Deployed storage account: $($outs.storageAccountName.value)" }
  if ($outs.cdnHostname) { Write-Output "CDN endpoint hostname: $($outs.cdnHostname.value)" }
}

Write-Output "Enabling static website on the storage account..."
az storage blob service-properties update --account-name $storageAccountName --static-website --index-document index.html --404-document index.html | Out-Null

Write-Output "Retrieving endpoints..."
$webEndpoint = az storage account show --resource-group $resourceGroup --name $storageAccountName --query "primaryEndpoints.web" -o tsv
$cdnHost = az cdn endpoint show --resource-group $resourceGroup --profile-name $cdnProfileName --name $cdnEndpointName --query "hostName" -o tsv

Write-Output "Storage static endpoint: $webEndpoint"
Write-Output "CDN URL: https://$cdnHost"

Write-Output "Deployment finished. You can now configure GitHub Actions to upload site files to the $web container and purge CDN."
