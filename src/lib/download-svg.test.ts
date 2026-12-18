// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadSvgFromElement } from "@/lib/download-svg";

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("downloadSvgFromElement", () => {
  it("downloads a standalone SVG with the requested filename", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 1 1");
    svg.innerHTML = '<path d="M0 0h1v1H0z" />';
    svg.id = "traceability-qr-test";
    document.body.append(svg);

    let downloadedLink: HTMLAnchorElement | undefined;
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloadedLink = this;
    });

    expect(downloadSvgFromElement(svg.id, "maree-test.svg")).toBe(true);
    expect(downloadedLink?.download).toBe("maree-test.svg");
    expect(downloadedLink?.href).toContain("data:image/svg+xml;charset=utf-8,");
    expect(decodeURIComponent(downloadedLink?.href.split(",").slice(1).join(",") ?? "")).toContain("<svg");
    if (!downloadedLink) throw new Error("Expected the SVG download link to be clicked.");
    expect(document.body.contains(downloadedLink)).toBe(false);
  });

  it("returns false when the target is missing or not an SVG", () => {
    document.body.innerHTML = '<div id="not-svg"></div>';
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    expect(downloadSvgFromElement("missing", "missing.svg")).toBe(false);
    expect(downloadSvgFromElement("not-svg", "not-svg.svg")).toBe(false);
    expect(click).not.toHaveBeenCalled();
  });
});
