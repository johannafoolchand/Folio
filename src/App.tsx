import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Home, FileText, CalendarDays, ChartNoAxesColumnIncreasing, Layers3, PiggyBank, Folder, Settings, Bell, Search, Plus, Wallet, CreditCard, Leaf, MoreHorizontal, X, Pencil, Trash2, Check, CircleHelp, ArrowUpRight, ArrowDownRight, Sparkles, CircleCheck, Clock, Cloud } from "lucide-react";
import { isSupabaseConfigured } from "./supabase";

type Invoice = { id:string; title:string; category:string; dueDate:string; amount:number; status:"À payer"|"Payée" };
type Subscription = { id:string; name:string; provider:string; amount:number; nextDate:string };
type Budget = { income:number; limit:number };
type Goal = { name:string; target:number; saved:number };
type Dialog = "invoice"|"subscription"|"budget"|"goal"|null;
const seedInvoices:Invoice[] = [
 {id:"i1",title:"Loyer",category:"Logement",dueDate:"2026-12-01",amount:950,status:"À payer"},
 {id:"i2",title:"Électricité",category:"Énergie",dueDate:"2026-12-05",amount:128.4,status:"À payer"},
 {id:"i3",title:"Internet",category:"Télécom",dueDate:"2026-12-08",amount:29.99,status:"À payer"},
 {id:"i4",title:"Assurance habitation",category:"Assurance",dueDate:"2026-12-12",amount:16.9,status:"À payer"},
 {id:"i5",title:"Téléphone",category:"Télécom",dueDate:"2026-12-14",amount:19.99,status:"Payée"}
];
const seedBudget={income:2500,limit:2200}, seedGoal={name:"Voyage — Été 2027",target:3000,saved:1200};
const palette=["#d99bbd","#9276b8","#bb9bd0","#e2b5c8","#78889b","#9fae9d"];
const categories=["Logement","Énergie","Courses","Transport","Télécom","Assurance","Loisirs","Autres"];
function readStore<T>(key:string,fallback:T):T { try { const value=localStorage.getItem(key); return value?JSON.parse(value) as T:fallback; } catch { return fallback; } }
const money=(v:number)=>new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(v);
const dateLabel=(v:string)=>v?new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"short"}).format(new Date(v+"T12:00:00")):"Date à définir";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

