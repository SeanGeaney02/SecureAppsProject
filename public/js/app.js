document.querySelectorAll('.dangerous-form').forEach(form=>form.addEventListener('submit',e=>{if(!confirm('Delete this task permanently?'))e.preventDefault();}));
const params = new URLSearchParams(window.location.search);
const message = params.get('message');

if (message) {
    const output = document.createElement('div');
    output.innerHTML = message;
    document.body.appendChild(output);
}