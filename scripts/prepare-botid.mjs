// Publish the framework-free BotID browser SDK for this static site.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const sdk=new URL('node_modules/botid/',root);
const destination=new URL('public/assets/botid/vendor/',root);
await mkdir(destination,{recursive:true});
const source=await readFile(new URL('dist/client/core/index.mjs',sdk),'utf8');
// The package expects a bundler to replace this build-time constant.
const browserSource=source.replaceAll('process.env.NODE_ENV',JSON.stringify('production')).replace(/\n\/\/# sourceMappingURL=.*$/,'');
if(/\b(?:import\s|require\(|process\.)/.test(browserSource))throw new Error('BotID browser SDK needs bundling; do not publish an unresolved module.');
await writeFile(new URL('core.mjs',destination),browserSource);
await copyFile(new URL('LICENSE.md',sdk),new URL('LICENSE.md',destination));
console.log('Prepared BotID browser SDK.');
