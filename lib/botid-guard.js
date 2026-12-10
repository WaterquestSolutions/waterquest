import {checkBotId} from 'botid/server';

export async function allowHumanSubmission(req,res,{env=process.env,verifyBot=checkBotId}={}) {
 let result;
 try {
  result=await verifyBot({
   advancedOptions:{headers:req.headers||{},checkLevel:'basic'},
   // Plain Vercel functions need not set NODE_ENV. Never inherit the SDK's
   // development bypass on a Preview or Production deployment.
   developmentOptions:{isDevelopment:!env.VERCEL&&!env.VERCEL_ENV&&env.NODE_ENV!=='production'},
  });
 } catch {
  reject(res,503,'verification_unavailable');
  return false;
 }
 if(result?.isBot!==false||result?.isHuman!==true||result?.isVerifiedBot===true) {
  reject(res,403,'verification_failed');
  return false;
 }
 return true;
}
function reject(res,status,error) {
 res.statusCode=status;
 res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');
 res.end(JSON.stringify({ok:false,error,message:'We could not verify this submission. Your entries remain on the page. Refresh and retry, or contact bruce@waterquestsolutions.com.'}));
}
