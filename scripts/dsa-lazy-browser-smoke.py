"""Verify deferred DSA labs, navigation during loading and load failure recovery."""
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
        page = await browser.new_page(viewport={"width": 1280, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        requests = []
        page.on("request", lambda request: requests.append(request.url))
        started, release = asyncio.Event(), asyncio.Event()

        async def hold_lab(route):
            started.set()
            await release.wait()
            await route.continue_()

        await page.route("**/assets/labs3d/lab-ds3d.mjs", hold_lab)
        await page.goto(base + "/dsa.html")
        assert not any("/vendor/three/" in url for url in requests), requests
        assert not any("/lab-ds3d.mjs" in url for url in requests), requests
        await page.locator("#dsa-tab-labs").click()
        await asyncio.wait_for(started.wait(), timeout=10)
        await expect(page.locator("#dsa-embed-ds3d")).to_have_attribute("aria-busy", "true")
        await page.locator("#dsa-tab-tutorial").click()
        release.set()
        await expect(page.locator("#dsa-embed-ds3d[aria-busy]")).to_have_count(0)
        assert await page.locator("#dsa-embed-ds3d h2").count() == 0
        await page.locator("#dsa-tab-labs").click()
        await expect(page.locator("#dsa-embed-ds3d h2")).to_be_visible()
        await page.locator('[data-embed-lab="graph3d"]').click()
        await expect(page.locator("#dsa-embed-graph3d h2")).to_be_visible()
        await page.locator('[data-embed-lab="ds3d"]').click()
        await expect(page.locator("#dsa-embed-ds3d h2")).to_be_visible()
        assert not errors, errors
        await page.close()

        page = await browser.new_page()
        await page.route("**/assets/labs3d/lab-ds3d.mjs", lambda route: route.abort())
        await page.goto(base + "/dsa.html#labs")
        await expect(page.get_by_text("The lab could not be loaded.")).to_be_visible()
        await page.unroute("**/assets/labs3d/lab-ds3d.mjs")
        await page.get_by_role("button", name="Reload page").click()
        await expect(page.locator("#dsa-embed-ds3d h2")).to_be_visible()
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
    print("PASS deferred DSA labs, navigation during loading, and reload after failure")
finally:
    server.terminate()
    server.wait(timeout=10)
