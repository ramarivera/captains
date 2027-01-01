// Runs inside the real Captains-patched T3 web app, alongside Sidebar.browser.test.tsx.
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useParams,
} from "@tanstack/react-router";
import {
  scopedThreadKey,
  scopeThreadRef,
} from "@t3tools/client-runtime/environment";
import {
  EnvironmentId,
  ProjectId,
  ThreadId,
} from "@t3tools/contracts/baseSchemas";
import { expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "../../test/render";
import { makeThreadFixture } from "../test-fixtures";
import { I18nProvider } from "../i18n/I18nProvider";
import {
  useProjects,
  useQuietThreadShells,
  useServerConfigEnvironmentIds,
} from "../state/entities";
import {
  useConnectedEnvironmentIds,
  useEnvironmentIdentities,
} from "../state/environments";
import { SidebarProvider } from "./ui/sidebar";
import Sidebar from "./Sidebar";
import { ThreadHandoffFollower } from "./chat/ThreadHandoffBanner";
import css from "../index.css?inline";

vi.mock("../state/entities", { spy: true });
vi.mock("../state/environments", { spy: true });
vi.mock("./sidebar/SidebarChrome", () => ({
  SidebarChromeHeader: () => null,
  SidebarChromeFooter: () => null,
}));

it.each([true, false])(
  "Capelina opens and highlights only the clicked machine, transferred=%s",
  async (transferred) => {
    using stack = new DisposableStack();
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    stack.defer(() => style.remove());
    stack.defer(() => vi.restoreAllMocks());
    const mini = EnvironmentId.make("mini");
    const book = EnvironmentId.make("book");
    const projectId = ProjectId.make("toolbox");
    const title = "Build the Capelina Photo Archive";
    const pin = makeThreadFixture({
      title,
      projectId,
      environmentId: mini,
      id: ThreadId.make("archive"),
      group: { id: "capelina", name: "Capelina" },
      pinnedAt: "2026-12-29T00:00:00Z",
    });
    const chat = makeThreadFixture({
      title,
      projectId,
      environmentId: book,
      id: transferred ? ThreadId.make("source") : pin.id,
      ...(transferred
        ? {
            handoff: {
              state: "departed" as const,
              handoffId: "move",
              environmentId: mini,
              label: "Mac mini",
              threadId: pin.id,
            },
          }
        : {}),
    });
    const rows = [pin, chat];
    vi.mocked(useQuietThreadShells).mockReturnValue(rows);
    vi.mocked(useEnvironmentIdentities).mockReturnValue([
      { environmentId: mini, label: "Mac mini" },
      { environmentId: book, label: "MacBook Pro" },
    ]);
    vi.mocked(useConnectedEnvironmentIds).mockReturnValue([mini, book]);
    vi.mocked(useServerConfigEnvironmentIds).mockReturnValue(
      new Set([mini, book]),
    );
    vi.mocked(useProjects).mockReturnValue(
      [mini, book].map((environmentId) => ({
        id: projectId,
        environmentId,
        title: "ramarivera/toolbox",
        workspaceRoot: "/projects/toolbox",
        repositoryIdentity: null,
        defaultModelSelection: null,
        createdAt: pin.createdAt,
        updatedAt: pin.createdAt,
        scripts: [],
      })),
    );
    const root = createRootRoute({
      component: function Screen() {
        const params = useParams({ strict: false });
        const shell = rows.find(
          (row) =>
            row.environmentId === params.environmentId &&
            row.id === params.threadId,
        );
        return (
          <SidebarProvider>
            <Sidebar routeReveal={{ observedKey: null, pendingKey: null }} />
            <ThreadHandoffFollower shell={shell} />
            <output>{shell?.environmentId}</output>
          </SidebarProvider>
        );
      },
    });
    const router = createRouter({
      routeTree: root.addChildren([
        createRoute({ getParentRoute: () => root, path: "/" }),
        createRoute({
          getParentRoute: () => root,
          path: "/$environmentId/$threadId",
        }),
      ]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
      disableGlobalCatchBoundary: true,
    });
    await using screen = await render(
      <I18nProvider>
        <RouterProvider router={router} />
      </I18nProvider>,
      { router: false },
    );
    const row = (item: typeof pin) =>
      page.elementLocator(
        screen.container.querySelector(
          '[data-sidebar-row="' +
            scopedThreadKey(scopeThreadRef(item.environmentId, item.id)) +
            '"]',
        )!,
      );
    await expect
      .element(screen.getByText("Capelina", { exact: true }).first())
      .toBeInTheDocument();
    await expect
      .element(screen.getByText("Chats", { exact: true }).first())
      .toBeInTheDocument();
    for (const [chosen, other] of [
      [pin, chat],
      [chat, pin],
      [pin, chat],
    ] as const) {
      await userEvent.click(row(chosen));
      await expect.element(row(chosen)).toHaveAttribute("aria-current", "page");
      await expect
        .element(row(other))
        .not.toHaveAttribute("aria-current", "page");
      expect(screen.container.querySelector("output")?.textContent).toBe(
        chosen.environmentId,
      );
      expect(router.state.location.pathname).toBe(
        "/" + chosen.environmentId + "/" + chosen.id,
      );
    }
    if (transferred) {
      await router.navigate({
        to: "/$environmentId/$threadId",
        params: { environmentId: book, threadId: chat.id },
      });
      await expect
        .poll(() => router.state.location.pathname)
        .toBe("/mini/archive");
    }
  },
);

it("distinguishes a complaint, a stuck worker and a running project without empty scores", async () => {
  using stack = new DisposableStack();
  stack.defer(() => vi.restoreAllMocks());
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
  stack.defer(() => style.remove());
  const scores = ["captain", "worker"].flatMap((role) =>
    [
      "instructions-ignored",
      "imaginary-blockers",
      "missed-queue",
      "unblocked-threads",
      "task-masturbation",
    ].map((category) => ({ role, category, rate: null })),
  );
  const running = {
    health: "running",
    session: 2,
    workers: 4,
    pending: 0,
    scores,
  };
  const fetchOther = window.fetch.bind(window);
  vi.spyOn(window, "fetch").mockImplementation((url, init) => {
    if (!String(url).endsWith("/v1/status")) return fetchOther(url, init);
    return Promise.resolve(
      Response.json([
        { ...running, project: "Toolbox" },
        {
          ...running,
          project: "ONYXIO",
          workers: 3,
          pending: 1,
          stuckWorkers: 1,
          stuckMinutes: 18,
        },
        {
          ...running,
          project: "Swole",
          workers: 2,
          pending: 1,
          complaints: 1,
          complaintCategory: "Instructions ignored",
        },
      ]),
    );
  });
  await using screen = await render(
    <SidebarProvider>
      <Sidebar routeReveal={{ observedKey: null, pendingKey: null }} />
    </SidebarProvider>,
  );
  await userEvent.click(screen.getByText("Dispatch", { exact: true }).first());
  const report = page.getByRole("dialog", { name: "Dispatch" });
  await expect.element(report).toBeVisible();
  await expect
    .element(page.getByText("1 worker stuck for 18 min", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText("Instructions ignored", { exact: true }))
    .toBeVisible();
  await userEvent.click(page.getByText("Toolbox", { exact: true }));
  await expect
    .element(
      page.getByText("4 workers · 0 pending · Session 2", { exact: true }),
    )
    .toBeVisible();
  expect(
    screen.container.querySelector(".dispatch")?.textContent,
  ).not.toContain("—");
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => screen.container.querySelector("dialog")?.open)
    .toBe(false);
});
