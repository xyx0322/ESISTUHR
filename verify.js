'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Use the same grids, word coordinates and resolvers that the renderer uses.
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const definition = html.match(/^const LANGS\s*=\s*\{[\s\S]*?^\};/m);
assert.ok(definition, 'Could not find the clock language definitions in index.html');
const languages = vm.runInNewContext(definition[0] + '\nLANGS', {}, { filename: 'clock-languages.js' });

const germanHours = 'ZWÖLF EINS ZWEI DREI VIER FÜNF SECHS SIEBEN ACHT NEUN ZEHN ELF'.split(' ');
const englishHours = 'TWELVE ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN'.split(' ');
const chineseHours = '十二 一 二 三 四 五 六 七 八 九 十 十一'.split(' ');

// Each entry is one five-minute position on the dial, starting at :00.
const germanMinutes = [
  'UHR', 'FÜNF NACH', 'ZEHN NACH', 'VIERTEL NACH', 'ZWANZIG NACH', 'FÜNF VOR HALB',
  'HALB', 'FÜNF NACH HALB', 'ZWANZIG VOR', 'VIERTEL VOR', 'ZEHN VOR', 'FÜNF VOR',
];
const englishMinutes = [
  'OCLOCK', 'FIVE PAST', 'TEN PAST', 'QUARTER PAST', 'TWENTY PAST', 'TWENTY FIVE PAST',
  'HALF PAST', 'TWENTY FIVE TO', 'TWENTY TO', 'QUARTER TO', 'TEN TO', 'FIVE TO',
];
const chineseMinutes = '整 零五分 十分 十五分 二十分 二十五分 半 三十五分 四十分 四十五分 五十分 五十五分'.split(' ');

function expectedWords(language, hour, minute) {
  const slot = minute / 5;
  if (language === 'de') {
    const namedHour = (hour + Number(minute >= 25)) % 12;
    const word = namedHour === 1 && minute === 0 ? 'EIN' : germanHours[namedHour];
    return ['ES', 'IST', ...germanMinutes[slot].split(' '), word];
  }
  if (language === 'en') {
    const namedHour = (hour + Number(minute >= 35)) % 12;
    return ['IT', 'IS', ...englishMinutes[slot].split(' '), englishHours[namedHour]];
  }

  let period = '夜';
  if (hour >= 5 && hour < 11) period = '上午';
  if (hour >= 11 && hour < 13) period = '昼';
  if (hour >= 13 && hour < 19) period = '下午';
  const clockHour = chineseHours[hour % 12] + '点';
  if (minute === 30) return ['现在是', period, clockHour + '半'];
  return ['现在是', period, clockHour, chineseMinutes[slot]];
}

for (const name of ['de', 'en', 'zh']) {
  const language = languages[name];
  const spellings = new Map();
  for (const [key, coordinates] of Object.entries(language.W)) {
    assert.ok(coordinates.length, name + ' has an empty word: ' + key);
    const word = coordinates.map(([row, column]) => {
      const letter = language.grid[row]?.[column];
      assert.ok(letter, name + ' has an invalid coordinate for ' + key);
      return letter;
    }).join('');
    spellings.set(key, word);
  }

  for (let time = 0; time < 24 * 60; time++) {
    const hour = Math.floor(time / 60);
    const minute = time % 60;
    const rounded = (Math.floor((time + 2) / 5) * 5) % (24 * 60);
    const expected = expectedWords(name, Math.floor(rounded / 60), rounded % 60);
    const actual = Array.from(language.resolve(hour, minute), key => spellings.get(key));
    // Existing German faces light EINS even at one o'clock. Accept the inflected EIN as well.
    if (name === 'de' && rounded % (12 * 60) === 60 && actual.includes('EINS')) {
      actual[actual.indexOf('EINS')] = 'EIN';
    }
    // The renderer lights all returned words together; their array order is immaterial.
    assert.deepEqual(actual.sort(), expected.sort(), name + ' ' + hour + ':' + String(minute).padStart(2, '0'));
  }
}

console.log('Clock checks passed: 1,440 minutes in each of 3 languages (4,320 readings).');
