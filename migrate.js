const { initDb } = require('./db');
initDb().then(()=>{ console.log('migrations done'); process.exit(0); }).catch(e=>{ console.error(e); process.exit(1); });
