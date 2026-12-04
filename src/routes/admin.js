const express=require('express');
const {db}=require('../db/database');
const {requireAdmin}=require('../middleware/auth');
const router=express.Router(); router.use(requireAdmin);

router.get('/',(req,res)=>{
 const users=db.prepare('SELECT id,username,email,role,created_at FROM users ORDER BY created_at DESC').all();
 const tasks=db.prepare('SELECT tasks.*,users.username,users.email FROM tasks JOIN users ON users.id=tasks.user_id ORDER BY tasks.created_at DESC LIMIT 100').all();
 const logs=db.prepare('SELECT security_logs.*,users.email FROM security_logs LEFT JOIN users ON users.id=security_logs.user_id ORDER BY security_logs.created_at DESC LIMIT 100').all();
 res.render('admin',{title:'Administration',users,tasks,logs});
});

module.exports=router;
