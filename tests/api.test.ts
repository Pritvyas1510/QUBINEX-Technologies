import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import authRoutes from '../server/routes/authRoutes.ts';
import adminRoutes from '../server/routes/adminRoutes.ts';
import publicRoutes from '../server/routes/publicRoutes.ts';
import { handleUploadErrors } from '../server/middleware/uploadMiddleware.ts';
import { handleApiErrors } from '../server/middleware/apiErrors.ts';
import { createAndStoreOtp, verifyStoredOtp } from '../server/services/otpService.ts';

test('isolated API regression: all public/admin route families, email, OTP, uploads', async (t) => {
  // Never use customer data or network credentials. Email/Cloudinary are mocked.
  Object.assign(process.env, {
    SESSION_SECRET: randomBytes(32).toString('hex'), ADMIN_EMAIL: 'admin@example.test',
    ADMIN_PASSWORD: 'Test-only-password', EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 'test-only',
    EMAIL_FROM: 'Qubinex <test@example.test>', LEADS_NOTIFY_TO: 'owner@example.test',
    CLOUDINARY_CLOUD_NAME: 'test', CLOUDINARY_API_KEY: 'test', CLOUDINARY_API_SECRET: 'test',
  });
  delete process.env.MONGODB_URI;
  const originalFetch = globalThis.fetch;
  const mail: Array<{ subject: string; to: string[] }> = [];
  let uploads = 0, failEmail = false;
  const careerUploads: { folder: string; name: string; id: string }[] = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === 'https://api.resend.com/emails') {
      if (failEmail) return Response.json({ error: 'test rejection' }, { status: 500 });
      mail.push(JSON.parse(String(init?.body)));
      return Response.json({ id: 'test-message' });
    }
    if (url.startsWith('https://api.cloudinary.com/')) {
      assert.ok(init?.body instanceof FormData);
      const data = init.body;
      assert.ok(data.get('signature'));
      assert.ok(data.get('file') instanceof Blob);
      if (data.get('asset_folder')) careerUploads.push({
        folder: String(data.get('asset_folder')),
        name: String(data.get('display_name')),
        id: String(data.get('public_id')),
      });
      uploads++;
      return Response.json({ secure_url: `https://example.test/file-${uploads}`, public_id: `file-${uploads}` });
    }
    return originalFetch(input, init);
  };
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);
  app.use(handleUploadErrors);
  app.use(handleApiErrors);
  app.use('/api', (_req,res) => { res.status(404).json({error:'API endpoint not found'}); });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('No test server');
  const base = `http://127.0.0.1:${addr.port}/api`;
  let cookie = '';
  async function req(path: string, status: number, method='GET', body?: unknown, auth=false) {
    const headers: Record<string,string> = { 'X-Requested-With': 'XMLHttpRequest' };
    if (auth && cookie) headers.Cookie = cookie;
    if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
    const res = await originalFetch(base + path, {
      method, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
    const data = await res.json();
    assert.equal(res.status, status, `${method} ${path}: ${JSON.stringify(data)}`);
    if (res.headers.get('set-cookie')) cookie = res.headers.get('set-cookie')!.split(';')[0];
    return data;
  }
  try {
    await t.test('health, catalogs, not found and protected routes', async () => {
      assert.equal((await req('/health',200)).email,'resend');
      for (const name of ['jobs','projects','products','services','solutions','technologies']) assert.ok(Array.isArray((await req('/'+name,200))[name]));
      await req('/unknown',404);
      for (const path of ['/auth/me','/admin/overview','/admin/applications','/admin/contacts','/admin/quotes']) await req(path,401);
      await req('/auth/status',200);
      await req('/auth/setup',409,'POST',{});
      await req('/auth/login',401,'POST',{email:'wrong@example.test',password:'wrong'});
      await req('/auth/login',200,'POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD});
      await req('/auth/me',200,'GET',undefined,true);
      await req('/auth/refresh',200,'POST',undefined,true);
      await req('/admin/overview',200,'GET',undefined,true);
      await req('/admin/database/retry',200,'POST',undefined,true);
    });
    let jobId='';
    await t.test('admin catalog CRUD, validation and image upload', async () => {
      const records = [
        ['jobs','job',{title:'Test engineer',department:'engineering',location:'Remote',employmentType:'Full time'}],
        ['projects','project',{title:'Test project',kicker:'Test',category:'software',duration:'1 month',description:'Description',outcome:'Outcome'}],
        ['products','product',{name:'Test product',status:'planned',category:'Software',description:'Description'}],
        ['services','service',{title:'Test service',category:'software',description:'Description'}],
        ['solutions','solution',{title:'Test solution',industry:'Education',description:'Description'}],
        ['technologies','technology',{name:'Test technology',category:'frontend',description:'Description'}],
      ] as const;
      for (const [plural,singular,payload] of records) {
        await req('/admin/'+plural,400,'POST',{},true);
        const r=await req('/admin/'+plural,201,'POST',payload,true);
        const id=r[singular].id;
        assert.ok(id);
        await req('/admin/'+plural+'/'+id,200,'PATCH',payload,true);
        assert.ok((await req('/'+plural,200))[plural].some((item:{id:string})=>item.id===id));
        if (plural==='jobs') jobId=id;
        else await req('/admin/'+plural+'/'+id,200,'DELETE',undefined,true);
      }
      const image = new FormData();
      image.append('image',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nYQAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'test.png');
      await req('/admin/upload',201,'POST',image,true);
    });
    await t.test('consultation, quote, confirmation failures and business notifications', async () => {
      await req('/contacts',400,'POST',{});
      await req('/quotes',400,'POST',{});
      const contact=await req('/contacts',201,'POST',{name:'Test',email:'visitor@example.test',topic:'Consultation',message:'Test request'});
      assert.equal(contact.emailSent,true); assert.equal(contact.notificationSent,true);
      const quote=await req('/quotes',201,'POST',{name:'Test',email:'visitor@example.test',serviceCategory:'Web',requirements:'Test'});
      assert.equal(quote.emailSent,true); assert.equal(quote.notificationSent,true);
      assert.equal(quote.quote.budgetRange,'Not specified');
      for (const budgetRange of ['₹50,000 – ₹1,00,000','$10,000 – $25,000']) {
        const priced=await req('/quotes',201,'POST',{name:'Test',email:'visitor@example.test',serviceCategory:'Web',requirements:'Test',budgetRange});
        assert.equal(priced.quote.budgetRange,budgetRange);
        assert.ok(JSON.stringify(mail.at(-1)).includes(budgetRange));
      }
      const quoteBase = { name:'Test', email:'visitor@example.test', serviceCategory:'Web', requirements:'Test' };
      await req('/quotes',400,'POST',{...quoteBase,countryCode:'ZZ',currency:'INR'});
      await req('/quotes',400,'POST',{...quoteBase,countryCode:'IN',currency:'BOGUS'});
      for (const [countryCode, country, currency, amount] of [
        ['IN','India','INR','₹50,000 – ₹1,00,000'],
        ['GB','United Kingdom','GBP','£5,000 – £10,000'],
        ['AE','United Arab Emirates','AED','AED 25,000'],
      ]) {
        const regional = await req('/quotes',201,'POST',{...quoteBase,countryCode,budgetRange:amount});
        assert.equal(regional.quote.countryCode,countryCode);
        assert.equal(regional.quote.country,country);
        assert.equal(regional.quote.currency,currency);
        assert.equal(regional.quote.budgetRange,amount);
        assert.ok(JSON.stringify(mail.at(-1)).includes(country));
        assert.ok(JSON.stringify(mail.at(-1)).includes(currency));
        assert.ok(JSON.stringify(mail.at(-2)).includes(country));
      }
      const override=await req('/quotes',201,'POST',{...quoteBase,countryCode:'GB',currency:'USD',budgetRange:'$10,000'});
      assert.equal(override.quote.currency,'USD'); assert.equal(override.quote.country,'United Kingdom');
      const quotes=(await req('/admin/quotes',200,'GET',undefined,true)).quotes;
      assert.ok(quotes.some((q:{budgetRange:string})=>q.budgetRange==='₹50,000 – ₹1,00,000'));
      assert.ok(quotes.some((q:{budgetRange:string})=>q.budgetRange==='$10,000 – $25,000'));
      assert.ok(quotes.some((q:{countryCode?:string;currency?:string})=>q.countryCode==='IN'&&q.currency==='INR'));
      assert.ok(quotes.some((q:{countryCode?:string;currency?:string})=>q.countryCode==='GB'&&q.currency==='USD'));
      failEmail=true;
      const saved=await req('/contacts',201,'POST',{name:'Test',email:'visitor@example.test',message:'Email failure test'});
      assert.equal(saved.emailSent,false);
      failEmail=false;
      for (const key of ['contacts','quotes']) {
        const records=(await req('/admin/'+key,200,'GET',undefined,true))[key];
        for (const item of records) await req('/admin/'+key+'/'+item.id,200,'DELETE',undefined,true);
      }
    });
    await t.test('OTP, rate throttle, verification, multipart career submission and admin review',async()=>{
      const email='applicant@example.test';
      await req('/applications/send-otp',400,'POST',{email:'bad'});
      await req('/applications/verify-otp',400,'POST',{email,otp:'12'});
      await req('/applications/send-otp',200,'POST',{email});
      const code=mail.at(-1)!.subject.match(/^\d{6}/)![0];
      await req('/applications/send-otp',429,'POST',{email});
      await req('/applications/verify-otp',400,'POST',{email,otp:code==='000000'?'111111':'000000'});
      const verified=await req('/applications/verify-otp',200,'POST',{email,otp:code});
      await req('/applications/verify-otp',400,'POST',{email,otp:code});
      await req('/applications',400,'POST',new FormData());
      const fd=new FormData();
      for (const [key,value] of Object.entries({jobId,jobTitle:'Test engineer',fullName:'Test Applicant',email,phone:'1234567890',linkedinUrl:'https://linkedin.com/in/test',emailVerificationToken:verified.emailVerificationToken})) fd.append(key,value);
      fd.append('resume',new Blob(['%PDF-1.7\n%%EOF'],{type:'application/pdf'}),'resume.pdf');
      fd.append('signature',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nYQAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'signature.png');
      fd.append('photo',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nYQAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'photo.png');
      const submitted=await req('/applications',201,'POST',fd);
      assert.deepEqual(careerUploads.map(x=>x.name),['resume.pdf','photo.png','signature.png']);
      const root=careerUploads[0].folder.replace(/\/pdf$/,'');
      assert.match(root,/^qubinex\/careers\/test-applicant-[0-9a-f-]{36}$/);
      assert.equal(careerUploads[1].folder,root+'/images');
      assert.equal(careerUploads[2].folder,root+'/images');
      assert.ok(careerUploads.every(x=>!x.id.includes('test-applicant')));
      assert.ok(careerUploads[0].id.endsWith('.pdf'));
      assert.ok(!careerUploads[1].id.endsWith('.png'));
      assert.equal(submitted.application.emailSent,true);
      assert.ok(uploads>=3);
      const id=submitted.application.id;
      const applications=(await req('/admin/applications',200,'GET',undefined,true)).applications;
      assert.ok(applications.some((item:{id:string})=>item.id===id));
      await req('/admin/applications/'+id,200,'PATCH',{status:'shortlisted'},true);
      await req('/admin/applications/'+id,200,'DELETE',undefined,true);
      await req('/admin/jobs/'+jobId,200,'DELETE',undefined,true);
      await req('/api-irrelevant',404);
      await req('/uploads/resumes/not-a-file.pdf',404);
      await req('/auth/logout',200,'POST',undefined,true);
      await req('/auth/me',401);
    });
    await t.test('OTP fails closed after 5 incorrect codes',async()=>{
      const email='locked@example.test';
      const created=await createAndStoreOtp(email);
      assert.ok(created.ok);
      const invalid=created.code==='000000'?'111111':'000000';
      for(let i=0;i<5;i++) assert.equal((await verifyStoredOtp(email,invalid)).ok,false);
      assert.equal((await verifyStoredOtp(email,created.code)).ok,false);
    });
  } finally {
    globalThis.fetch=originalFetch;
    server.close();
  }
});
