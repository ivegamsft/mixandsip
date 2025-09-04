@description('Location for resources')
param location string = resourceGroup().location
@minLength(3)
param storageAccountName string
@minLength(3)
param identityName string = 'mixandsip-uid'

// Create a Storage account for static website
resource storageAccount 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageAccountName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: true
    minimumTlsVersion: 'TLS1_2'
    allowSharedKeyAccess: false
  }
}

// User-assigned managed identity
resource userIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2018-11-30' = {
  name: identityName
  location: location
}

output storageAccountId string = storageAccount.id
output storageStaticEndpoint string = storageAccount.properties.primaryEndpoints.web
output userIdentityClientId string = userIdentity.properties.clientId
output userIdentityPrincipalId string = userIdentity.properties.principalId
output userIdentityResourceId string = userIdentity.id
