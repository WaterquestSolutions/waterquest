// Set readiness before the deferred form handlers run. A failed SDK load must
// leave the form recoverable without sending an unverified request.
window.WQBotIdReady = import('/assets/botid/client.js');
window.WQBotIdReady.catch(()=>{});
