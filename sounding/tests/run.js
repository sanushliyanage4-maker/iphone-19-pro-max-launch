// Run with: node tests/run.js
// Add a number to also play that many random grounds: node tests/run.js 20
for (const file of ['physics', 'imaging', 'sites', 'solver', 'checks']) require(`../js/${file}.js`);

let failures = 0;
for (const check of Checks.CHECKS) {
  const { passed, detail } = check.run();
  if (!passed) failures++;
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${check.name}\n      ${detail}`);
}

const randomGames = Number(process.argv[2] || 0);
let wins = 0;
for (let seed = 1; seed <= randomGames; seed++) {
  if (Solver.solveSite(Sites.makeRandomSite(seed), seed).isWon) wins++;
}
if (randomGames > 0) console.log(`Random grounds won by the computer player: ${wins} of ${randomGames}`);

console.log(failures === 0 ? 'All checks passed.' : `${failures} checks failed.`);
process.exitCode = failures === 0 ? 0 : 1;
