import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {repository,assertRepositoryIdentity,assetUrl,matchesPublishedAsset} from './github-launcher-repository.mjs';
import {synchronizePublishedFeed} from './sync-published-launcher-feed.mjs';

const identity={id:1437240721,node_id:'R_kgDOVaqNkQ',owner:{id:183283930},full_name:repository};
let checks=0;
assertRepositoryIdentity(identity);checks++;
for(const changed of [{id:1},{node_id:'different'},{owner:{id:1}},{full_name:'other/team-hjd-game-test-launcher'}]){
  assert.throws(()=>assertRepositoryIdentity({...identity,...changed}));checks++;
}
// An existing immutable, pinned-key feed is deliberately not re-signed or edited.
const bytes=readFileSync(new URL('../website/updates/stable.json',import.meta.url));
const signed=JSON.parse(Buffer.from(JSON.parse(bytes).payload,'base64').toString('utf8'));
const tag='v'+signed.version;
const files=Object.values(signed.platforms).flatMap(p=>Object.values(p));
const published=files.map(f=>({name:f.name,state:'uploaded',size:f.bytes,digest:'sha256:'+f.sha256,browser_download_url:assetUrl(tag,f.name)}));
for(const file of files)for(const legacy of [true,false]){
  const actual=published.find(a=>a.name===file.name);
  const input={...file,url:assetUrl(tag,file.name,legacy)};
  assert(matchesPublishedAsset(actual,input,tag));checks++;
  for(const bad of [{url:assetUrl(tag,file.name).replace('/Team-HJD/','/unknown/')},{url:file.url+'?x=1'},{bytes:file.bytes+1},{sha256:'0'.repeat(64)}]){
    assert(!matchesPublishedAsset(actual,{...input,...bad},tag));checks++;
  }
}
const feedAsset={name:'launcher-stable.json',state:'uploaded',size:bytes.length,digest:'sha256:'+createHash('sha256').update(bytes).digest('hex'),browser_download_url:assetUrl(tag,'launcher-stable.json')};
const metadata={tag_name:tag,draft:false,prerelease:false,immutable:true,assets:[...published,feedAsset,...Array.from({length:4},(_,i)=>({name:'unused-'+i}))]};
async function exercise(change=()=>{},expectSuccess=false){
  const repo=structuredClone(identity),release=structuredClone(metadata);let downloaded=bytes;
  const update=change(repo,release);if(update)downloaded=update;
  const writes=[];
  const request=async(url,options)=>{
    assert(!options.headers?.Authorization && !options.headers?.Cookie && !options.credentials,'No credentials in public metadata requests');
    if(url.startsWith('https://testlauncher.teamhjd.com/updates/stable.json?sync='))return new Response(bytes);
    if(url===`https://api.github.com/repos/${repository}`)return Response.json(repo);
    if(url===`https://api.github.com/repos/${repository}/releases/latest`)return Response.json(release);
    if(url===assetUrl(tag,'launcher-stable.json'))return new Response(downloaded);
    throw Error('Unexpected fetch: '+url);
  };
  const job=()=>synchronizePublishedFeed({request,write:(path,data)=>writes.push(Buffer.from(data))});
  if(expectSuccess){await job();assert.equal(writes.length,1);assert.deepEqual(writes[0],bytes);}
  else{await assert.rejects(job);assert.equal(writes.length,0);}
  checks++;
}
await exercise(()=>{},true);
await exercise(repo=>{repo.id=1;});
await exercise(repo=>{repo.owner.id=1;});
await exercise((repo,release)=>{release.immutable=false;});
await exercise((repo,release)=>{release.assets[0].digest='sha256:'+'0'.repeat(64);});
await exercise((repo,release)=>{release.assets[0].browser_download_url=release.assets[0].browser_download_url.replace('/Team-HJD/','/unknown/');});
await exercise((repo,release)=>{release.assets[0].state='new';});
await exercise((repo,release)=>{release.assets[6].digest='sha256:'+'0'.repeat(64);});
await exercise(()=>{const envelope=JSON.parse(bytes);const payload=JSON.parse(Buffer.from(envelope.payload,'base64'));payload.platforms['windows-x64'].payload.url=assetUrl(tag,payload.platforms['windows-x64'].payload.name);envelope.payload=Buffer.from(JSON.stringify(payload)).toString('base64');return Buffer.from(JSON.stringify(envelope));});
console.log(`PASS ${checks} repository rename assertions; exact identity, legacy/current URLs, signed-byte preservation and metadata fail-closed checks.`);
