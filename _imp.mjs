import "dotenv/config";
import * as XLSX from "xlsx";
import { readFileSync, readdirSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, ssl:{rejectUnauthorized:false} }) });

const fold = (s)=>String(s??"").replace(/[əƏ]/g,"e").replace(/[ıİIi]/g,"i").replace(/[üÜ]/g,"u").replace(/[öÖ]/g,"o").replace(/[şŞ]/g,"s").replace(/[çÇ]/g,"c").replace(/[ğĞ]/g,"g").toLowerCase();
const TEC=["et dondurul","dondurul","donmus","dondurma","soyudul","sud","toyuq","heyvan","bitki","meyve","banan","bali","yogurt","ikra","kuru","krevetka","pendir","partlayici","detonator","detenator","canli"];
const tesnif=(y)=>{const f=fold(y);return TEC.some(k=>f.includes(k))?"TECILI":"NORMAL";};
const s=(v)=>String(v??"").trim();
const brk=(v)=>{const f=fold(v);return f.startsWith("ferdi")?"FERDI":v.trim();};

const dir="C:/Users/lenovo/Downloads";
const fname=readdirSync(dir).find(x=>/^MELUMAT.*\.xlsx$/i.test(x)&&!x.startsWith("~$"));
console.log("Parse:",fname); console.time("parse");
const wb=XLSX.read(readFileSync(dir+"/"+fname),{type:"buffer",cellStyles:false});
console.timeEnd("parse");
const VS=[["QAZAXISTAN TIR","QAZAXISTAN_TIR",false],["QAZAXISTAN QOŞQU","QAZAXISTAN_QOSQU",true],["TURKMEN-TIR-ari","TURKMEN_TIR",false],["TURKMEN QOSQU","TURKMEN_QOSQU",true]];
const rows=[], firmas=new Set(), brokers=new Set();
for(const [ad,kat,qosqu] of VS){
  const ws=wb.Sheets[ad]; if(!ws){console.log("yox:",ad);continue;}
  const rr=XLSX.utils.sheet_to_json(ws,{header:1,blankrows:false,defval:""});
  const hi=rr.findIndex(r=>r.some(c=>fold(c).includes("soyadi"))); if(hi<0){console.log("başlıq yox:",ad);continue;}
  let n=0;
  for(const r of rr.slice(hi+1)){
    const g=s(r[0]),sa=s(r[1]); if(!g&&!sa)continue; if(fold(sa).includes("soyadi"))continue;
    const fa=s(r[10])||s(r[11])||"NAMƏLUM"; const b=brk(s(r[11]));
    firmas.add(fa); if(b)brokers.add(b);
    const uz=Number(s(r[15]).replace(",",".")), mb=Number(s(r[16]).replace(/[^\d.\-]/g,""));
    rows.push({g,sa,pas:s(r[2]),vet:s(r[3]),sen:s(r[4]),mar:s(r[5]),nis:s(r[6]),qn:s(r[7]),men:s(r[8]),tey:s(r[9]),fa,b,yuk:s(r[12]),gt:s(r[13]),yt:s(r[14]),uz:isNaN(uz)?null:uz,mb:isNaN(mb)?null:mb,kat,qosqu}); n++;
  }
  console.log(`  ${ad}: ${n}`);
}
console.log(`CƏMİ ${rows.length} tır · ${firmas.size} firma · ${brokers.size} broker`);
console.log("Silinir..."); 
await prisma.statusLog.deleteMany(); await prisma.odenis.deleteMany(); await prisma.tir.deleteMany(); await prisma.surucu.deleteMany(); await prisma.broker.deleteMany(); await prisma.firma.deleteMany();
console.log("Firma/broker...");
const fM=new Map(); for(const ad of firmas){const f=await prisma.firma.create({data:{ad}});fM.set(ad,f.id);}
const bM=new Map(); for(const ad of brokers){const b=await prisma.broker.create({data:{ad,tesdiqlenib:true}});bM.set(ad,b.id);}
const now=new Date();
const data=rows.map(t=>({nisan:t.nis||t.g||"—",qosquNisan:t.qn||null,firmaId:fM.get(t.fa),brokerId:t.b?bM.get(t.b)??null:null,yuk:t.yuk||"—",teyinat:t.tey||"—",tesnifat:tesnif(t.yuk),merhele:t.yt?"GETDI":"NOVBEDE",gelisVaxti:now,korpuNovu:"tir",qosqu:t.qosqu,uzunluq:t.uz,menseOlke:t.men||null,teyinatOlke:t.tey||null,senedFormasi:t.sen||null,girisNo:t.g||null,vetendaslik:t.vet||null,avtomobilMarkasi:t.mar||null,surucuAd:t.sa||null,passport:t.pas||null,girisTarixi:t.gt||null,yuklenmeTarixi:t.yt||null,kateqoriya:t.kat,mebleg:t.mb,korpuPulu:0}));
console.log("Import...");
for(let i=0;i<data.length;i+=300){await prisma.tir.createMany({data:data.slice(i,i+300)});process.stdout.write(`\r  ${Math.min(i+300,data.length)}/${data.length}`);}
console.log("\n✔ Bitdi:",{firma:await prisma.firma.count(),broker:await prisma.broker.count(),tir:await prisma.tir.count(),novbede:await prisma.tir.count({where:{merhele:"NOVBEDE"}})});
await prisma.$disconnect();
