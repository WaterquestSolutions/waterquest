import {initBotId} from './vendor/core.mjs';
import {protectedRoutes} from './routes.js';
// Vercel's challenge endpoints are available on deployments, not this static
// localhost preview. The server SDK likewise uses its documented local mode.
if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
 initBotId({protect:protectedRoutes});
}
