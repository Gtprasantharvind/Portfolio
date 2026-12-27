"""Fill the live experience figures into the portfolio template and print it to PDF with Chromium.
Usage: python3 render.py figures.json out.pdf"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright

here = pathlib.Path(__file__).resolve().parent
fig = json.loads(pathlib.Path(sys.argv[1]).read_text())
html = (here / 'portfolio.template.html').read_text(encoding='utf-8')
html = html.replace('{{AK_TILE}}', fig['akTile']).replace('{{TOTAL_TILE}}', fig['totalTile'])
assert '{{' not in html, 'a placeholder was left unfilled'
page = here / '_filled.html'            # same folder, so the a/ images and fonts resolve
page.write_text(html, encoding='utf-8')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--font-render-hinting=none'])   # even letter spacing on every machine
        pg = await b.new_page()
        bad = []
        pg.on('requestfailed', lambda r: bad.append(r.url))
        await pg.goto(page.as_uri(), wait_until='networkidle')
        await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(800)
        await pg.pdf(path=sys.argv[2], width='11in', height='8.5in', print_background=True, prefer_css_page_size=True)
        await b.close()
        if bad: sys.exit('missing files: ' + ', '.join(bad))
asyncio.run(main())
page.unlink()
