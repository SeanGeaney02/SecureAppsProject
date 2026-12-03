function attachUser(req,res,next){ res.locals.currentUser=req.session.user || null; next(); }
function requireAuth(req,res,next){
  if(!req.session.user){ req.session.returnTo=req.originalUrl; return res.redirect('/login'); }
  next();
}
function requireAdmin(req,res,next){
  if(!req.session.user) return res.redirect('/login');
  if(req.session.user.role!=='admin') return res.status(403).render('error',{title:'Access denied',message:'Administrator access is required.'});
  next();
}
module.exports={attachUser,requireAuth,requireAdmin};
