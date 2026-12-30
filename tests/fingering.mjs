// Testy algoritmu prstokladu v Node (stejné sady jako dev/tests/test.php): node tests/fingering.mjs
import assert from 'node:assert/strict';
import { testSuites, noteParsingTests, tokenToCanonical, prepareInputForSolve, compareFingering } from '../assets/js/tests.js';
import { solve } from '../assets/js/fingering.js';

// Sady, které algoritmus neplní už od zavedení testů (31. 12. 2026). Když se jedna opraví nebo přibude
// další, test spadne a seznam se upraví.
const ZNAME = [
    'Prázdné struny C G d a', 'Cis dur', 'Des dur', 'D dur', 'Es dur', 'Fis dur', 'Ges dur', 'Hes dur', 'H dur',
];

const nesedi = testSuites.filter((s) => {
    const r = solve(prepareInputForSolve(s.input));
    return !(s.successOnly ? r !== null && r.length === s.input.length : compareFingering(r, s.expected));
}).map((s) => s.name);
assert.deepEqual(nesedi, ZNAME);

for (const { input, expected } of noteParsingTests) assert.equal(tokenToCanonical(input), expected, input);

// neznámé slovo (i název z prototypu objektu) nemá skončit výjimkou
for (const slovo of ['x', 'constructor', '__proto__', 'toString']) {
    assert.equal(solve([slovo]), null, slovo);
    assert.equal(solve(['c', slovo]), null, slovo);
}

console.log(`Prstoklad: ${testSuites.length - nesedi.length} z ${testSuites.length} sad sedí, ${ZNAME.length} známých odchylek; zápis tónů v pořádku.`);
