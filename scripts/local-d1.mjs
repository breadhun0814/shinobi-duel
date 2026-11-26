import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
export function localD1(filename=':memory:'){
 const sqlite=new DatabaseSync(filename);sqlite.exec(fs.readFileSync(new URL('../drizzle/0000_duel_rooms.sql',import.meta.url),'utf8').replaceAll('CREATE TABLE ','CREATE TABLE IF NOT EXISTS ').replaceAll('CREATE INDEX ','CREATE INDEX IF NOT EXISTS '));
 const make=(sql,args=[])=>({bind(...values){return make(sql,values);},async first(){await Promise.resolve();return sqlite.prepare(sql).get(...args)||null;},async run(){await Promise.resolve();const r=sqlite.prepare(sql).run(...args);return {success:true,meta:{changes:Number(r.changes)}};}});
 return {prepare:sql=>make(sql),close:()=>sqlite.close()};
}
