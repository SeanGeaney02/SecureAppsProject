const { db } = require('../db/database');
function logEvent({ userId=null, eventType, details='', ipAddress='' }) {
  db.prepare(`INSERT INTO security_logs (user_id,event_type,details,ip_address) VALUES (?,?,?,?)`)
    .run(userId,eventType,details,ipAddress);
}
module.exports={logEvent};
