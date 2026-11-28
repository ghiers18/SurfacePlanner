import asyncio
from playwright.async_api import async_playwright
import json

async def test_waitlist_form():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        # Capture console messages and errors
        console_logs = []

        def handle_console(msg):
            console_logs.append({
                'type': msg.type,
                'text': msg.text,
                'location': msg.location
            })

        page.on('console', handle_console)

        # Navigate to the app
        print("Navigating to http://localhost:3007...")
        await page.goto('http://localhost:3007')
        await page.wait_for_load_state('networkidle')
        print("✓ Page loaded")

        # Take initial screenshot
        await page.screenshot(path='/tmp/waitlist_initial.png', full_page=True)
        print("✓ Initial screenshot taken")

        # Find the email input and submit button
        email_input = page.locator('input[type="email"]').first
        submit_button = page.locator('button:has-text("Join the waitlist")').first

        # Check if elements exist
        if await email_input.is_visible():
            print("✓ Email input found")
        else:
            print("✗ Email input not found")
            await browser.close()
            return

        if await submit_button.is_visible():
            print("✓ Submit button found")
        else:
            print("✗ Submit button not found")
            await browser.close()
            return

        # Fill in the email and submit
        test_email = "test@example.com"
        print(f"Entering email: {test_email}")
        await email_input.fill(test_email)

        print("Clicking submit button...")
        await submit_button.click()

        # Wait a bit for the request to complete
        await page.wait_for_timeout(2000)

        # Take screenshot after submission
        await page.screenshot(path='/tmp/waitlist_after_submit.png', full_page=True)
        print("✓ After-submit screenshot taken")

        # Print console logs
        print("\n=== Console Logs ===")
        if console_logs:
            for log in console_logs:
                print(f"[{log['type'].upper()}] {log['text']}")
                if log['location']:
                    print(f"  at {log['location']}")
        else:
            print("No console logs captured")

        # Check for any errors in the response
        print("\n=== Form Status ===")
        # Look for the success message or error
        success_indicator = page.locator('text=You\'re on the list')
        if await success_indicator.is_visible():
            print("✓ Success: Form was submitted successfully")
        else:
            print("✗ Success indicator not visible")

        await browser.close()
        print("\n✓ Test completed")

if __name__ == "__main__":
    asyncio.run(test_waitlist_form())
