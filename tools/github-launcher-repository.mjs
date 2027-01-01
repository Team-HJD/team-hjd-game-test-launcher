// Repository identity survives the reviewed organization rename. These public
// IDs are checked before trusting API asset metadata; URLs alone are not identity.
export const repository='Team-HJD/team-hjd-game-test-launcher';
export const repositoryId=1437240721;
export function assertRepositoryIdentity(value) {
  if(value?.id!==repositoryId || value.node_id!=='R_kgDOVaqNkQ' ||
     value.owner?.id!==183283930 || value.full_name!==repository)
    throw new Error('Launcher repository identity changed');
}
export function assetUrl(tag,name,legacy=false) {
  return `https://github.com/${legacy?'Team-HJD-21/team-hjd-game-test-launcher':repository}/releases/download/${tag}/${name}`;
}
export function matchesPublishedAsset(actual,signed,tag) {
  return actual?.name===signed?.name && actual?.state==='uploaded' &&
    actual.browser_download_url===assetUrl(tag,signed.name) &&
    [assetUrl(tag,signed.name),assetUrl(tag,signed.name,true)].includes(signed.url) &&
    actual.size===signed.bytes && actual.digest==='sha256:'+signed.sha256;
}
