const express=require('express');
const {db}=require('../db/database');
const {requireAuth}=require('../middleware/auth');
const {normaliseChecklist,calculateProgress}=require('../services/taskService');
const {logEvent}=require('../services/logService');
const router=express.Router(); router.use(requireAuth);

function taskForUser(taskId,userId){ return db.prepare('SELECT * FROM tasks WHERE id=? AND user_id=?').get(taskId,userId); }
function decorate(task){ const items=db.prepare('SELECT * FROM checklist_items WHERE task_id=? ORDER BY position,id').all(task.id); return {...task,items,progress:calculateProgress(items)}; }
router.get('/', (req, res) => {
    const q = (req.query.q || '').trim();
    const status = req.query.status || 'all';
    let sql = `SELECT * FROM tasks WHERE user_id = ${req.session.user.id}`;
    if (q) {
    sql = `SELECT * FROM tasks WHERE title LIKE '%${q}%' OR description LIKE '%${q}%'`;
}
    if (['todo', 'completed'].includes(status)) {
        sql += ` AND status='${status}'`;
    }
    sql += ' ORDER BY created_at DESC';

const tasks = db.prepare(sql).all().map(decorate);

    res.render('tasks/index', {
        title: 'My Tasks',
        tasks,
        q,
        status
    });

});
router.get('/new',(req,res)=>res.render('tasks/form',{title:'New Task',task:null,error:null,checklistText:''}));
router.post('/',(req,res)=>{
  const title=(req.body.title||'').trim(); const description=(req.body.description||'').trim();
  if(!title || title.length>120 || description.length>2000) return res.status(400).render('tasks/form',{title:'New Task',task:null,error:'Title is required (maximum 120 characters); description maximum is 2,000.',checklistText:req.body.checklist||''});
  const items=normaliseChecklist(req.body.checklist); const tx=db.transaction(()=>{const r=db.prepare('INSERT INTO tasks (user_id,title,description) VALUES (?,?,?)').run(req.session.user.id,title,description); const stmt=db.prepare('INSERT INTO checklist_items (task_id,item_text,position) VALUES (?,?,?)'); items.forEach((x,i)=>stmt.run(r.lastInsertRowid,x,i)); return r.lastInsertRowid;});
  const id=tx(); logEvent({userId:req.session.user.id,eventType:'TASK_CREATED',details:`task_id=${id}`,ipAddress:req.ip}); res.redirect(`/tasks/${id}`);
});
router.get('/:id',(req,res)=>{const task=taskForUser(req.params.id,req.session.user.id); if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'}); res.render('tasks/show',{title:task.title,task:decorate(task)});});
router.get('/:id/edit',(req,res)=>{const task=taskForUser(req.params.id,req.session.user.id); if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'}); const full=decorate(task); res.render('tasks/form',{title:'Edit Task',task:full,error:null,checklistText:full.items.map(i=>i.item_text).join('\n')});});
router.post('/:id/update',(req,res)=>{const task=taskForUser(req.params.id,req.session.user.id); if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'}); const title=(req.body.title||'').trim(),description=(req.body.description||'').trim(); if(!title||title.length>120||description.length>2000)return res.status(400).render('tasks/form',{title:'Edit Task',task:decorate(task),error:'Check the title and description lengths.',checklistText:req.body.checklist||''}); const items=normaliseChecklist(req.body.checklist); const tx=db.transaction(()=>{db.prepare('UPDATE tasks SET title=?,description=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').run(title,description,task.id,req.session.user.id); db.prepare('DELETE FROM checklist_items WHERE task_id=?').run(task.id); const stmt=db.prepare('INSERT INTO checklist_items(task_id,item_text,position) VALUES (?,?,?)');items.forEach((x,i)=>stmt.run(task.id,x,i));});tx(); logEvent({userId:req.session.user.id,eventType:'TASK_UPDATED',details:`task_id=${task.id}`,ipAddress:req.ip});res.redirect(`/tasks/${task.id}`);});
router.post('/:id/toggle',(req,res)=>{const task=taskForUser(req.params.id,req.session.user.id); if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'}); const status=task.status==='completed'?'todo':'completed';db.prepare('UPDATE tasks SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status,task.id);logEvent({userId:req.session.user.id,eventType:'TASK_STATUS_CHANGED',details:`task_id=${task.id};status=${status}`,ipAddress:req.ip});res.redirect(req.get('referer')||'/tasks');});
router.post('/:taskId/items/:itemId/toggle',(req,res)=>{const task=taskForUser(req.params.taskId,req.session.user.id);if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'});db.prepare('UPDATE checklist_items SET is_completed=CASE is_completed WHEN 1 THEN 0 ELSE 1 END WHERE id=? AND task_id=?').run(req.params.itemId,task.id);const full=decorate(task);const status=full.items.length&&full.progress===100?'completed':'todo';db.prepare('UPDATE tasks SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status,task.id);res.redirect(`/tasks/${task.id}`);});
router.post('/:id/delete',(req,res)=>{const task=taskForUser(req.params.id,req.session.user.id);if(!task)return res.status(404).render('error',{title:'Not found',message:'Task not found.'});db.prepare('DELETE FROM tasks WHERE id=? AND user_id=?').run(task.id,req.session.user.id);logEvent({userId:req.session.user.id,eventType:'TASK_DELETED',details:`task_id=${task.id}`,ipAddress:req.ip});res.redirect('/tasks');});
module.exports=router;
