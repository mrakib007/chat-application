import { expect, test, type Page } from "@playwright/test";

const sessionKey = "chat-application.session";
const currentUser = {
  id: "user-1",
  name: "Ada Lovelace",
  phone: "+15550000001",
};
const grace = {
  id: "user-2",
  name: "Grace Hopper",
  phone: "+15550000002",
};
const ada = {
  id: "user-3",
  name: "Alan Turing",
  phone: "+15550000003",
};

type MockChatApi = {
  failNextSend: () => void;
};

async function mockChatApi(page: Page, options: { paginated?: boolean } = {}): Promise<MockChatApi> {
  let shouldFailNextSend = false;
  const directConversation = {
    id: "conversation-1",
    type: "direct",
    participant: grace,
    lastMessage: {
      id: "message-1",
      conversationId: "conversation-1",
      senderId: grace.id,
      text: "The first draft is ready.",
      createdAt: "2026-08-22T09:00:00.000Z",
    },
  };
  const messages = [
    {
      id: "message-1",
      conversationId: "conversation-1",
      senderId: grace.id,
      text: "The first draft is ready.",
      createdAt: "2026-08-22T09:00:00.000Z",
    },
  ];
  const initialPageMessages = Array.from({ length: 30 }, (_, index) => ({
    id: `initial-${30 - index}`,
    conversationId: "conversation-1",
    senderId: index % 2 === 0 ? grace.id : currentUser.id,
    text: `Initial message ${30 - index}`,
    createdAt: `2026-08-22T09:${String(index).padStart(2, "0")}:00.000Z`,
  }));
  const olderPageMessages = Array.from({ length: 30 }, (_, index) => ({
    id: `older-${30 - index}`,
    conversationId: "conversation-1",
    senderId: index % 2 === 0 ? grace.id : currentUser.id,
    text: `Older message ${30 - index}`,
    createdAt: `2026-08-21T09:${String(index).padStart(2, "0")}:00.000Z`,
  }));
  const conversations: Record<string, unknown>[] = [directConversation];
  const sentMessages: Record<string, unknown>[] = [];

  await page.routeWebSocket(/socket\.io/, (socket) => {
    socket.close();
  });
  await page.route("**/socket.io/**", (route) => route.abort());
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === "/api/conversations" && method === "GET") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify(conversations),
      });
      return;
    }

    if (url.pathname === "/api/conversations" && method === "POST") {
      const body = JSON.parse(request.postData() ?? "{}") as { userId?: string };
      const participant = body.userId === ada.id ? ada : grace;
      const conversation = {
        id: `conversation-${participant.id}`,
        type: "direct",
        participant,
      };
      if (!conversations.some(({ id }) => id === conversation.id)) conversations.push(conversation);
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(conversation) });
      return;
    }

    if (url.pathname === "/api/conversations/group" && method === "POST") {
      const conversation = {
        id: "conversation-group-1",
        type: "group",
        name: "Launch room",
        participants: [grace, ada],
      };
      if (!conversations.some(({ id }) => id === conversation.id)) conversations.push(conversation);
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(conversation) });
      return;
    }

    if (url.pathname.endsWith("/messages") && method === "GET") {
      const before = url.searchParams.get("before");
      if (options.paginated && before) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      const latestMessages = [...sentMessages, ...(options.paginated ? initialPageMessages : messages)];
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          messages: before ? olderPageMessages : latestMessages,
          hasMore: options.paginated ? !before : false,
        }),
      });
      return;
    }

    if (url.pathname === "/api/messages" && method === "POST") {
      if (shouldFailNextSend) {
        shouldFailNextSend = false;
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ message: "The mock send failed." }),
        });
        return;
      }

      const body = JSON.parse(request.postData() ?? "{}") as { conversationId?: string; text?: string };
      const message = {
        id: `message-${Date.now()}`,
        conversationId: body.conversationId ?? "conversation-1",
        senderId: currentUser.id,
        text: body.text ?? "",
        createdAt: "2026-08-22T10:00:00.000Z",
      };
      sentMessages.unshift(message);
      await route.fulfill({ contentType: "application/json", body: JSON.stringify(message) });
      return;
    }

    if (url.pathname === "/api/users/search" && method === "GET") {
      await route.fulfill({ contentType: "application/json", body: JSON.stringify([ada, grace]) });
      return;
    }

    await route.continue();
  });

  return {
    failNextSend: () => {
      shouldFailNextSend = true;
    },
  };
}

async function seedSession(page: Page) {
  await page.addInitScript(
    ({ key, user }) => {
      window.sessionStorage.setItem(
        key,
        JSON.stringify({ token: "browser-smoke-token", user }),
      );
    },
    { key: sessionKey, user: currentUser },
  );
}

