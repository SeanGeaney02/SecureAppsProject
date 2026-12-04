require('dotenv').config();
const express=require('express'); const path=require('path'); const session=require('express-session');
const {initialiseSchema}=require('./db/database'); const {attachUser}=require('./middleware/auth');
initialiseSchema(); const app=express();
app.set('view engine','ejs'); app.set('views',path.join(__dirname,'../views'));
app.use(express.urlencoded({extended:false,limit:'20kb'})); app.use(express.static(path.join(__dirname,'../public')));
app.use(session({name:'securetask.sid',secret:process.env.SESSION_SECRET||'development-only-secret-change-me',resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:1000*60*60*2}}));
app.use(attachUser);
app.get('/',(req,res)=>res.redirect(req.session.user?'/tasks':'/login'));
app.use(require('./routes/auth')); app.use('/tasks',require('./routes/tasks')); app.use('/admin',require('./routes/admin'));
app.use((req,res)=>res.status(404).render('error',{title:'Not found',message:'The requested page was not found.'}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).render('error',{title:'Application error',message:'Something went wrong. Please try again.'});});
const port = Number(process.env.PORT) || 3000;
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Task Manager running at http://localhost:${port}`);
    });
}
module.exports=app;
