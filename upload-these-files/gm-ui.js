/* GOLD MASTERS: TradingTop-style signal cards + position calculator. Uses the same /api/signals as before. */
(function(){
 var data=[],bal=0,rk=0;
 try{bal=parseFloat(localStorage.getItem('gmBal'))||10000;rk=parseFloat(localStorage.getItem('gmRisk'))||1}catch(e){bal=10000;rk=1}
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function unit(s){s=String(s||'').toUpperCase();if(/XAU|GOLD/.test(s))return 100;if(/XAG|SILVER/.test(s))return 5000;if(/^(EURUSD|GBPUSD|AUDUSD|NZDUSD)/.test(s))return 100000;return 0}
 function lots(x){var d=Math.abs(+x.entry-+x.sl),u=unit(x.symbol);if(!(d>0)||!u||!(bal>0)||!(rk>0))return '–';return (bal*rk/100/(d*u)).toFixed(2)}
 function card(x,i){
  var buy=/buy/i.test(x.direction),c=+x.confidence;if(c>0&&c<=1)c*=100;c=isNaN(c)?0:Math.max(0,Math.min(100,c));
  function t(l,v,k){return v==null||v===''?'':'<div class="'+k+'"><small>'+l+'</small><b>'+esc(v)+'</b></div>'}
  return '<article class="sg"><div class="hd"><div><span class="sym">'+esc(x.symbol)+'</span><span class="tf">'+esc(x.timeframe)+'</span></div><span class="dirb'+(buy?'':' sell')+'">'+esc(x.direction)+'</span></div>'
  +'<div class="px">'+t('Entry',x.entry,'en')+t('TP1',x.tp1,'tp')+t('TP2',x.tp2,'tp')+t('TP3',x.tp3,'tp')+t('SL',x.sl,'sl')+'</div>'
  +'<div class="cf"><span>Setup score</span><b>'+c.toFixed(0)+'/100</b></div><div class="tr"><i style="width:'+c+'%"></i></div>'
  +'<div class="ft"><span>Suggested lots <b id="lot'+i+'">'+lots(x)+'</b></span><button data-f="'+i+'">Follow</button></div></article>';
 }
 function draw(extra){
  var h=extra||'';
  h+='<div class="sgbar"><label>Balance (USD)<input id="sgBal" type="number" min="1" value="'+bal+'" inputmode="decimal"></label><label>Risk per trade (%)<input id="sgRisk" type="number" min="0.1" max="10" step="0.1" value="'+rk+'" inputmode="decimal"></label></div>';
  h+=data.length?data.map(card).join(''):'<p class="muted">No active signals yet.</p>';
  h+='<p class="muted" style="font-size:12px">Suggested lots use balance × risk % and your stop loss. It is an estimate, not advice. Signals never guarantee profit.</p>';
  var el=document.getElementById('signalList');el.innerHTML=h;
  var b=document.getElementById('sgBal'),r=document.getElementById('sgRisk');
  function upd(){bal=parseFloat(b.value);rk=parseFloat(r.value);try{localStorage.setItem('gmBal',bal);localStorage.setItem('gmRisk',rk)}catch(e){}data.forEach(function(x,i){var n=document.getElementById('lot'+i);if(n)n.textContent=lots(x)})}
  b.oninput=upd;r.oninput=upd;
  el.querySelectorAll('button[data-f]').forEach(function(btn){btn.onclick=function(){var x=data[btn.dataset.f];if(window.goDeposit)goDeposit(x.symbol+' '+x.direction+(x.entry?' @ '+x.entry:''))}});
 }
 window.loadSignals=async function(){
  try{
   var j=await req('/api/signals');
   if(j.error){document.getElementById('signalList').innerHTML='<p class="muted">'+esc(j.error)+'</p><button onclick="goDeposit()">Deposit for membership</button>';return}
   data=j.signals||[];
   draw((j.trial&&typeof j.trial_signals_remaining!=='undefined')?'<p class="muted">Free trial: '+esc(j.trial_signals_remaining)+' signal(s) remaining.</p>':'');
  }catch(e){msg(e.message)}
 };
})();
