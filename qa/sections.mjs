import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome"});
try{
const p=await browser.newPage({viewport:{width:1100,height:690},hasTouch:true});
p.on("pageerror",console.error);
await p.goto("http://localhost:4173/");
await p.waitForSelector("canvas");
const check=async i=>{
await p.waitForTimeout(1460);
const v=await p.evaluate(()=>[scrollY,innerHeight,Array.from(document.querySelectorAll(".copy")).findIndex(e=>!e.inert)]);
console.log(i,v);assert.equal(v[0],i*v[1]);assert.equal(v[2],i)
};
for(let i=1;i<=5;i++){
await p.mouse.wheel(0,1200);
if(i===1)for(let j=0;j<9;j++)await p.mouse.wheel(0,100-j*10);
await check(i)}
await p.mouse.wheel(0,-100);
await check(4);
await p.setViewportSize({width:390,height:844});
await p.waitForTimeout(500);
await p.keyboard.press("Home");
await p.waitForTimeout(2400);
const c=await p.context().newCDPSession(p);
for(const dir of [1,-1]){
for(let j=0;j<9;j++){
await c.send("Input.dispatchTouchEvent",{type:j?"touchMove":"touchStart",touchPoints:[{x:194,y:260-dir*j*22}]})
}
await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
await check(dir===1?1:0)
}
}finally{await browser.close()}
