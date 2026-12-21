async (page) => {
 const base = 'http://127.0.0.1:4325';
 const errors=[];
 page.on('pageerror', error => errors.push(error.message));
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
 const first=await page.goto(base+'/zh/guestbook/');
 const empty=await page.getByText('黑板旁还没有留言。欢迎写下第一条。').isVisible();
 await page.evaluate(() => document.fonts.ready);
 await page.locator('.bubu img').evaluate(img => img.decode());
 await page.screenshot({path:'design/guestbook-desktop.png', fullPage:true});
 const form=page.locator('form');
 const plain='<b>这是纯文本</b>\n期待看到更多作品。';
 await page.getByLabel('昵称').fill('路过的访客');
 await page.getByLabel('留言内容').fill(plain);
 await Promise.all([page.waitForURL('**/zh/guestbook/?posted=1#recent'),form.getByRole('button').click()]);
 const posted=await page.getByRole('status').filter({hasText:'留言已发布'}).isVisible();
 const note=page.locator('.notes li').first();
 const preservesText=await note.locator('p').textContent() === plain;
 const escaped=await note.locator('b').count()===0;
 const guest=await page.context().browser().newContext({javaScriptEnabled:false, viewport:{width:390,height:844}, colorScheme:'dark'});
 const second=await guest.newPage();
 const english=await second.goto(base+'/en/guestbook/');
 const shared=await second.getByText('路过的访客',{exact:true}).isVisible();
 const layout=await second.evaluate(() => ({width:innerWidth, overflow:document.documentElement.scrollWidth>innerWidth}));
 await second.locator('.bubu img').evaluate(img => img.decode());
 await second.screenshot({path:'design/guestbook-mobile-dark.png',fullPage:true});
 await guest.close();
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/zh/guestbook/');
 await page.locator('.bubu img').evaluate(img => img.decode());
 await page.screenshot({path:'design/guestbook-mobile.png',fullPage:true});
 return {first:first.status(),english:english.status(),empty,posted,preservesText,escaped,shared,layout,errors};
}

