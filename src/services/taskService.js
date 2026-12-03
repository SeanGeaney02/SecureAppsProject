function calculateProgress(items) {
  if (!items || items.length === 0) return 0;
  const completed = items.filter(i => Number(i.is_completed) === 1).length;
  return Math.round((completed / items.length) * 100);
}
function normaliseChecklist(raw='') {
  return raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,20);
}
module.exports={calculateProgress,normaliseChecklist};
