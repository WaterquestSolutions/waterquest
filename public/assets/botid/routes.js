// Every browser POST with a corresponding server BotID guard. Both URL forms
// are listed so canonical trailing-slash routing cannot drop protection.
export const protectedRoutes = [
 '/api/zoho/engineering-review',
 '/api/zoho/intake',
 '/api/zoho/event',
 '/api/pilot-email',
].flatMap(path=>[path,path+'/'].map(path=>({path,method:'POST',advancedOptions:{checkLevel:'basic'}})));
