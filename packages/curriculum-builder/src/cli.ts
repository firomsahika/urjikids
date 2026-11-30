import { compileAllStarterManifests } from './index';

const manifests = compileAllStarterManifests();
console.log('Compiled UrjiiKids Offline Curriculum Packs:');
console.table(manifests);

