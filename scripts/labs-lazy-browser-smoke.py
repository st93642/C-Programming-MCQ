"""Verify standalone lab loading, scenario links and recovery without WebGL."""
import asyncio
import os
import socket
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.async_api import async_playwright, expect

root = Path(__file__).resolve().parents[1]


async def check(base):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),
                                                   args=["--disable-webgl"])
        async def ensure_catalog_open(page):
            body = page.locator("#labs-catalog-body")
            if await body.is_hidden():
                await page.locator("#labs-picker-toggle").click()
                await expect(body).to_be_visible()

        for lab in ["astar", "allocator", "optimizer"]:
            page = await browser.new_page(viewport={"width": 320, "height": 844})
            requests, errors = [], []
            page.on("request", lambda request: requests.append(request.url))
            page.on("pageerror", lambda error: errors.append(str(error)))
            await page.goto(base + "/labs.html#panel-" + lab)
            await expect(page.locator("#panel-" + lab + " h2")).to_be_visible()
            assert not any("/vendor/three/" in url for url in requests), requests
            assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            await ensure_catalog_open(page)
            await page.locator("#tab-memory3d").click()
            await expect(page.locator("#panel-memory3d h2")).to_be_visible()
            assert any("/vendor/three/" in url for url in requests), requests
            await ensure_catalog_open(page)
            await page.locator("#tab-" + lab).click()
            await expect(page.locator("#panel-" + lab + " h2")).to_be_visible()
            assert not errors, errors
            await page.close()

        page = await browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        started, release = asyncio.Event(), asyncio.Event()

        async def hold(route):
            started.set()
            await release.wait()
            await route.continue_()

        await page.route("**/assets/labs3d/lab-memory3d.mjs", hold)
        await page.goto(base + "/labs.html#allocator")
        await page.locator('[data-jump-lab="memory3d"][data-jump-scenario="shared_ptr"]').click()
        await asyncio.wait_for(started.wait(), timeout=10)
        await expect(page.locator("#panel-memory3d")).to_have_attribute("aria-busy", "true")
        await page.locator('[data-jump-lab="memory3d"][data-jump-scenario="overflow"]').click()
        await page.locator("#tab-allocator").click()
        release.set()
        await expect(page.locator("#panel-memory3d[aria-busy]")).to_have_count(0)
        assert await page.locator("#panel-memory3d h2").count() == 0
        await page.locator("#tab-memory3d").click()
        await expect(page.locator('[data-mem-scenario="overflow"]')).to_have_attribute("aria-pressed", "true")
        await page.locator('[data-jump-lab="memory3d"][data-jump-scenario="shared_ptr"]').click()
        await expect(page.locator('[data-mem-scenario="shared_ptr"]')).to_have_attribute("aria-pressed", "true")
        tabs = page.locator(".lab-tab[data-lab]")
        for tab in await tabs.all():
            lab = await tab.get_attribute("data-lab")
            if lab in ["pointers", "bits", "gates", "trace"]:
                continue
            await tab.click()
            await expect(page.locator("#panel-" + lab + " h2").first).to_be_visible()
        assert not errors, errors
        await page.close()

        page = await browser.new_page()
        await page.route("**/assets/labs3d/lab-graph3d.mjs", lambda route: route.abort())
        await page.goto(base + "/labs.html#graph3d")
        await expect(page.get_by_text("This lab could not be loaded.")).to_be_visible()
        await page.unroute("**/assets/labs3d/lab-graph3d.mjs")
        await page.get_by_role("button", name="Reload page").click()
        await expect(page.locator("#panel-graph3d h2")).to_be_visible()
        await browser.close()


with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"
server = subprocess.Popen(["node", "server.js"], cwd=root,
                          env=dict(os.environ, PORT=str(port), HOST="127.0.0.1"),
                          stdout=subprocess.DEVNULL)
try:
    for _ in range(60):
        if server.poll() is not None:
            raise RuntimeError("Server exited")
        try:
            urllib.request.urlopen(base, timeout=1).close()
            break
        except OSError:
            time.sleep(0.1)
    else:
        raise RuntimeError("Server did not start")
    asyncio.run(check(base))
    print("PASS standalone lab loading, scenario links, navigation during loading and recovery")
finally:
    server.terminate()
    server.wait(timeout=10)
