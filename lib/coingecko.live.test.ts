import {it,expect,vi} from 'vitest'
import {portfolio,details} from './engine'
import {SOL} from './address'
it.skipIf(process.env.TEST_CG!=='1')('prices a simulated one SOL balance with live CoinGecko data',async()=>{
 const original=globalThis.fetch
 vi.stubGlobal('fetch',async (url:string,opts:RequestInit)=>{
 if(new URL(url).hostname==='pro-api.coingecko.com')return original(url,{...opts,redirect:'error'})
 if(opts.body){
 const value=JSON.parse(String(opts.body)).method==='getAccountInfo'?{lamports:1e9,owner:'1'.repeat(32)}:[]
 return Response.json({result:{value}})
 }
 return Response.json({},{status:503})
 })
 try{
 const p=await portfolio(SOL)
 console.log('Live SOL reference',Number(p.marketValueTotal))
 expect(+p.marketValueTotal).toBeGreaterThan(0)
 const facts=await details(SOL)
 expect(Number(facts.price_usd)).toBeGreaterThan(0)
 console.log('Onchain SOL price',Number(facts.price_usd))
 }finally{vi.unstubAllGlobals()}
},25000)