test("landing page demonstrates attention-aware reading mode", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Keep the signal/ })).toBeVisible();
  await page.getByRole("button", { name: "Read earlier" }).click();
  await page.getByRole("button", { name: "Simulate incoming message" }).click();
  await expect(page.getByRole("button", { name: /1 new message/ })).toBeVisible();

  await page.getByRole("button", { name: /1 new message/ }).click();
  await expect(page.getByText("At the latest", { exact: true })).toBeVisible();
});

test("landing page stays usable across target widths and reduced motion", async ({ page }) => {
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Keep the signal/ })).toBeVisible();
    const fitsViewport = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(fitsViewport).toBe(true);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.getByRole("button", { name: "Pause preview" })).toBeVisible();
});

test("landing hero stays contained at laptop viewport heights", async ({ page }) => {
  for (const [width, height] of [[1024, 768], [1280, 720], [1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");

    const heroMetrics = await page.locator("main > div > section").first().evaluate((section) => {
      const sectionRect = section.getBoundingClientRect();
      const contentBottom = Math.max(
        ...Array.from(section.children).map((child) => child.getBoundingClientRect().bottom),
      );
      return {
        viewportHeight: window.innerHeight,
        sectionBottom: sectionRect.bottom,
        contentBottom,
        headlineHeight: document.querySelector(".relay-hero-title")?.getBoundingClientRect().height ?? 0,
      };
    });

    expect(heroMetrics.contentBottom).toBeLessThanOrEqual(heroMetrics.viewportHeight + 8);
    expect(heroMetrics.sectionBottom).toBeGreaterThanOrEqual(heroMetrics.contentBottom);
    expect(heroMetrics.headlineHeight).toBeLessThanOrEqual(230);
  }
});

test("landing navigation stays pinned and clears the header on section jumps", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/");

  const navigation = page.getByRole("navigation");
  await expect(navigation).toHaveCSS("position", "sticky");
  await expect(navigation).toHaveCSS("top", "0px");
  await expect(navigation).toHaveAttribute("data-scrolled", "false");

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(navigation).toHaveAttribute("data-scrolled", "true");
  const pinnedNavigation = await navigation.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  });
  expect(pinnedNavigation.top).toBeGreaterThanOrEqual(0);

  await page.getByRole("link", { name: "The detail" }).click();
  await expect(page).toHaveURL(/#details$/);
  await expect.poll(async () => page.evaluate(() => {
    const navigationRect = document.querySelector("nav")?.getBoundingClientRect();
    const sectionRect = document.querySelector("#details")?.getBoundingClientRect();
    return (sectionRect?.top ?? 0) - (navigationRect?.bottom ?? 0);
  })).toBeGreaterThanOrEqual(-1);
});

test("login validates required fields in the browser", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue to Relay" }).click();

  await expect(page.getByText("Enter a phone number.")).toBeVisible();
  await expect(page.getByText("Enter your name.")).toBeVisible();
});

test("protected chat redirects unauthenticated visitors", async ({ page }) => {
  await page.goto("/chat");
  await expect(page).toHaveURL(/\/login$/);
});

test("authenticated visitors start in chat instead of the landing page", async ({ page }) => {
  await seedSession(page);
  await page.goto("/");

  await expect(page).toHaveURL(/\/chat$/);
});

test("signing out returns to the landing page", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);
  await page.goto("/chat");

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Keep the signal/ })).toBeVisible();
});

test("chat uses the viewport as its app shell", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);

  for (const [width, height] of [[375, 812], [1280, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/chat");

    if (width < 1024) {
      await page.getByRole("button", { name: /Grace Hopper/ }).click();
    }

    await expect(page.getByRole("heading", { name: "Grace Hopper" })).toBeVisible();
    const metrics = await page.evaluate(() => {
      const main = document.querySelector("main");
      const shell = main?.firstElementChild;
      const shellRect = shell?.getBoundingClientRect();
      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        documentScrollWidth: document.documentElement.scrollWidth,
        documentScrollHeight: document.documentElement.scrollHeight,
        bodyScrollWidth: document.body.scrollWidth,
        bodyScrollHeight: document.body.scrollHeight,
        shellTop: shellRect?.top ?? -1,
        shellLeft: shellRect?.left ?? -1,
        shellWidth: shellRect?.width ?? 0,
        shellHeight: shellRect?.height ?? 0,
      };
    });

    expect(metrics.documentScrollWidth).toBe(metrics.viewportWidth);
    expect(metrics.documentScrollHeight).toBe(metrics.viewportHeight);
    expect(metrics.bodyScrollWidth).toBe(metrics.viewportWidth);
    expect(metrics.bodyScrollHeight).toBe(metrics.viewportHeight);
    expect(metrics.shellTop).toBe(0);
    expect(metrics.shellLeft).toBe(0);
    expect(metrics.shellWidth).toBe(metrics.viewportWidth);
    expect(metrics.shellHeight).toBe(metrics.viewportHeight);
  }
});