export default function App(){
 const [active,setActive]=useState("Vue d'ensemble"),[search,setSearch]=useState(""),[dialog,setDialog]=useState<Dialog>(null),[editingId,setEditingId]=useState<string|null>(null);
 const [invoices,setInvoices]=useState<Invoice[]>(()=>readStore("folio.invoices",seedInvoices));
 const [subscriptions,setSubscriptions]=useState<Subscription[]>(()=>readStore("folio.subscriptions",[]));
 const [budget,setBudget]=useState<Budget>(()=>readStore("folio.budget",seedBudget));
 const [goal,setGoal]=useState<Goal>(()=>readStore("folio.goal",seedGoal));
 const [invoiceForm,setInvoiceForm]=useState<Invoice>({id:"",title:"",category:"Autres",dueDate:"2026-12-01",amount:0,status:"À payer"});
 const [subForm,setSubForm]=useState<Subscription>({id:"",name:"",provider:"",amount:0,nextDate:"2026-12-01"});
 const [budgetForm,setBudgetForm]=useState<Budget>(budget),[goalForm,setGoalForm]=useState<Goal>(goal);
 useEffect(()=>{localStorage.setItem("folio.invoices",JSON.stringify(invoices));},[invoices]);
 useEffect(()=>{localStorage.setItem("folio.subscriptions",JSON.stringify(subscriptions));},[subscriptions]);
 useEffect(()=>{localStorage.setItem("folio.budget",JSON.stringify(budget));},[budget]);
 useEffect(()=>{localStorage.setItem("folio.goal",JSON.stringify(goal));},[goal]);
 const total=invoices.reduce((s,x)=>s+x.amount,0),due=invoices.filter(x=>x.status==="À payer").reduce((s,x)=>s+x.amount,0),paid=invoices.filter(x=>x.status==="Payée").reduce((s,x)=>s+x.amount,0),remaining=budget.income-total;
 const monthlySubs=subscriptions.reduce((s,x)=>s+x.amount,0),used=budget.limit?Math.min(100,total/budget.limit*100):0;
 const list=useMemo(()=>invoices.filter(x=>[x.title,x.category,x.status].join(" ").toLowerCase().includes(search.toLowerCase())).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)),[invoices,search]);
 const breakdown=useMemo(()=>{const acc:Record<string,number>={};invoices.forEach(x=>acc[x.category]=(acc[x.category]||0)+x.amount);return Object.entries(acc).sort((a,b)=>b[1]-a[1]);},[invoices]);
 const upcoming=invoices.filter(x=>x.status==="À payer").sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,4);
 const close=()=>{setDialog(null);setEditingId(null);};
 const newInvoice=()=>{setInvoiceForm({id:"",title:"",category:"Autres",dueDate:"2026-12-01",amount:0,status:"À payer"});setEditingId(null);setDialog("invoice");};
 const editInvoice=(x:Invoice)=>{setInvoiceForm({...x});setEditingId(x.id);setDialog("invoice");};
 const saveInvoice=(e:FormEvent)=>{e.preventDefault();if(!invoiceForm.title.trim()||invoiceForm.amount<=0)return;setInvoices(items=>editingId?items.map(x=>x.id===editingId?{...invoiceForm,id:editingId}:x):[...items,{...invoiceForm,id:uid()}]);close();};
 const deleteInvoice=(id:string)=>{if(confirm("Supprimer cette facture ?"))setInvoices(items=>items.filter(x=>x.id!==id));};
 const togglePaid=(item:Invoice)=>setInvoices(items=>items.map(x=>x.id===item.id?{...x,status:x.status==="Payée"?"À payer":"Payée"}:x));
 const newSub=()=>{setSubForm({id:"",name:"",provider:"",amount:0,nextDate:"2026-12-01"});setEditingId(null);setDialog("subscription");};
 const editSub=(x:Subscription)=>{setSubForm({...x});setEditingId(x.id);setDialog("subscription");};
 const saveSub=(e:FormEvent)=>{e.preventDefault();if(!subForm.name.trim()||subForm.amount<=0)return;setSubscriptions(items=>editingId?items.map(x=>x.id===editingId?{...subForm,id:editingId}:x):[...items,{...subForm,id:uid()}]);close();};
 const deleteSub=(id:string)=>{if(confirm("Supprimer cet abonnement ?"))setSubscriptions(items=>items.filter(x=>x.id!==id));};
 const nav=[["Vue d'ensemble",Home],["Factures",FileText],["Calendrier",CalendarDays],["Budget",ChartNoAxesColumnIncreasing],["Abonnements",Layers3],["Épargne",PiggyBank],["Documents",Folder]] as const;
 const reset=()=>{if(confirm("Réinitialiser les données de démonstration ?")){setInvoices(seedInvoices);setSubscriptions([]);setBudget(seedBudget);setGoal(seedGoal);}};
 const title=active==="Vue d'ensemble"?"Bienvenue dans votre espace":active;
 const headDate=new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"long",year:"numeric"}).format(new Date());
 const invoiceTable=(items:Invoice[])=><div className="invoice-table">
  <div className="invoice-head"><span>LIBELLÉ</span><span>ÉCHÉANCE</span><span>CATÉGORIE</span><span>STATUT</span><span>MONTANT</span><span/></div>
  {items.length?items.map(x=><div className="invoice-row" key={x.id}>
   <div className="invoice-title"><div className="invoice-icon"><FileText size={16}/></div><strong>{x.title}</strong></div>
   <span>{dateLabel(x.dueDate)}</span><span className="category-tag">{x.category}</span>
   <button className={"status "+(x.status==="Payée"?"paid":"")} onClick={()=>togglePaid(x)}>{x.status==="Payée"?<CircleCheck size={13}/>:<Clock size={13}/ >}{x.status}</button>
   <strong className="invoice-amount">{money(x.amount)}</strong>
   <div className="row-actions"><button aria-label="Modifier" onClick={()=>editInvoice(x)}><Pencil size={14}/></button><button aria-label="Supprimer" onClick={()=>deleteInvoice(x.id)}><Trash2 size={14}/></button></div>
  </div>):<div className="empty-state">Aucune facture ne correspond à votre recherche.</div>}
 </div>;
 return <div className="app-shell"><div className="app-frame">
  <aside className="sidebar">
   <div className="brand"><div className="brand-mark">F</div><div><strong>FOLIO</strong><small>STUDIO FINANCIER</small></div></div>
   <div className="side-caption">ESPACE PERSONNEL</div>
   <nav className="side-nav">{nav.map(([name,Icon])=><button key={name} className={active===name?"active":""} onClick={()=>setActive(name)}><Icon size={17}/><span>{name}</span>{name==="Factures"&&<em>{invoices.length}</em>}</button>)}</nav>
   <div className="sidebar-bottom"><div className="side-caption">PRÉFÉRENCES</div>
    <button className="side-link" onClick={reset}><Settings size={17}/><span>Réinitialiser la démo</span></button>
    <button className="side-link" onClick={()=>alert("Centre d'aide bientôt disponible.")}><CircleHelp size={17}/><span>Centre d'aide</span></button>
    <div className="side-profile"><div className="profile-avatar">F</div><div><strong>Mon espace</strong><small>Compte personnel</small></div><MoreHorizontal size={17}/></div>
   </div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div className="welcome"><div className="eyebrow">{headDate.toUpperCase()}</div><h1>{title}<span>.</span></h1><p>Votre quotidien financier, avec un peu plus de clarté.</p></div>
    <div className="top-actions"><div className="sync-indicator"><span className={isSupabaseConfigured?"online":""}/>{isSupabaseConfigured?"Cloud connecté":"Enregistré sur cet appareil"}</div><button className="icon-button" onClick={()=>setActive("Calendrier")} aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">F</div></div>
   </header>
   <div className="control-row"><div className="quick-tabs"><button className={active==="Vue d'ensemble"?"selected":""} onClick={()=>setActive("Vue d'ensemble")}>Aperçu</button><button className={active==="Factures"?"selected":""} onClick={()=>setActive("Factures")}>Factures</button><button className={active==="Budget"?"selected":""} onClick={()=>setActive("Budget")}>Budget</button></div>
    <div className="toolbar-right"><label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher une facture"/></label><button className="primary-button" onClick={active==="Abonnements"?newSub:newInvoice}><Plus size={16}/>{active==="Abonnements"?"Nouvel abonnement":"Nouvelle facture"}</button></div>
   </div>
   {active==="Vue d'ensemble"&&<div className="dashboard-layout">
    <section className="hero-card"><div className="card-topline"><span>VUE FINANCIÈRE · {new Intl.DateTimeFormat("fr-FR",{month:"long",year:"numeric"}).format(new Date()).toUpperCase()}</span><button onClick={()=>setActive("Budget")}>Détails <ArrowUpRight size={14}/></button></div><div className="hero-label">Revenus mensuels déclarés</div><div className="hero-amount">{money(budget.income)}</div><div className="hero-bottom"><div><span>Reste estimé</span><strong>{money(remaining)}</strong></div><div><span>Dépenses suivies</span><strong>{money(total)}</strong></div><div><span>À régler</span><strong>{money(due)}</strong></div></div><div className="hero-glow"/></section>
    <section className="insight-card"><div className="insight-icon"><Sparkles size={18}/></div><div className="eyebrow">VOTRE POINT FINANCIER</div><h2>Gardez le cap,<br/>à votre rythme.</h2><p>{due>0?"Vous avez "+money(due)+" de factures à régler. Anticipez les prochaines échéances pour garder une bonne visibilité.":"Toutes vos factures suivies sont réglées. Préparez sereinement la suite."}</p><button onClick={()=>setActive("Factures")}>Voir mes échéances <ArrowUpRight size={14}/></button><div className="insight-orb"/></section>
    <section className="panel watchlist-panel"><div className="panel-heading"><div><span className="eyebrow">À SURVEILLER</span><h2>Prochaines échéances</h2></div><button className="text-action" onClick={()=>setActive("Factures")}>Tout voir <ArrowUpRight size={14}/></button></div>
     {upcoming.length?upcoming.map(x=><div className="watch-row" key={x.id}><div className="watch-symbol"><Clock size={16}/></div><div className="watch-info"><strong>{x.title}</strong><small>{x.category} · {dateLabel(x.dueDate)}</small></div><strong className="watch-price">{money(x.amount)}</strong></div>):<div className="empty-state">Aucune échéance en attente.</div>}
    </section>
    <section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">SUIVI DES SORTIES</span><h2>Vue des dépenses</h2></div><span className="period-chip">Ce mois-ci</span></div><div className="chart-total"><strong>{money(total)}</strong><span><ArrowDownRight size={14}/> Dépenses enregistrées</span></div>
     <div className="spend-bars">{breakdown.length?breakdown.slice(0,5).map(([name,value],i)=><div className="spend-line" key={name}><div className="spend-line-label"><span><i style={{background:palette[i%palette.length]}}/>{name}</span><strong>{money(value)}</strong></div><div className="spend-track"><i style={{width:(total?value/total*100:0)+"%",background:palette[i%palette.length]}}/></div></div>):<div className="empty-state">Ajoutez une facture pour voir vos dépenses.</div>}</div>
    </section>
    <section className="panel budget-panel"><div className="panel-heading"><div><span className="eyebrow">VOTRE ENVELOPPE</span><h2>Budget mensuel</h2></div><button className="round-action" onClick={()=>{setBudgetForm({...budget});setDialog("budget");}}><Pencil size={14}/></button></div><div className="budget-big">{money(budget.limit)}</div><div className="budget-meter"><i style={{width:used+"%"}}/></div><div className="budget-foot"><span>{Math.round(used)} % utilisé</span><strong>{money(Math.max(0,budget.limit-total))} disponible</strong></div><div className="budget-divider"/><div className="mini-stats"><div><span>Payé</span><strong>{money(paid)}</strong></div><div><span>À régler</span><strong>{money(due)}</strong></div></div></section>
    <section className="panel goal-panel"><div className="panel-heading"><div><span className="eyebrow">CAP SUR DEMAIN</span><h2>Objectif d'épargne</h2></div><button className="round-action" onClick={()=>{setGoalForm({...goal});setDialog("goal");}}><Pencil size={14}/></button></div><div className="goal-name"><div className="goal-icon"><Leaf size={18}/></div><strong>{goal.name}</strong></div><div className="goal-amounts"><strong>{money(goal.saved)}</strong><span>sur {money(goal.target)}</span></div><div className="goal-meter"><i style={{width:(goal.target?Math.min(100,goal.saved/goal.target*100):0)+"%"}}/></div><div className="budget-foot"><span>{goal.target?Math.round(goal.saved/goal.target*100):0} % atteint</span><button onClick={()=>{setGoalForm({...goal});setDialog("goal");}}>Modifier</button></div></section>
    <section className="panel invoices-panel"><div className="panel-heading"><div><span className="eyebrow">SUIVI QUOTIDIEN</span><h2>Mes factures</h2></div><button className="text-action" onClick={()=>setActive("Factures")}>Voir tout <ArrowUpRight size={14}/></button></div>{invoiceTable(list.slice(0,5))}<button className="add-inline" onClick={newInvoice}><Plus size={14}/>Ajouter une facture</button></section>
    <section className="panel subscriptions-panel"><div className="panel-heading"><div><span className="eyebrow">PAIEMENTS RÉCURRENTS</span><h2>Abonnements</h2></div><button className="round-action" onClick={newSub}><Plus size={15}/></button></div>
     {subscriptions.length?subscriptions.slice(0,4).map(x=><div className="subscription-row" key={x.id}><div className="subscription-avatar">{x.name.slice(0,1).toUpperCase()}</div><div className="subscription-info"><strong>{x.name}</strong><small>{x.provider||"Service"} · {dateLabel(x.nextDate)}</small></div><strong>{money(x.amount)}</strong><button className="row-edit" onClick={()=>editSub(x)}><Pencil size={13}/></button></div>):<div className="empty-state compact">Aucun abonnement ajouté.</div>}
     <div className="subscription-total"><span>Total mensuel saisi</span><strong>{money(monthlySubs)}</strong></div>
    </section>
   </div>}
   {active==="Factures"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">CENTRALISATION</span><h2>Toutes mes factures</h2><p className="panel-subtitle">Ajoutez, modifiez ou marquez vos factures comme réglées.</p></div><button className="primary-button" onClick={newInvoice}><Plus size={16}/>Ajouter</button></div>{invoiceTable(list)}<div className="table-summary"><span>{invoices.length} facture(s) enregistrée(s)</span><strong>{money(due)} à régler</strong></div></section>}
   {active==="Budget"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">PARAMÈTRES DU MOIS</span><h2>Mon budget</h2><p className="panel-subtitle">Ajustez vos revenus et votre enveloppe de dépenses.</p></div><button className="primary-button" onClick={()=>{setBudgetForm({...budget});setDialog("budget");}}><Pencil size={15}/>Modifier</button></div><div className="budget-detail-grid"><div><span>Revenus mensuels</span><strong>{money(budget.income)}</strong></div><div><span>Enveloppe de dépenses</span><strong>{money(budget.limit)}</strong></div><div><span>Dépenses enregistrées</span><strong>{money(total)}</strong></div><div><span>Reste estimé</span><strong>{money(remaining)}</strong></div></div><h3 className="subheading">Dépenses par catégorie</h3>{breakdown.map(([name,value],i)=><div className="spend-line category-detail" key={name}><div className="spend-line-label"><span><i style={{background:palette[i%palette.length]}}/>{name}</span><strong>{money(value)}</strong></div><div className="spend-track"><i style={{width:(total?value/total*100:0)+"%",background:palette[i%palette.length]}}/></div></div>)}</section>}
   {active==="Abonnements"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">PAIEMENTS RÉCURRENTS</span><h2>Mes abonnements</h2><p className="panel-subtitle">Modifiez ou supprimez vos services enregistrés.</p></div><button className="primary-button" onClick={newSub}><Plus size={16}/>Ajouter</button></div>{subscriptions.length?subscriptions.map(x=><div className="subscription-row large" key={x.id}><div className="subscription-avatar">{x.name.slice(0,1).toUpperCase()}</div><div className="subscription-info"><strong>{x.name}</strong><small>{x.provider||"Service"} · Prochain paiement {dateLabel(x.nextDate)}</small></div><strong>{money(x.amount)}<small className="row-caption"> par mois</small></strong><button className="row-edit" onClick={()=>editSub(x)}><Pencil size={14}/></button><button className="row-edit danger" onClick={()=>deleteSub(x.id)}><Trash2 size={14}/></button></div>):<div className="empty-state large-empty">Vos abonnements apparaîtront ici. Ajoutez votre premier service.</div>}<div className="table-summary"><span>{subscriptions.length} abonnement(s)</span><strong>{money(monthlySubs)} / mois</strong></div></section>}
   {active==="Calendrier"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">AGENDA FINANCIER</span><h2>Échéances à venir</h2><p className="panel-subtitle">Vos factures classées par date de paiement.</p></div><button className="primary-button" onClick={newInvoice}><Plus size={16}/>Ajouter une date</button></div>{[...invoices].sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).map(x=><div className="calendar-row" key={x.id}><div className="calendar-date"><strong>{new Date(x.dueDate+"T12:00:00").getDate()}</strong><small>{new Intl.DateTimeFormat("fr-FR",{month:"short"}).format(new Date(x.dueDate+"T12:00:00"))}</small></div><div className="subscription-info"><strong>{x.title}</strong><small>{x.category}</small></div><strong>{money(x.amount)}</strong><span className={"status "+(x.status==="Payée"?"paid":"")}>{x.status}</span><button className="row-edit" onClick={()=>editInvoice(x)}><Pencil size={14}/></button></div>)}</section>}
   {active==="Épargne"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">PROJETS PERSONNELS</span><h2>Mon objectif d'épargne</h2><p className="panel-subtitle">Mettez à jour votre projet et votre progression.</p></div><button className="primary-button" onClick={()=>{setGoalForm({...goal});setDialog("goal");}}><Pencil size={15}/>Modifier</button></div><div className="savings-feature"><div className="savings-feature-icon"><PiggyBank size={34}/></div><div className="eyebrow">OBJECTIF EN COURS</div><h2>{goal.name}</h2><strong>{money(goal.saved)}</strong><span>sur {money(goal.target)}</span><div className="goal-meter"><i style={{width:(goal.target?Math.min(100,goal.saved/goal.target*100):0)+"%"}}/></div><p>{goal.target?Math.round(goal.saved/goal.target*100):0} % de votre objectif atteint</p></div></section>}
   {active==="Documents"&&<section className="panel full-page-panel"><div className="panel-heading"><div><span className="eyebrow">ARCHIVES</span><h2>Mes documents</h2><p className="panel-subtitle">L'import PDF et le stockage sécurisé seront ajoutés dans une prochaine version.</p></div></div><div className="document-placeholder"><Folder size={35}/><strong>Votre espace documents</strong><p>La gestion des pièces jointes n'est pas encore activée.</p><button className="primary-button" onClick={()=>setActive("Factures")}>Revenir aux factures</button></div></section>}
   <footer className="app-footer"><span>FOLIO <i>·</i> Votre espace financier privé</span><span><Cloud size={14}/>{isSupabaseConfigured?"Synchronisation cloud active":"Données conservées sur cet appareil"}</span></footer>
  </main></div>
  {dialog&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}><div className="modal-card"><button className="modal-close" onClick={close}><X size={18}/></button>
   {dialog==="invoice"&&<form onSubmit={saveInvoice}><div className="modal-kicker">SUIVI DES PAIEMENTS</div><h2>{editingId?"Modifier la facture":"Nouvelle facture"}</h2><p>Ajoutez les informations de votre échéance.</p>
    <label>Nom de la facture<input autoFocus required value={invoiceForm.title} onChange={e=>setInvoiceForm({...invoiceForm,title:e.target.value})} placeholder="Ex. Assurance auto"/></label>
    <div className="form-grid"><label>Catégorie<select value={invoiceForm.category} onChange={e=>setInvoiceForm({...invoiceForm,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Montant (€)<input required min="0.01" step="0.01" type="number" value={invoiceForm.amount||""} onChange={e=>setInvoiceForm({...invoiceForm,amount:Number(e.target.value)})}/></label></div>
    <div className="form-grid"><label>Date d'échéance<input required type="date" value={invoiceForm.dueDate} onChange={e=>setInvoiceForm({...invoiceForm,dueDate:e.target.value})}/></label><label>État<select value={invoiceForm.status} onChange={e=>setInvoiceForm({...invoiceForm,status:e.target.value as Invoice["status"]})}><option>À payer</option><option>Payée</option></select></label></div>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Annuler</button><button type="submit" className="primary-button"><Check size={15}/>Enregistrer</button></div></form>}
   {dialog==="subscription"&&<form onSubmit={saveSub}><div className="modal-kicker">PAIEMENTS RÉCURRENTS</div><h2>{editingId?"Modifier l'abonnement":"Nouvel abonnement"}</h2><p>Centralisez les montants et les dates de vos services.</p>
    <label>Nom du service<input autoFocus required value={subForm.name} onChange={e=>setSubForm({...subForm,name:e.target.value})} placeholder="Ex. Streaming"/></label>
    <div className="form-grid"><label>Fournisseur<input value={subForm.provider} onChange={e=>setSubForm({...subForm,provider:e.target.value})} placeholder="Ex. Spotify"/></label><label>Montant mensuel (€)<input required min="0.01" step="0.01" type="number" value={subForm.amount||""} onChange={e=>setSubForm({...subForm,amount:Number(e.target.value)})}/></label></div>
    <label>Prochain paiement<input type="date" value={subForm.nextDate} onChange={e=>setSubForm({...subForm,nextDate:e.target.value})}/></label>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Annuler</button><button type="submit" className="primary-button"><Check size={15}/>Enregistrer</button></div></form>}
   {dialog==="budget"&&<form onSubmit={e=>{e.preventDefault();setBudget(budgetForm);close();}}><div className="modal-kicker">VOTRE ENVELOPPE</div><h2>Paramétrer le budget</h2><p>Ces montants servent au calcul de votre reste estimé.</p>
    <label>Revenus mensuels (€)<input required min="0" step="0.01" type="number" value={budgetForm.income} onChange={e=>setBudgetForm({...budgetForm,income:Number(e.target.value)})}/></label><label>Budget de dépenses (€)<input required min="0" step="0.01" type="number" value={budgetForm.limit} onChange={e=>setBudgetForm({...budgetForm,limit:Number(e.target.value)})}/></label>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Annuler</button><button type="submit" className="primary-button"><Check size={15}/>Enregistrer</button></div></form>}
   {dialog==="goal"&&<form onSubmit={e=>{e.preventDefault();setGoal(goalForm);close();}}><div className="modal-kicker">CAP SUR DEMAIN</div><h2>Objectif d'épargne</h2><p>Modifiez votre projet et votre progression.</p>
    <label>Nom de l'objectif<input required value={goalForm.name} onChange={e=>setGoalForm({...goalForm,name:e.target.value})}/></label><div className="form-grid"><label>Objectif (€)<input required min="1" type="number" step="0.01" value={goalForm.target} onChange={e=>setGoalForm({...goalForm,target:Number(e.target.value)})}/></label><label>Déjà économisé (€)<input required min="0" type="number" step="0.01" value={goalForm.saved} onChange={e=>setGoalForm({...goalForm,saved:Number(e.target.value)})}/></label></div>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Annuler</button><button type="submit" className="primary-button"><Check size={15}/>Enregistrer</button></div></form>}
  </div></div>}
 </div>;
}
