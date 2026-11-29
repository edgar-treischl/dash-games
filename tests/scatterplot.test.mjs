import assert from "node:assert/strict";
import { test } from "node:test";
import { isValidElement } from "react";
import { ComposedChart, ResponsiveContainer, Scatter, XAxis, YAxis } from "recharts";
import { createServer } from "vite";

function findElement(node, type) {
  if (Array.isArray(node)) {
    return node.map((child) => findElement(child, type)).find(Boolean);
  }
  if (!isValidElement(node)) return undefined;
  if (node.type === type) return node;
  return findElement(node.props.children, type);
}

function findElements(node, type) {
  if (Array.isArray(node)) return node.flatMap((child) => findElements(child, type));
  if (!isValidElement(node)) return [];
  return [
    ...(node.type === type ? [node] : []),
    ...findElements(node.props.children, type),
  ];
}

test("scatter axes fit observations and confidence bands on shared stratified scales", async () => {
  const server = await createServer({
  configFile: false,
  server: { middlewareMode: true },
  logLevel: "silent",
  });
  try {
    const { chartDomain } = await server.ssrLoadModule(
      "/src/components/investigation/chartDomain.ts",
    );
    const { Scatterplot } = await server.ssrLoadModule(
      "/src/components/investigation/Scatterplot.tsx",
    );
    const { StratifiedScatterplot } = await server.ssrLoadModule(
      "/src/components/investigation/StratifiedScatterplot.tsx",
    );
    assert.deepEqual(chartDomain([]), [0, 1]);
    assert.deepEqual(chartDomain([NaN, 0, 0]), [-1, 1]);
    assert.deepEqual(chartDomain([-100, -100]), [-105, -95]);
    assert.deepEqual(chartDomain([100, 200]), [95, 205]);

    const data = Array.from({ length: 12 }, (_, i) => ({
      digital_devices: 40 + i,
      math_performance: 500 + i * 2 + (i % 2 ? 10 : -10),
      social_index: i,
    }));
    const props = {
      data,
      xKey: "digital_devices",
      yKey: "math_performance",
      xLabel: "Devices",
      yLabel: "Math",
      xUnit: "devices",
      yUnit: "points",
    };
    for (const showRegression of [false, true]) {
      const single = Scatterplot({ ...props, showRegression });
      assert.deepEqual(findElement(single, XAxis).props.domain, [39.45, 51.55]);
      const yDomain = findElement(single, YAxis).props.domain;
      assert.ok(yDomain[0] < 490 && yDomain[1] > 532 && yDomain[0] > 0);
      if (showRegression) {
        for (const point of findElement(single, ComposedChart).props.data) {
          assert.ok(point.band[0] >= yDomain[0] && point.band[1] <= yDomain[1]);
        }
      }

      const stratified = StratifiedScatterplot({
        ...props, showRegression, stratifyKey: "social_index", stratifyLabel: "Social",
      });
      for (const axis of [XAxis, YAxis]) {
        const axes = findElements(stratified, axis);
        assert.equal(axes.length, 3);
        assert.ok(axes.every((item) =>
          JSON.stringify(item.props.domain) === JSON.stringify(axes[0].props.domain)));
      }
      const sharedY = findElement(stratified, YAxis).props.domain;
      for (const chart of findElements(stratified, Scatter)) {
        for (const point of chart.props.data) {
          assert.ok(point.y >= sharedY[0] && point.y <= sharedY[1]);
        }
      }
      for (const chart of findElements(stratified, ComposedChart)) {
        for (const point of chart.props.data) {
          assert.ok(point.band[0] >= sharedY[0] && point.band[1] <= sharedY[1]);
        }
      }
    }
  } finally {
    await server.close();
  }
});

test("scatter points follow the selected color variable with and without regression", async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    logLevel: "silent",
  });
  try {
    const { Scatterplot } = await server.ssrLoadModule(
      "/src/components/investigation/Scatterplot.tsx",
    );
    const data = [
      { digital_devices: 1, math_performance: 3, social_index: 10, school_size: 100 },
      { digital_devices: 2, math_performance: 4, social_index: 25, school_size: 300 },
      { digital_devices: 3, math_performance: 5, social_index: 50, school_size: 200 },
    ];
    const props = {
      data,
      xKey: "digital_devices",
      yKey: "math_performance",
      xLabel: "Devices",
      yLabel: "Math",
      xUnit: "devices",
      yUnit: "points",
      colorLabel: "Social index",
    };

    for (const showRegression of [false, true]) {
      const render = (colorKey) => findElement(
        Scatterplot({ ...props, colorKey, showRegression }), Scatter,
      ).props.data;
      const uncolored = Scatterplot({ ...props, showRegression });
      const colored = Scatterplot({ ...props, colorKey: "social_index", showRegression });
      assert.equal(findElement(uncolored, ResponsiveContainer).props.height, 450);
      assert.equal(findElement(colored, ResponsiveContainer).props.height, 450);
      assert.deepEqual(render("social_index").map((point) => point.fill), [
        "rgb(32, 10, 86)", "rgb(43, 131, 147)", "rgb(253, 231, 36)",
      ]);
      assert.deepEqual(render("school_size").map((point) => point.fill), [
        "rgb(32, 10, 86)", "rgb(253, 231, 36)", "rgb(74, 150, 134)",
      ]);
      assert.ok(render(undefined).every((point) => point.fill === undefined));
    }

    const equalValues = data.map((point) => ({ ...point, social_index: 10 }));
    const points = findElement(Scatterplot({
      ...props, data: equalValues, colorKey: "social_index",
    }), Scatter).props.data;
    assert.ok(points.every((point) => point.fill === "rgb(32, 10, 86)"));
  } finally {
    await server.close();
  }
});
