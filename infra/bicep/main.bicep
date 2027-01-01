@description('Environment name (dev, test, staging, prod)')
param envName string = 'dev'

@description('Azure region (India region selected at provisioning)')
param location string = 'centralindia'

@description('Base prefix for JioGhar resources')
param appPrefix string = 'jioghar'

var uniqueSuffix = uniqueString(resourceGroup().id, envName)

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: '${appPrefix}doc${envName}${take(uniqueSuffix, 6)}'
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: '${appPrefix}-kv-${envName}-${take(uniqueSuffix, 6)}'
  location: location
  properties: {
    sku: {
      family: 'A'
      name: 'standard'
    }
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
    enableSoftDelete: true
  }
}