test("short conversation history stays anchored above the composer", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  const messageLog = page.getByRole("log", { name: "Conversation messages" });
  await expect(messageLog.getByText("The first draft is ready.", { exact: true })).toBeVisible();
  const messageGap = await messageLog.evaluate((element) => {
    const latestMessage = element.querySelector("article:last-of-type");
    if (!latestMessage) return Number.POSITIVE_INFINITY;

    return element.getBoundingClientRect().bottom - latestMessage.getBoundingClientRect().bottom;
  });

  expect(messageGap).toBeLessThan(96);
});

test("sending a new message keeps the conversation at the latest message", async ({ page }) => {
  await mockChatApi(page, { paginated: true });
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  const messageLog = page.getByRole("log", { name: "Conversation messages" });
  await expect(messageLog.getByText("Initial message 1", { exact: true })).toBeVisible();

  const composer = page.getByRole("textbox", { name: "Write a message" });
  await composer.fill("This should stay in view.");
  await composer.press("Enter");
  await expect(messageLog.getByText("This should stay in view.", { exact: true })).toBeVisible();

  await expect.poll(async () => messageLog.evaluate((element) => (
    element.scrollTop + element.clientHeight >= element.scrollHeight - 4
  ))).toBe(true);
});

test("sending from older history returns the user to the sent message", async ({ page }) => {
  await mockChatApi(page, { paginated: true });
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  const messageLog = page.getByRole("log", { name: "Conversation messages" });
  await expect(messageLog.getByText("Initial message 1", { exact: true })).toBeVisible();
  await messageLog.evaluate((element) => {
    element.scrollTop = 120;
    element.dispatchEvent(new Event("scroll", { bubbles: true }));
  });

  const composer = page.getByRole("textbox", { name: "Write a message" });
  await composer.fill("A sent message should be visible now.");
  await composer.press("Enter");
  await expect(messageLog.getByText("A sent message should be visible now.", { exact: true })).toBeVisible();

  await expect.poll(async () => messageLog.evaluate((element) => (
    element.scrollTop + element.clientHeight >= element.scrollHeight - 4
  ))).toBe(true);
});

test("an empty composer sends an emoji while a draft keeps the emoji in the message", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  const messageLog = page.getByRole("log", { name: "Conversation messages" });
  const composer = page.getByRole("textbox", { name: "Write a message" });
  await expect(messageLog.getByText("The first draft is ready.", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Insert emoji" }).click();
  await page.getByRole("menuitem", { name: "🎉" }).click();
  await expect(messageLog.getByText("🎉", { exact: true })).toBeVisible();
  await expect(composer).toHaveValue("");

  await composer.fill("Launch is ready");
  await page.getByRole("button", { name: "Insert emoji" }).click();
  await page.getByRole("menuitem", { name: "🔥" }).click();
  await expect(composer).toHaveValue("Launch is ready 🔥");
  await composer.press("Enter");
  await expect(messageLog.getByText("Launch is ready 🔥", { exact: true })).toBeVisible();
});

test("chat waits for the saved appearance before showing the conversation surface", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "relay.chat.appearance.conversation-1",
      JSON.stringify({ themeId: "coast", colorId: "violet", depth: 72, emoji: "🎉" }),
    );
  });
  await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  await expect(page.locator('[data-chat-appearance-ready="true"]')).toBeVisible();
  await expect(page.locator('[data-chat-theme="coast"]')).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Chat appearance" })).toBeHidden();
});

