import puppeteer from 'puppeteer';

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    page.on('console', msg => console.log('PAGE LOG:', msg.text(), msg.location()));
    page.on('response', response => {
        const contentType = response.headers()['content-type'] || '';
        if (contentType.includes('text/html') && response.url() !== 'http://localhost:5174/') {
            console.log('UNEXPECTED HTML RESPONSE FOR URL:', response.url());
        }
    });

    console.log('Navigating to http://localhost:5174/');
    await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });

    await browser.close();
})();
