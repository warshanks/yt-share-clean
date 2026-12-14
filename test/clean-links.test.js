const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanUrl, cleanText } = require('../clean-links.js');

test('strips si from youtu.be share links', () => {
  assert.equal(cleanUrl('https://youtu.be/OdukppDj78w?si=J9vIcKOeItKkFrOZ'), 'https://youtu.be/OdukppDj78w');
});

test('keeps the start time when si comes first', () => {
  assert.equal(cleanUrl('https://youtu.be/OdukppDj78w?si=J9vIcKOeItKkFrOZ&t=42'), 'https://youtu.be/OdukppDj78w?t=42');
});

test('handles shorts, playlists, music and channel links', () => {
  assert.equal(cleanUrl('https://youtube.com/shorts/abc123?si=XyZ'), 'https://youtube.com/shorts/abc123');
  assert.equal(
    cleanUrl('https://youtube.com/playlist?list=PL123&si=XyZ'),
    'https://youtube.com/playlist?list=PL123',
  );
  assert.equal(
    cleanUrl('https://music.youtube.com/watch?v=abc&si=XyZ'),
    'https://music.youtube.com/watch?v=abc',
  );
  assert.equal(cleanUrl('https://youtube.com/@someone?si=XyZ'), 'https://youtube.com/@someone');
});

test('drops feature=shared but keeps other feature values', () => {
  assert.equal(cleanUrl('https://youtu.be/abc?feature=shared'), 'https://youtu.be/abc');
  assert.equal(cleanUrl('https://www.youtube.com/watch?v=abc&feature=youtu.be'), 'https://www.youtube.com/watch?v=abc&feature=youtu.be');
});

test('leaves non-YouTube and already-clean links byte-for-byte alone', () => {
  assert.equal(cleanUrl('https://example.com/?si=keepme'), 'https://example.com/?si=keepme');
  assert.equal(cleanUrl('https://notyoutube.com/x?si=keep'), 'https://notyoutube.com/x?si=keep');
  assert.equal(cleanUrl('https://youtu.be/abc?t=1m30s'), 'https://youtu.be/abc?t=1m30s');
  assert.equal(cleanUrl('not a url'), 'not a url');
});

test('cleans every link inside larger text, keeping surrounding punctuation', () => {
  assert.equal(
    cleanText('watch this (https://youtu.be/abc?si=XyZ). and https://youtu.be/def?si=Q&t=5!'),
    'watch this (https://youtu.be/abc). and https://youtu.be/def?t=5!',
  );
});

test('cleans the embed snippet', () => {
  const embed =
    '<iframe width="560" height="315" src="https://www.youtube.com/embed/abc?si=XyZ" title="YouTube video player"></iframe>';
  assert.equal(
    cleanText(embed),
    '<iframe width="560" height="315" src="https://www.youtube.com/embed/abc" title="YouTube video player"></iframe>',
  );
});

test('passes non-strings through', () => {
  assert.equal(cleanText(undefined), undefined);
  assert.equal(cleanText(''), '');
});
