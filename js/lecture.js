{
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('.node');if(b)location.href='tool.html#'+encodeURIComponent(b.dataset.path)});
document.querySelectorAll('.check input').forEach((c,i)=>{try{c.checked=localStorage.getItem('gdp-ck'+i)==='1'}catch(e){}c.addEventListener('change',()=>{try{localStorage.setItem('gdp-ck'+i,c.checked?'1':'0')}catch(e){}})});
}
