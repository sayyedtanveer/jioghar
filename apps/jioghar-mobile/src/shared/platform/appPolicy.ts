import type {AppPolicyDto} from '../api/jiogharApi';

function versionParts(value:unknown):number[]|null {
  if(typeof value!=='string'||!/^\d+\.\d+\.\d+$/.test(value))return null;
  const parts=value.split('.').map(Number);
  return parts.every(Number.isSafeInteger)?parts:null;
}

export function validAppPolicy(value:unknown):value is AppPolicyDto {
  if(!value||typeof value!=='object')return false;
  const p=value as Partial<AppPolicyDto>;
  return !!versionParts(p.minSupportedWebVersion)&&!!versionParts(p.minSupportedMobileVersion)&&typeof p.latestApiVersion==='string'&&p.latestApiVersion.length>0&&typeof p.maintenanceMode==='boolean';
}

export function mobileVersionStatus(current:unknown,minimum:unknown):'supported'|'below-minimum'|'unknown' {
  const a=versionParts(current),b=versionParts(minimum);
  if(!a||!b)return 'unknown';
  for(let i=0;i<3;i++){
    if(a[i]<b[i])return 'below-minimum';
    if(a[i]>b[i])return 'supported';
  }
  return 'supported';
}
