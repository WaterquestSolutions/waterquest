import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {readFileSync,readdirSync} from 'node:fs';
import {allowHumanSubmission} from '../lib/botid-guard.js';
import {makeHandler} from '../api/zoho/engineering-review.js';
import {makeIntakeHandler} from '../api/zoho/intake.js';
import {makeEventHandler} from '../api/zoho/event.js';
import {createPilotHandler} from '../api/pilot-email.js';
import {industries} from '../public/assets/engineering-review/schema.js';
import {protectedRoutes} from '../public/assets/botid/routes.js';
const human={isBot:false,isHuman:true,isVerifiedBot:false};
const blocked=[{isBot:true,isHuman:false},{isBot:false,isHuman:true,isVerifiedBot:true},undefined,{},new Error('verification network failure')];
function response(){return{headers:{},setHeader(k,v){this.headers[k]=v;},end(v){this.body=JSON.parse(v);}};}
function request(body,origin='https://waterquestsolutions.com') {
 const req=Readable.from([JSON.stringify(body)]);
 return Object.assign(req,{method:'POST',headers:{origin,'content-type':'application/json'},body});
}
const engineering={source:'engineering-review',reference:'WQ-11111111-1111-4111-8111-111111111111',fields:{industry:'marine',application:industries.marine.applications[0],projectType:'Technical guidance',message:'Review seawater-powered deck actuation.',firstName:'QA',lastName:'Validation',email:'qa@example.com',consent:true}};
const newsletter={source:'newsletter',fields:{email:'qa@example.com',consent:true}};
const pilot={requestId:'11111111-1111-4111-8111-111111111111',fields:{name:'QA Validation',company:'Internal QA',email:'qa@example.com',province:'BC',applicant:'Business / technology developer',message:'Internal pilot route verification only.',consent:true}};
const cases=[
 ['/api/zoho/engineering-review',engineering,options=>makeHandler({...options,fetcher:options.send})],
 ['/api/zoho/intake',newsletter,options=>makeIntakeHandler({...options,fetcher:options.send})],
 ['/api/zoho/event',{event:'internal_qa'},options=>makeEventHandler(options)],
 ['/api/pilot-email',pilot,options=>createPilotHandler({...options,fetchImpl:options.send})],
];
const env={VERCEL:'1',VERCEL_ENV:'preview',ZOHO_CLIENT_ID:'test',ZOHO_CLIENT_SECRET:'test',ZOHO_REFRESH_TOKEN:'test',ZOHO_FLOW_EVENT_WEBHOOK_URL:'https://example.invalid/qa',RESEND_API_KEY:'test',PILOT_EMAIL_FROM:'QA <qa@example.com>'};
for(const[path,body,make]of cases) {
 test(`${path} rejects bots and verification failures before any external delivery`,async()=>{
  assert.ok(protectedRoutes.some(r=>r.path===path&&r.method==='POST'));
  assert.ok(protectedRoutes.some(r=>r.path===path+'/'&&r.method==='POST'));
  for(const value of blocked) {
   let calls=0,checks=0;
   const res=response();
   await make({env,verifyBot:async config=>{checks++;assert.equal(config.developmentOptions.isDevelopment,false);assert.equal(config.advancedOptions.checkLevel,'basic');if(value instanceof Error)throw value;return value;},send:async()=>{calls++;throw Error('Must not deliver');}})(request(body),res);
   assert.equal(checks,1);assert.equal(calls,0);
   assert.equal(res.statusCode,value instanceof Error?503:403);
   assert.equal(res.body.ok,false);
   assert.equal(res.headers['Cache-Control'],'no-store');
  }
 });
 test(`${path} passes verified humans to the existing delivery logic`,async()=>{
  let calls=0,checks=0;const res=response();
  await make({env,verifyBot:async()=>{checks++;return human;},send:async()=>{calls++;throw Error('Mock delivery unavailable');}})(request(body),res);
  assert.equal(checks,1);assert.equal(calls,1);assert.equal(res.statusCode,502);
 });
}
test('Preview and production cannot inherit the development bypass when NODE_ENV is absent',async()=>{
 for(const env of [{VERCEL:'1'},{VERCEL_ENV:'preview'},{VERCEL_ENV:'production'},{NODE_ENV:'production'},{}]) {
  let actual;const req=request({}),res=response();
  assert.equal(await allowHumanSubmission(req,res,{env,verifyBot:async options=>{actual=options;return human;}}),true);
  assert.equal(actual.developmentOptions.isDevelopment,Object.keys(env).length===0);
  assert.equal(actual.advancedOptions.headers,req.headers);
 }
});
test('Every site page initializes BotID ahead of its form scripts',()=>{
 let count=0;
 function walk(path) {for(const entry of readdirSync(path,{withFileTypes:true})) {const full=path+'/'+entry.name;if(entry.isDirectory())walk(full);else if(entry.name.endsWith('.html')) {const text=readFileSync(full,'utf8'),at=text.indexOf('/assets/wq-botid-loader.js');assert.ok(at>=0,full);for(const script of ['engineering-review/ui.js','wq-zoho-suite.js']) {const formAt=text.indexOf(script);if(formAt>=0)assert.ok(at<formAt,full);}count++;}}}
 walk(new URL('../public',import.meta.url).pathname);assert.ok(count>200);
 const browserSdk=readFileSync(new URL('../public/assets/botid/vendor/core.mjs',import.meta.url),'utf8');
 assert.ok(!browserSdk.includes('process.env.NODE_ENV'));
});