test("chat appearance is customizable, emoji-ready, and conversation-scoped", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  await page.getByRole("button", { name: "Open chat appearance" }).click();
  const appearanceDialog = page.getByRole("dialog", { name: "Chat appearance" });
  await expect(appearanceDialog).toBeVisible();
  await expect(appearanceDialog.getByRole("button", { name: /Aurora, selected/ })).toBeVisible();

  await appearanceDialog.getByRole("button", { name: /Coast/ }).click();
  await appearanceDialog.getByRole("button", { name: /Violet/ }).click();
  await appearanceDialog.getByRole("slider", { name: "Wallpaper depth" }).fill("72");
  await appearanceDialog.getByRole("button", { name: /🎉/ }).click();
  await page.getByRole("button", { name: "Close chat appearance" }).click();

  await expect.poll(async () => page.getByRole("button", { name: "Send message" }).evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(196, 181, 253)");
  await page.getByRole("button", { name: "Insert emoji" }).click();
  await page.getByRole("menuitem", { name: "🎉" }).click();
  await expect(page.getByRole("log", { name: "Conversation messages" }).getByText("🎉", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Write a message" })).toHaveValue("");

  await page.reload();
  await page.getByRole("button", { name: "Open chat appearance" }).click();
  const reopenedDialog = page.getByRole("dialog", { name: "Chat appearance" });
  await expect(reopenedDialog.getByRole("button", { name: /Coast, selected/ })).toBeVisible();
  await expect(reopenedDialog.getByRole("button", { name: /Violet, selected/ })).toBeVisible();
  await expect(reopenedDialog.getByRole("slider", { name: "Wallpaper depth" })).toHaveValue("72");
  await expect(reopenedDialog.getByRole("button", { name: /🎉, selected/ })).toBeVisible();
  await expect(page.locator('[data-chat-theme="coast"]')).toBeVisible();
  await expect(page.locator('[data-chat-color="violet"]')).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(reopenedDialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Open chat appearance" })).toBeFocused();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  await page.getByRole("button", { name: /Grace Hopper/ }).click();
  await page.getByRole("button", { name: "Open chat appearance" }).click();
  const mobileAppearanceDialog = page.getByRole("dialog", { name: "Chat appearance" });
  await expect(mobileAppearanceDialog).toBeVisible();
  await expect.poll(async () => page.evaluate(() => document.documentElement.scrollHeight)).toBe(812);
  await page.keyboard.press("Escape");
  await expect(mobileAppearanceDialog).toBeHidden();
});

test("chat supports mocked mobile navigation, dialog keyboard behavior, and failed sends", async ({ page }) => {
  const mock = await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/chat");

  await expect(page.getByText("Conversations", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Grace Hopper/ }).click();
  await expect(page.getByRole("button", { name: "Back to conversations" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Grace Hopper" })).toBeVisible();

  await page.getByRole("button", { name: "Back to conversations" }).click();
  await expect(page.getByText("Conversations", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^New$/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Search by name or phone" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  mock.failNextSend();
  await page.getByRole("button", { name: /Grace Hopper/ }).click();
  const composer = page.getByRole("textbox", { name: "Write a message" });
  await composer.fill("Keep this draft");
  await composer.press("Enter");
  await expect(page.locator("#message-composer-feedback")).toContainText("The mock send failed.");
  await expect(composer).toHaveValue("Keep this draft");
});

test("chat creates direct and group conversations through the accessible dialog", async ({ page }) => {
  await mockChatApi(page);
  await seedSession(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/chat");

  await page.getByRole("button", { name: /^New$/ }).click();
  await page.getByRole("textbox", { name: "Search by name or phone" }).fill("Alan");
  await expect(page.getByRole("button", { name: "Alan Turing" })).toBeVisible();
  await page.getByRole("button", { name: "Alan Turing" }).click();
  await expect(page.getByRole("heading", { name: "Alan Turing" })).toBeVisible();

  await page.getByRole("button", { name: "Back to conversations" }).click();
  await page.getByRole("button", { name: /^New$/ }).click();
  await page.getByRole("button", { name: "Group chat" }).click();
  const dialog = page.getByRole("dialog");
  await page.getByRole("textbox", { name: "Group name" }).fill("Launch room");
  await page.getByRole("textbox", { name: "Search by name or phone" }).fill("team");
  await expect(dialog.getByRole("button", { name: "Alan Turing" })).toBeVisible();
  await dialog.getByRole("button", { name: "Alan Turing" }).click();
  await dialog.getByRole("button", { name: "Grace Hopper" }).click();
  await expect(dialog.getByRole("button", { name: /Alan Turing, selected/ })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.getByRole("button", { name: /Grace Hopper, selected/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page.getByRole("heading", { name: "Launch room" })).toBeVisible();
});

test("chat loads the next history page at the top without losing the reader position", async ({ page }) => {
  await mockChatApi(page, { paginated: true });
  await seedSession(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/chat");

  const messageLog = page.getByRole("log", { name: "Conversation messages" });
  await expect(messageLog.getByText("Initial message 1", { exact: true })).toBeVisible();
  await messageLog.evaluate((element) => {
    element.scrollTop = 0;
    element.dispatchEvent(new Event("scroll", { bubbles: true }));
  });

  await expect(page.getByText("Loading older messages...", { exact: true })).toBeVisible();
  await expect(messageLog.getByText("Older message 1", { exact: true })).toBeVisible();
  expect(await messageLog.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});
