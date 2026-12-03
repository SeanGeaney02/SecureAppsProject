const express=require('express');
const bcrypt=require('bcrypt');
const {db}=require('../db/database');
const {logEvent}=require('../services/logService');
const router=express.Router();

router.get('/register',(req,res)=>res.render('register',{title:'Register',error:null,values:{}}));
router.post('/register',async(req,res)=>{
  const username=(req.body.username||'').trim(); const email=(req.body.email||'').trim().toLowerCase(); const password=req.body.password||'';
  if(username.length<2 || !email.includes('@') || password.length<8){
    return res.status(400).render('register',{title:'Register',error:'Use a name of at least 2 characters, a valid email and a password of at least 8 characters.',values:{username,email}});
  }
  try{
    const hash=await bcrypt.hash(password,12);
    const result=db.prepare('INSERT INTO users (username,email,password_hash) VALUES (?,?,?)').run(username,email,hash);
    logEvent({userId:result.lastInsertRowid,eventType:'REGISTER_SUCCESS',ipAddress:req.ip});
    req.session.regenerate(err=>{
      if(err) return res.status(500).render('error',{title:'Error',message:'Could not create session.'});
      req.session.user={id:Number(result.lastInsertRowid),username,email,role:'user'}; res.redirect('/tasks');
    });
  }catch(e){
    if(String(e.message).includes('UNIQUE')) return res.status(409).render('register',{title:'Register',error:'An account with that email already exists.',values:{username,email}});
    throw e;
  }
});
router.get('/login',(req,res)=>res.render('login',{title:'Login',error:null,values:{}}));
router.post('/login',async(req,res)=>{
  const email=(req.body.email||'').trim().toLowerCase(); const password=req.body.password||'';
  const user=db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if(!user || !(await bcrypt.compare(password,user.password_hash))){
    logEvent({userId:user?.id,eventType:'LOGIN_FAILED',details:`email=${email}`,ipAddress:req.ip});
    return res.status(401).render('login',{title:'Login',error:'The email or password was not recognised.',values:{email}});
  }
  req.session.regenerate(err=>{
    if(err) return res.status(500).render('error',{title:'Error',message:'Could not create session.'});
    req.session.user={id:user.id,username:user.username,email:user.email,role:user.role};
    logEvent({userId:user.id,eventType:'LOGIN_SUCCESS',ipAddress:req.ip});
    const target=req.session.returnTo||'/tasks'; delete req.session.returnTo; res.redirect(target);
  });
});
router.post('/logout',(req,res)=>{
  const userId=req.session.user?.id; logEvent({userId,eventType:'LOGOUT',ipAddress:req.ip});
  req.session.destroy(()=>{res.clearCookie('securetask.sid'); res.redirect('/login');});
});
module.exports=router;
