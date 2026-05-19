import{i as d,s as n,d as u,h as m}from"./layout-D4XaGA1t.js";h();async function h(){await d(),await g()}async function g(){try{const t=new Date,e=new Date(t.getFullYear(),t.getMonth(),t.getDate()).toISOString(),a=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1).toISOString(),[o,r,s,c,i]=await Promise.all([n.from("movimentacoes").select("id",{count:"exact",head:!0}).eq("status","aberta"),n.from("clientes").select("id",{count:"exact",head:!0}).eq("ativo",!0),n.from("movimentacoes").select("id",{count:"exact",head:!0}).gte("data_hora_entrada",e).lt("data_hora_entrada",a),n.from("movimentacoes").select("id",{count:"exact",head:!0}).gte("data_hora_saida",e).lt("data_hora_saida",a),n.from("movimentacoes").select("id, data_hora_entrada, status, veiculos(placa, clientes(nome))").order("data_hora_entrada",{ascending:!1}).limit(5)]);[o,r,s,c,i].forEach(l=>{if(l.error)throw l.error}),b([{titulo:"Veículos no pátio",valor:o.count||0,icone:"truck",cor:"bg-purple-600"},{titulo:"Mensalistas ativos",valor:r.count||0,icone:"user-group",cor:"bg-emerald-600"},{titulo:"Entradas hoje",valor:s.count||0,icone:"plus",cor:"bg-sky-600"},{titulo:"Saídas hoje",valor:c.count||0,icone:"check-circle",cor:"bg-amber-600"}]),f(i.data||[])}catch(t){await u("Erro ao carregar dashboard",t)}}function b(t){document.getElementById("cards-dashboard").innerHTML=t.map(e=>`
    <article class="card flex items-center gap-4">
      <div class="${e.cor} rounded-lg p-3 text-white">${m(e.icone,"h-7 w-7")}</div>
      <div>
        <p class="text-sm text-slate-500 dark:text-slate-400">${e.titulo}</p>
        <strong class="text-3xl font-bold">${e.valor}</strong>
      </div>
    </article>
  `).join("")}function f(t){const e=document.getElementById("movimentacoes-recentes");if(!t.length){e.innerHTML='<tr><td class="table-cell text-center" colspan="4">Não há movimentações recentes.</td></tr>';return}e.innerHTML=t.map(a=>{var o,r,s;return`
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
      <td class="table-cell font-semibold">${((o=a.veiculos)==null?void 0:o.placa)||"-"}</td>
      <td class="table-cell">${((s=(r=a.veiculos)==null?void 0:r.clientes)==null?void 0:s.nome)||"Avulso"}</td>
      <td class="table-cell">${v(a.data_hora_entrada)}</td>
      <td class="table-cell">${a.status==="aberta"?"Aberta":"Encerrada"}</td>
    </tr>
  `}).join("")}function v(t){return t?new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short"}).format(new Date(t)):"-"}
