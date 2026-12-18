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

    const createdElements = vi.spyOn(document, "createElement");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    expect(downloadSvgFromElement(svg.id, "maree-test.svg")).toBe(true);
    expect(click).toHaveBeenCalledOnce();

    const downloadLink = createdElements.mock.results
      .map((result) => result.value)
      .find((element): element is HTMLAnchorElement => element instanceof HTMLAnchorElement);
    if (!downloadLink) throw new Error("Expected the SVG download link to be created.");

    expect(downloadLink.download).toBe("maree-test.svg");
    expect(downloadLink.href).toContain("data:image/svg+xml;charset=utf-8,");
    expect(decodeURIComponent(downloadLink.href.split(",").slice(1).join(","))).toContain("<svg");
    expect(document.body.contains(downloadLink)).toBe(false);
  });

  it("returns false when the target is missing or not an SVG", () => {
    document.body.innerHTML = '<div id="not-svg"></div>';
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    expect(downloadSvgFromElement("missing", "missing.svg")).toBe(false);
    expect(downloadSvgFromElement("not-svg", "not-svg.svg")).toBe(false);
    expect(click).not.toHaveBeenCalled();
  });
});
