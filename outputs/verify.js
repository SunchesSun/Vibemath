"use strict";

const assert = require("node:assert/strict");
const { verify } = require("./search");
const archived = require("./points.json");

const square5 = {
  n: 5,
  points: [[0, 0], [1, 0], [0, 1], [3, 1], [3, 2], [4, 2], [1, 3], [2, 3], [2, 4], [4, 4]],
  triples: 120,
};
const square6 = {
  n: 6,
  points: [[0, 0], [1, 0], [3, 1], [5, 1], [1, 2], [4, 2], [0, 3], [2, 3], [4, 4], [5, 4], [2, 5], [3, 5]],
  triples: 220,
};

for (const sample of [square5, square6, ...archived]) {
  const count = verify(sample);
  assert.equal(count, sample.triples);
  console.log(`n=${sample.n}, points=${sample.points.length}, triples=${count}`);
}

function blockedAdditions(points, n) {
  const occupied = new Set(points.map(String));
  let blocked = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (occupied.has(String([x, y]))) continue;
      assert.throws(() => verify({ n, points: [...points, [x, y]] }, points.length + 1), {
        message: "Collinear triple",
      });
      blocked++;
    }
  }
  return blocked;
}

const removed = new Set(["0,0", "3,1"]);
const greedy = [...square5.points.filter(point => !removed.has(String(point))), [3, 0]];
assert.equal(verify({ n: 5, points: greedy }, 9), 84);
assert.equal(blockedAdditions(square5.points, 5), 15);
assert.equal(blockedAdditions(greedy, 5), 16);
console.log("5x5: all 15 additions to the optimum and all 16 additions to the greedy trap are blocked");
