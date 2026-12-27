import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { readLimitedBody } from '../app/lib/request-body';
import { rateLimit } from '../app/lib/rate-limit';
import { POST as enquiry } from '../app/api/enquiries/route';
import { POST as retired } from '../app/api/recaptcha/route';
import { POST as tiktok } from '../app/api/tiktok-events/route';

const base = 'https://www.cdvrswrld.com';
function request(body: string, type = 'application/json') {
 return new Request(`${base}/api/enquiries`, {method:'POST',headers:{origin:base,'content-type':type,'x-forwarded-for':'security-validation'},body});
}
test('body limits reject declared and actual bytes, including multibyte text', async () => {
 await assert.rejects(readLimitedBody(new Request(base,{method:'POST',headers:{'content-length':'12001'},body:'x'})), RangeError);
 await assert.rejects(readLimitedBody(new Request(base,{method:'POST',body:'🔥'.repeat(3001)})), RangeError);
 assert.equal(await readLimitedBody(new Request(base,{method:'POST',body:'hello'})), 'hello');
 let cancelled = false;
 const stream = new ReadableStream({pull(controller){controller.enqueue(new Uint8Array(7000));},cancel(){cancelled=true;}});
 await assert.rejects(readLimitedBody(new Request(base,{method:'POST',body:stream,duplex:'half'} as RequestInit)), RangeError);
 assert.equal(cancelled,true);
});
test('enquiry rejects malformed JSON, null, oversized bodies and misleading content types',async()=>{
 for(const [body,type,status] of [['{','application/json',400],['null','application/json',400],['[]','application/json',400],['x'.repeat(12001),'application/json',413],['{}','application/json-evil',415]] as const) {
  assert.equal((await enquiry(request(body,type))).status,status);
 }
});
test('production rate limits ignore spoofed forwarded-for and return retry guidance',()=>{
 const original = process.env.VERCEL;
 process.env.VERCEL='1';
 try {
  const req=(spoof:string,ip='192.0.2.1')=>new Request(base,{headers:{'x-forwarded-for':spoof,'x-vercel-forwarded-for':ip}});
  assert.equal(rateLimit(req('one'),'test-production',1,60000),null);
  const blocked=rateLimit(req('two'),'test-production',1,60000)!;
  assert.equal(blocked.status,429); assert.ok(Number(blocked.headers.get('retry-after'))>0);
  assert.equal(rateLimit(req('two','192.0.2.2'),'test-production',1,60000),null);
 } finally { if(original===undefined) delete process.env.VERCEL; else process.env.VERCEL=original; }
});
test('unused recaptcha route is retired without provider requests',async()=>{
 const result=await retired(); assert.equal(result.status,410); assert.equal(result.headers.get('cache-control'),'no-store');
});
test('TikTok endpoint rejects missing consent, cross origin, malformed and oversized requests',async()=>{
 const previousToken=process.env.TIKTOK_ACCESS_TOKEN, previousPixel=process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
 process.env.TIKTOK_ACCESS_TOKEN='test-only';process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID='test-only';
 const req=(body:string,origin=base,consent='accepted')=>new NextRequest(`${base}/api/tiktok-events`,{method:'POST',headers:{origin,'content-type':'application/json',cookie:`cdvrs-marketing-consent-v2=${consent}`,'x-forwarded-for':'test-tiktok'},body});
 try {
  assert.equal((await tiktok(req('{}',base,'rejected'))).status,403);
  assert.equal((await tiktok(req('{}','https://other.example'))).status,403);
  assert.equal((await tiktok(req('null'))).status,400);
  assert.equal((await tiktok(req('x'.repeat(2001)))).status,413);
  assert.equal((await tiktok(req('{}'))).status,400);
 } finally {
  if(previousToken===undefined) delete process.env.TIKTOK_ACCESS_TOKEN; else process.env.TIKTOK_ACCESS_TOKEN=previousToken;
  if(previousPixel===undefined) delete process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID; else process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID=previousPixel;
 }
});
